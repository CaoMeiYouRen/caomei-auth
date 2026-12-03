// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest'
import { betterAuth } from 'better-auth'
import { anonymous, emailOTP, twoFactor } from 'better-auth/plugins'
import { memoryAdapter } from 'better-auth/adapters/memory'
import { expireVerifications } from '../helpers/two-factor-coverage'

/**
 * 阶段 22 M1.2：better-auth 1.7.20 → 1.7.29 定向回归。
 *
 * 每个用例对应 1.7.21–1.7.29 的一条上游修复，测量方式与 `.session/tmp` 中的
 * 双版本探针一致（1.7.20 / 1.7.29 各跑一遍同一段请求序列）。其中：
 *   - 2FA 过期挑战：1.7.20 返回 400 `OTP_HAS_EXPIRED` 并消费掉验证码；
 *     1.7.29 在挑战阶段就返回 401 `INVALID_TWO_FACTOR_COOKIE`，不发新码、
 *     不计失败次数（1.7.26 #12626）。
 *   - 会话撤销：1.7.20 撤销成功后会话 cookie 仍在（客户端仍带旧 cookie）；
 *     1.7.29 会让 cookie 过期（1.7.22 #12321）。
 * 其余两条（匿名登录 origin、OTP 重发）在两版行为一致，作为行为锁定守卫。
 */

const BASE_URL = 'http://localhost:3000'
const SECRET = 'better-auth-1-7-29-regression-secret-0123456789'

interface CapturedCodes {
    emailOtp?: string
    emailVerificationOtp?: string
    twoFactorOtp?: string
}

function createDatabase() {
    return {
        user: [] as Record<string, any>[],
        session: [] as Record<string, any>[],
        account: [] as Record<string, any>[],
        verification: [] as Record<string, any>[],
        twoFactor: [] as Record<string, any>[],
    }
}

type Database = ReturnType<typeof createDatabase>

function createAuth(captured: CapturedCodes, database: Database) {
    return betterAuth({
        baseURL: BASE_URL,
        secret: SECRET,
        database: memoryAdapter(database as never),
        rateLimit: { enabled: false },
        // better-auth 在 `NODE_ENV=test` 下默认跳过 origin 校验（`isTest()` → `skipOriginCheck`），
        // 这里显式关闭跳过，让匿名登录 origin 断言与生产环境一致。
        advanced: { disableOriginCheck: false },
        emailAndPassword: { enabled: true },
        emailVerification: {
            sendOnSignUp: true,
            sendVerificationEmail: async () => undefined,
        },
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
                issuer: 'caomei-auth-regression',
                skipVerificationOnEnable: true,
                otpOptions: {
                    async sendOTP({ otp }) {
                        captured.twoFactorOtp = otp
                    },
                },
            }),
        ],
    })
}

class Client {
    private readonly cookies = new Map<string, string>()

    constructor(private readonly auth: ReturnType<typeof createAuth>) { }

    private storeCookies(response: Response): void {
        for (const raw of response.headers.getSetCookie()) {
            const [pair, ...attributes] = raw.split(';')
            const index = pair?.indexOf('=') ?? -1
            if (!pair || index <= 0) {
                continue
            }
            const name = pair.slice(0, index).trim()
            const value = pair.slice(index + 1)
            if (attributes.some((attribute) => /^\s*max-age=0\s*$/iu.test(attribute))) {
                this.cookies.delete(name)
            } else {
                this.cookies.set(name, value)
            }
        }
    }

    async request(path: string, options: { method?: 'GET' | 'POST', body?: Record<string, unknown>, origin?: string | null } = {}) {
        const method = options.method ?? 'POST'
        const headers: Record<string, string> = {
            'content-type': 'application/json',
            cookie: [...this.cookies].map(([key, value]) => `${key}=${value}`).join('; '),
        }
        const origin = options.origin === undefined ? BASE_URL : options.origin
        if (origin !== null) {
            headers.origin = origin
        }
        const response = await this.auth.handler(new Request(`${BASE_URL}/api/auth${path}`, {
            method,
            headers,
            body: method === 'GET' ? undefined : JSON.stringify(options.body ?? {}),
        }))
        this.storeCookies(response)
        const text = await response.text()
        let json: Record<string, any> | null = null
        try {
            json = text ? JSON.parse(text) as Record<string, any> : null
        } catch {
            json = null
        }
        return { response, json }
    }

    get(path: string) {
        return this.request(path, { method: 'GET' })
    }

    hasSessionCookie(): boolean {
        return [...this.cookies.keys()].some((name) => name.includes('session_token'))
    }
}

async function createVerifiedUser(client: Client, database: Database, email: string) {
    await client.request('/sign-up/email', { body: { email, password: 'passw0rd123', name: 'Regression' } })
    const user = database.user.find((row) => row.email === email)
    if (!user) {
        throw new Error(`注册失败：${email}`)
    }
    user.emailVerified = true
    return user
}

describe('better-auth 1.7.29 定向回归', () => {
    let captured: CapturedCodes
    let database: Database
    let client: Client
    let auth: ReturnType<typeof createAuth>

    beforeEach(() => {
        captured = {}
        database = createDatabase()
        auth = createAuth(captured, database)
        client = new Client(auth)
    })

    it('匿名登录：跨域 origin 被拒，同源 origin 正常建立会话（1.7.27 #12809 行为锁定）', async () => {
        const evil = await client.request('/sign-in/anonymous', { origin: 'http://evil.example' })
        expect(evil.response.status).toBe(403)

        const trusted = await client.request('/sign-in/anonymous')
        expect(trusted.response.status).toBe(200)
        expect(trusted.json?.user).toMatchObject({ isAnonymous: true })
        expect(client.hasSessionCookie()).toBe(true)
    })

    it('邮箱 OTP 重发：新码替换旧码，旧码立即失效、新码可登录（1.7.28 #12893 / 1.7.29 #12956 行为锁定）', async () => {
        const email = 'otp-resend@example.com'
        await createVerifiedUser(client, database, email)

        const first = await client.request('/email-otp/send-verification-otp', { body: { email, type: 'sign-in' } })
        expect(first.response.status).toBe(200)
        const firstCode = captured.emailOtp
        expect(firstCode).toBeTruthy()

        const second = await client.request('/email-otp/send-verification-otp', { body: { email, type: 'sign-in' } })
        expect(second.response.status).toBe(200)
        const secondCode = captured.emailOtp
        expect(secondCode).toBeTruthy()

        const staleAttempt = await client.request('/sign-in/email-otp', { body: { email, otp: firstCode } })
        expect(staleAttempt.response.status).toBe(400)
        expect(staleAttempt.json?.code).toBe('INVALID_OTP')

        const freshAttempt = await client.request('/sign-in/email-otp', { body: { email, otp: secondCode } })
        expect(freshAttempt.response.status).toBe(200)
        expect(client.hasSessionCookie()).toBe(true)
    })

    it('2FA 过期挑战：不发新码、不计失败次数，直接要求重新登录（1.7.26 #12626）', async () => {
        const email = 'two-factor-expired@example.com'
        await createVerifiedUser(client, database, email)
        const enable = await client.request('/two-factor/enable', { body: { password: 'passw0rd123', method: 'otp' } })
        expect(enable.response.status).toBe(200)
        await client.request('/sign-out')

        const signIn = await client.request('/sign-in/email', { body: { email, password: 'passw0rd123' } })
        expect(signIn.response.status).toBe(200)
        expect(signIn.json?.twoFactorRedirect).toBe(true)

        const sendOtp = await client.request('/two-factor/send-otp', { body: {} })
        expect(sendOtp.response.status).toBe(200)
        const codeAtSignIn = captured.twoFactorOtp
        expect(codeAtSignIn).toBeTruthy()

        const failuresBefore = database.twoFactor[0]?.failedVerificationCount ?? 0
        expireVerifications(database)

        const verify = await client.request('/two-factor/verify-otp', { body: { code: codeAtSignIn } })
        expect(verify.response.status).toBe(401)
        expect(verify.json?.code).toBe('INVALID_TWO_FACTOR_COOKIE')
        // 关键差异：1.7.20 在该路径上返回 400 OTP_HAS_EXPIRED 并消费掉验证码记录
        expect(captured.twoFactorOtp).toBe(codeAtSignIn)
        expect(database.twoFactor[0]?.failedVerificationCount ?? 0).toBe(failuresBefore)
        expect(client.hasSessionCookie()).toBe(false)

        const session = await client.get('/get-session')
        expect(session.json).toBeNull()
    })

    it('会话撤销：撤销当前会话后 cookie 同步过期（1.7.22 #12321）', async () => {
        const email = 'revoke-cookie@example.com'
        await createVerifiedUser(client, database, email)
        await client.request('/sign-in/email', { body: { email, password: 'passw0rd123' } })
        expect(client.hasSessionCookie()).toBe(true)

        const session = await client.get('/get-session')
        const token = session.json?.session?.token
        expect(typeof token).toBe('string')

        const revoke = await client.request('/revoke-session', { body: { token } })
        expect(revoke.response.status).toBe(200)
        expect(revoke.json).toMatchObject({ status: true })
        // 关键差异：1.7.20 撤销后客户端仍保留会话 cookie
        expect(client.hasSessionCookie()).toBe(false)

        const afterRevoke = await client.get('/get-session')
        expect(afterRevoke.json).toBeNull()
    })

    describe('生产配置不变量（静态守卫）', () => {
        it('底座配置不显式关闭 origin 校验，且 trustedOrigins 只取 AUTH_BASE_URL', async () => {
        /* 本套件自建 auth 实例：跨域匿名登录的断言只覆盖「better-auth 行为」。
         * 生产配置若被改成 disableOriginCheck: true 或放宽 trustedOrigins，行为用例仍会全绿，
         * 因此这里对配置文件做静态断言（与 sso 契约测试同风格，零运行时依赖）。
         * 阶段 27 M1 起底座配置在 lib/auth/base-options.ts。 */
            const { readFile } = await import('node:fs/promises')
            const source = await readFile(new URL('../../../../lib/auth/base-options.ts', import.meta.url), 'utf8')

            expect(source).not.toMatch(/disableOriginCheck\s*:\s*true/u)
            expect(source).toMatch(/trustedOrigins\s*:\s*\[\s*AUTH_BASE_URL\s*\]/u)
        })
    })
})
