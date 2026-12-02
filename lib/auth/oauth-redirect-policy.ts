import { OAUTH_DEV_ALLOW_INSECURE_REDIRECT_URI } from '@/utils/shared/env'
import { isLoopbackRedirectUrl } from '@/utils/shared/validate'

/**
 * OAuth 开发回环开关（阶段 25 D115 / M3.2）。
 *
 * 默认关闭（空对象，不覆盖上游策略）；开启后仅把 `localhost` / `127.0.0.1` /
 * `[::1]` 的纯 HTTP 回调交给上游放行，非回环 http 仍被拒绝。
 */
export const insecureRedirectPolicy = OAUTH_DEV_ALLOW_INSECURE_REDIRECT_URI
    ? { allowInsecureRedirectUri: (url: URL) => isLoopbackRedirectUrl(url) }
    : {}
