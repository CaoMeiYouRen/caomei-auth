import type { Page } from '@playwright/test'
import { makeSignature } from 'better-auth/crypto'
import { visualAuthSecret, visualBaseURL } from './config'

/**
 * 视觉层固定会话 cookie（阶段 24 M5.3 / 视觉基座 §5.1「基线只能在容器内更新」）。
 *
 * 管理员会话与普通夹具会话都走同一套 better-auth 签名规则：token 取自
 * `scripts/testing/visual-fixtures.mjs` 预置的 session 行，**不调用登录接口**，
 * 因此不会新增 session / 登录事件行，Admin 日志页基线不随用例顺序漂移。
 */

/** better-auth 默认 cookie 名（http baseURL 不带 `__Secure-` 前缀）。 */
export const VISUAL_SESSION_COOKIE_NAME = 'better-auth.session_token'

/** 按 better-auth 规则给夹具 token 签名，得到可直接写入 context 的 cookie。 */
export async function buildFixtureSessionCookie(token: string): Promise<{ name: string, value: string, url: string }> {
    const signature = await makeSignature(token, visualAuthSecret)

    return {
        name: VISUAL_SESSION_COOKIE_NAME,
        value: `${token}.${signature}`,
        url: visualBaseURL,
    }
}

/** 把夹具 token 的签名 cookie 写入页面上下文。 */
export async function useFixtureSessionCookie(page: Page, token: string): Promise<void> {
    await page.context().addCookies([await buildFixtureSessionCookie(token)])
}
