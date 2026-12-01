import type { Page } from '@playwright/test'
import { buildFixtureSessionCookie } from './auth-cookie'

/**
 * 管理员视觉会话。
 *
 * 为什么不在每个用例里调用登录接口：
 * 每次登录都会新增 `session` 行，导致登录日志页的总数与首行随用例顺序变化。
 *
 * 因此由 `scripts/testing/visual-fixtures.mjs` 预置一条固定 token 的会话行，
 * 这里按 better-auth 的 HMAC-SHA256 规则签名后写入 cookie；全程不产生新会话。
 */

/** 与 `scripts/testing/visual-fixtures.mjs` 的 `VISUAL_ADMIN_SESSION_TOKEN` 保持一致。 */
export const VISUAL_ADMIN_SESSION_TOKEN = 'visual-admin-session-token'

let cookiePromise: ReturnType<typeof buildFixtureSessionCookie> | undefined

/** 在导航前注入管理员会话 cookie。 */
export async function useAdminSession(page: Page): Promise<void> {
    cookiePromise ??= buildFixtureSessionCookie(VISUAL_ADMIN_SESSION_TOKEN)
    await page.context().addCookies([await cookiePromise])
}
