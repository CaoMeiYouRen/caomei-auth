/**
 * better-auth 行为探针（非自动化测试；用途与双版本结论见
 * docs/design/governance/2026-11-30-better-auth-1.7.29-upgrade.md §8）。
 *
 * 用途：对任意 better-auth 版本跑同一段请求序列，输出匿名登录 origin、邮箱 OTP 重发、
 * 2FA 过期挑战、会话撤销 cookie 四组观测值，用「双版本并排输出」判断升级是否改变行为。
 *
 * 用法：
 *   mkdir -p /tmp/ba-probe && cd /tmp/ba-probe
 *   npm init -y >/dev/null && npm i better-auth@1.7.20
 *   cp /path/to/caomei-auth/scripts/testing/probes/better-auth-compat-probe.mjs .
 *   node better-auth-compat-probe.mjs
 *
 * 期望（2026-11-30 实测）：
 *   - 1.7.20：P3 过期 2FA 返回 400 OTP_HAS_EXPIRED 且消费验证码；P4 撤销后会话 cookie 仍在
 *   - 1.7.29：P3 返回 401 INVALID_TWO_FACTOR_COOKIE、不发新码、不计失败次数；P4 cookie 已过期
 *
 * 该脚本不写入被测项目、不联网（除 npm 安装本身），只在内存适配器上运行。
 */
import fs from 'node:fs'
import { betterAuth } from 'better-auth'
import { anonymous, emailOTP, twoFactor } from 'better-auth/plugins'
import { memoryAdapter } from 'better-auth/adapters/memory'

const BASE = 'http://localhost:3000'
const SECRET = 'probe-secret-probe-secret-probe-secret-1234'

const captured = {}
const database = { user: [], session: [], account: [], verification: [], twoFactor: [] }

const auth = betterAuth({
    baseURL: BASE,
    secret: SECRET,
    database: memoryAdapter(database),
    rateLimit: { enabled: false },
    emailAndPassword: { enabled: true },
    emailVerification: { sendOnSignUp: true, sendVerificationEmail: async () => undefined },
    plugins: [
        anonymous(),
        emailOTP({
            allowedAttempts: 3,
            async sendVerificationOTP({ otp, type }) {
                if (type === 'email-verification') {
                    captured.emailVerificationOtp = otp
                    return
                }
                captured.emailOtp = otp
            },
        }),
        twoFactor({
            issuer: 'probe',
            skipVerificationOnEnable: true,
            otpOptions: {
                async sendOTP({ otp }) {
                    captured.twoFactorOtp = otp
                },
            },
        }),
    ],
})

const cookies = new Map()

async function request(path, { method = 'POST', body = {}, origin = BASE } = {}) {
    const headers = { 'content-type': 'application/json', cookie: [...cookies].map(([key, value]) => `${key}=${value}`).join('; ') }
    if (origin !== null) {
        headers.origin = origin
    }
    const response = await auth.handler(new Request(`${BASE}/api/auth${path}`, {
        method,
        headers,
        body: method === 'GET' ? undefined : JSON.stringify(body),
    }))
    for (const raw of response.headers.getSetCookie()) {
        const [pair, ...attributes] = raw.split(';')
        const index = pair.indexOf('=')
        if (index <= 0) {
            continue
        }
        const name = pair.slice(0, index).trim()
        const value = pair.slice(index + 1)
        if (attributes.some((attribute) => /^\s*max-age=0\s*$/iu.test(attribute))) {
            cookies.delete(name)
        } else {
            cookies.set(name, value)
        }
    }
    const text = await response.text()
    let json = null
    try {
        json = text ? JSON.parse(text) : null
    } catch {
        json = null
    }
    return { status: response.status, json }
}

const version = JSON.parse(fs.readFileSync(new URL('./node_modules/better-auth/package.json', import.meta.url), 'utf8')).version
console.log('VERSION', version)

// P1 匿名登录 origin
const evil = await request('/sign-in/anonymous', { origin: 'http://evil.example' })
const noOrigin = await request('/sign-in/anonymous', { origin: null })
const trusted = await request('/sign-in/anonymous')
console.log('P1 anonymous | evil', evil.status, '| no-origin', noOrigin.status, '| trusted', trusted.status)

// P2 邮箱 OTP 重发
const email = 'probe@example.com'
await request('/sign-up/email', { body: { email, password: 'passw0rd123', name: 'Probe' } })
database.user[0].emailVerified = true
const send1 = await request('/email-otp/send-verification-otp', { body: { email, type: 'sign-in' } })
const code1 = captured.emailOtp
const send2 = await request('/email-otp/send-verification-otp', { body: { email, type: 'sign-in' } })
const code2 = captured.emailOtp
const verifyOld = await request('/sign-in/email-otp', { body: { email, otp: code1 } })
const verifyNew = await request('/sign-in/email-otp', { body: { email, otp: code2 } })
console.log('P2 otp | send1', send1.status, '| send2', send2.status, '| codeChanged', code1 !== code2,
    '| verifyOld', verifyOld.status, verifyOld.json?.code ?? '', '| verifyNew', verifyNew.status)

// P3 2FA 过期挑战
const email2 = 'probe2@example.com'
await request('/sign-up/email', { body: { email: email2, password: 'passw0rd123', name: 'Probe2' } })
database.user[1].emailVerified = true
await request('/two-factor/enable', { body: { password: 'passw0rd123', method: 'otp' } })
await request('/sign-out')
const signIn = await request('/sign-in/email', { body: { email: email2, password: 'passw0rd123' } })
const sendOtp = await request('/two-factor/send-otp', { body: {} })
const codeAtSignIn = captured.twoFactorOtp
const past = new Date(Date.now() - 120_000)
for (const row of database.verification) {
    row.expiresAt = past
}
const failuresBefore = database.twoFactor[0]?.failedVerificationCount ?? 0
const verifyExpired = await request('/two-factor/verify-otp', { body: { code: codeAtSignIn } })
console.log('P3 2fa | signIn', signIn.status, 'redirect', signIn.json?.twoFactorRedirect,
    '| sendOtp', sendOtp.status, '| verifyExpired', verifyExpired.status, verifyExpired.json?.code ?? '',
    '| newOtpSent', captured.twoFactorOtp !== codeAtSignIn,
    '| failures', failuresBefore, '->', database.twoFactor[0]?.failedVerificationCount ?? 0,
    '| verifications', database.verification.length)

// P4 会话撤销 cookie
const email3 = 'probe3@example.com'
await request('/sign-up/email', { body: { email: email3, password: 'passw0rd123', name: 'Probe3' } })
const sessionInfo = await request('/get-session', { method: 'GET' })
const before = [...cookies.keys()].filter((key) => key.includes('session_token')).length
const revoke = await request('/revoke-session', { body: { token: sessionInfo.json?.session?.token } })
const after = [...cookies.keys()].filter((key) => key.includes('session_token')).length
console.log('P4 revoke | revoke', revoke.status, revoke.json?.status, '| cookies', before, '->', after)
