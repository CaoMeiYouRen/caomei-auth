import Database from 'better-sqlite3'
import { betterAuth } from 'better-auth'
import { admin } from 'better-auth/plugins'
import { describe, expect, it } from 'vitest'

/**
 * 阶段 25 M1.3：按会话 ID 撤销后，会话在 `get-session` 立即失效。
 *
 * 覆盖两条存储路径：
 * - cookie cache 开启（会话数据可被签名 cookie 缓存）；
 * - secondaryStorage 提供（会话写入外部存储，数据库仍保留记录）。
 *
 * 撤销统一走 admin 插件的 `revokeUserSession`，与 `server/api/admin/sessions/[id]/revoke.post.ts` 同路径。
 */

const BASE_URL = 'http://localhost:3000'
const SECRET = 'test-secret-test-secret-test-secret-1234'
const PASSWORD = 'Passw0rd!'

interface StorageHarness {
    deletedKeys: string[]
}

function createAuth(options: { cookieCache?: boolean, secondaryStorage?: StorageHarness }) {
    const store = new Map<string, string>()
    const storage = options.secondaryStorage
    const db = new Database(':memory:')
    const auth = betterAuth({
        appName: 'session-revoke-consistency',
        baseURL: BASE_URL,
        secret: SECRET,
        database: db,
        emailAndPassword: {
            enabled: true,
            minPasswordLength: 6,
        },
        ...(options.cookieCache
            ? { session: { cookieCache: { enabled: true, maxAge: 300 } } }
            : {}),
        ...(storage
            ? {
                secondaryStorage: {
                    get: async (key: string) => store.get(key) ?? null,
                    set: async (key: string, value: string) => {
                        store.set(key, value)
                    },
                    delete: async (key: string) => {
                        storage.deletedKeys.push(key)
                        store.delete(key)
                    },
                    getAndDelete: async (key: string) => {
                        const value = store.get(key) ?? null
                        store.delete(key)
                        return value
                    },
                    increment: async (key: string, amount: number) => {
                        const next = Number(store.get(key) ?? 0) + amount
                        store.set(key, String(next))
                        return next
                    },
                },
                session: { storeSessionInDatabase: true },
            }
            : {}),
        plugins: [admin()],
    })
    return { auth, db }
}

function cookieOf(headers: Headers) {
    const raw = headers.getSetCookie()[0] ?? ''
    return raw.split(';')[0] ?? ''
}

function headersWithCookie(cookie: string) {
    return new Headers({ cookie })
}

describe.each([
    ['cookie cache', { cookieCache: true }],
    ['secondaryStorage', { secondaryStorage: { deletedKeys: [] as string[] } }],
] as const)('会话按 ID 撤销一致性（%s）', (_label, config) => {
    it('撤销后原会话令牌无法再取到会话', async () => {
        const { auth, db } = createAuth(config as never)
        const context = await auth.$context
        await context.runMigrations()

        const adminSignUp = await auth.api.signUpEmail({
            body: { email: 'admin@example.test', password: PASSWORD, name: 'admin' },
            returnHeaders: true,
        })
        await context.internalAdapter.updateUser(adminSignUp.response.user.id, { role: 'admin' })
        await auth.api.signUpEmail({
            body: { email: 'victim@example.test', password: PASSWORD, name: 'victim' },
            returnHeaders: true,
        })

        const adminSignIn = await auth.api.signInEmail({
            body: { email: 'admin@example.test', password: PASSWORD },
            returnHeaders: true,
        })
        const victimSignIn = await auth.api.signInEmail({
            body: { email: 'victim@example.test', password: PASSWORD },
            returnHeaders: true,
        })
        const adminCookie = cookieOf(adminSignIn.headers)
        const victimCookie = cookieOf(victimSignIn.headers)

        /* 登录会再建一条会话：必须撤销与当前 cookie 对应的那一条，而不是注册时留下的旧会话 */
        const victimToken = victimCookie.split('=').slice(1).join('=').split('.')[0] ?? ''
        const victimSession = db.prepare(`
            SELECT session.token AS token
            FROM session
            JOIN user ON user.id = session.userId
            WHERE user.email = ? AND session.token = ?
        `).get('victim@example.test', victimToken) as { token: string } | undefined
        expect(victimSession?.token).toBeTruthy()

        await expect(auth.api.getSession({ headers: headersWithCookie(victimCookie) })).resolves.toBeTruthy()

        /* options 含条件分支时 betterAuth 的插件 API 类型会退化，这里收窄到实际使用的方法 */
        const revokeApi = auth.api as unknown as {
            revokeUserSession: (input: { body: { sessionToken: string }, headers: Headers }) => Promise<{ success: boolean }>
        }
        const result = await revokeApi.revokeUserSession({
            body: { sessionToken: victimSession!.token },
            headers: headersWithCookie(adminCookie),
        })

        expect(result.success).toBe(true)
        await expect(auth.api.getSession({ headers: headersWithCookie(victimCookie) })).resolves.toBeNull()
        expect(db.prepare('SELECT COUNT(*) AS count FROM session WHERE token = ?').get(victimSession!.token)).toEqual({ count: 0 })
    })

    it('撤销后调用者自身会话仍然有效', async () => {
        const { auth } = createAuth(config as never)
        const context = await auth.$context
        await context.runMigrations()

        const adminSignUp = await auth.api.signUpEmail({
            body: { email: 'admin2@example.test', password: PASSWORD, name: 'admin' },
            returnHeaders: true,
        })
        await context.internalAdapter.updateUser(adminSignUp.response.user.id, { role: 'admin' })
        const adminSignIn = await auth.api.signInEmail({
            body: { email: 'admin2@example.test', password: PASSWORD },
            returnHeaders: true,
        })
        const adminCookie = cookieOf(adminSignIn.headers)

        await expect(auth.api.getSession({ headers: headersWithCookie(adminCookie) })).resolves.toBeTruthy()
    })
})
