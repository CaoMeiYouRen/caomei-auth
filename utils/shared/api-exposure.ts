/**
 * 接口指纹最小化（2026-12-28 用户确认按 SF-10 最小化建议执行）。
 *
 * - `GET /api`：默认不返回构建版本号；显式 `API_EXPOSE_VERSION=true` 恢复 `data.version`。
 * - `GET /api/social/providers`：`includeDisabled=true` 仅对非匿名有效登录会话生效（个人中心使用）；
 *   匿名请求默认忽略该参数、只返回已启用渠道；显式 `SOCIAL_PROVIDERS_ALLOW_ANONYMOUS_DISABLED=true`
 *   可恢复旧行为。会话解析失败按匿名处理（fail-closed）。
 *
 * 评估与选项见 docs/design/governance/2026-12-26-fingerprint-exposure-assessment.md。
 */

export interface ApiVersionDataOptions {
    exposeVersion: boolean
    version?: string
}

/** 构造 `GET /api` 的 `data` 字段：未开启暴露时省略 `version` */
export function resolveApiVersionData(options: ApiVersionDataOptions): { version?: string } {
    if (!options.exposeVersion) {
        return {}
    }
    return { version: options.version || 'unknown' }
}

export interface SocialIncludeDisabledOptions {
    requested: boolean
    authenticated: boolean
    allowAnonymousDisabled: boolean
}

/** 决定 `/api/social/providers` 是否返回未启用渠道 */
export function resolveSocialIncludeDisabled(options: SocialIncludeDisabledOptions): boolean {
    if (!options.requested) {
        return false
    }
    if (options.allowAnonymousDisabled) {
        return true
    }
    return options.authenticated
}
