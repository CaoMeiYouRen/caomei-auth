/**
 * 数据库 TLS 证书校验解析与启动告警（2026-12-28 用户确认 SF-06 默认策略 A）。
 *
 * - `DATABASE_SSL_REJECT_UNAUTHORIZED` 未显式设置时默认 `true`（启用 SSL 即校验证书链，无论是否提供 CA）；
 * - 自签 / 内部 CA 部署应提供 `DATABASE_SSL_CA`；确需跳过校验时必须显式设置 `false`（启动记录非阻断告警）；
 * - 语义保持 fail-closed：已定义且非精确 `'false'` 的任意值（含空串、大小写变体、`'0'`）都按校验处理。
 *
 * 设计 / 开关契约见 docs/design/governance/2026-12-25-database-tls-default-policy.md。
 */

/** 解析 `rejectUnauthorized`（未设置默认 true；仅精确 `false` 才关闭校验） */
export function resolveDatabaseSslRejectUnauthorized(explicitValue: string | undefined): boolean {
    if (explicitValue === undefined) {
        return true
    }
    return explicitValue !== 'false'
}

export interface DatabaseTlsConfigInput {
    databaseSsl: boolean
    databaseSslCa?: string
    /** 已解析的校验开关（见 resolveDatabaseSslRejectUnauthorized） */
    rejectUnauthorized: boolean
}

export interface DatabaseTlsNotices {
    /** 需要以 error 级别提示但**不阻断启动**的告警项 */
    errors: string[]
    /** 非阻断 warn 级提示（显式关闭校验等） */
    warnings: string[]
}

export interface DatabaseSslOptions {
    rejectUnauthorized: boolean
    ca?: string
}

/** 构造数据库驱动 TLS 选项（无 SSL 返回 false；CA 支持 `\n` 字面量归一化） */
export function buildDatabaseSslOptions(input: {
    databaseSsl: boolean
    databaseSslCa?: string
    rejectUnauthorized: boolean
}): false | DatabaseSslOptions {
    if (!input.databaseSsl) {
        return false
    }
    const ca = input.databaseSslCa ? input.databaseSslCa.replace(/\\n/gu, '\n') : undefined
    return ca
        ? { rejectUnauthorized: input.rejectUnauthorized, ca }
        : { rejectUnauthorized: input.rejectUnauthorized }
}

export interface DatabaseTlsEnvLike {
    DATABASE_SSL?: string
    DATABASE_SSL_CA?: string
    DATABASE_SSL_REJECT_UNAUTHORIZED?: string
}

/** 从环境变量（脚本 / CI 维护工具）构造与主应用一致的 TLS 选项 */
export function buildDatabaseSslOptionsFromEnv(env: DatabaseTlsEnvLike): false | DatabaseSslOptions {
    return buildDatabaseSslOptions({
        databaseSsl: env.DATABASE_SSL === 'true',
        databaseSslCa: env.DATABASE_SSL_CA,
        rejectUnauthorized: resolveDatabaseSslRejectUnauthorized(env.DATABASE_SSL_REJECT_UNAUTHORIZED),
    })
}

/**
 * 生成数据库 TLS 启动提示（不含 CA 文本、连接串或任何凭据）。
 *
 * - 启用 SSL 且校验开启但未提供 CA → error 提示补 CA（不阻断）；
 * - 显式关闭校验（`rejectUnauthorized=false`）→ warn 提示尽快恢复校验（不阻断）。
 */
export function findDatabaseTlsNotices(input: DatabaseTlsConfigInput): DatabaseTlsNotices {
    if (!input.databaseSsl) {
        return { errors: [], warnings: [] }
    }
    if (!input.rejectUnauthorized) {
        return {
            errors: [],
            warnings: [
                'DATABASE_SSL certificate verification is explicitly disabled (DATABASE_SSL_REJECT_UNAUTHORIZED=false); re-enable verification as soon as possible.',
            ],
        }
    }
    if (!input.databaseSslCa) {
        return {
            errors: [
                'DATABASE_SSL is enabled without DATABASE_SSL_CA: certificate verification is enforced by default. Provide DATABASE_SSL_CA (or explicitly set DATABASE_SSL_REJECT_UNAUTHORIZED=false to opt out).',
            ],
            warnings: [],
        }
    }
    return { errors: [], warnings: [] }
}
