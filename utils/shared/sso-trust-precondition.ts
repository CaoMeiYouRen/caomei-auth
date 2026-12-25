import { AUTH_BASE_PATH, normalizeAuthPath } from './auth-paths'

/**
 * SSO `trustEmailVerified` 前提守卫（阶段 42 M1.2 / SF-04）。
 *
 * `lib/auth/sso.ts` 以 `trustEmailVerified: true` 信任 IdP 返回的 `email_verified`，
 * 该选项仅在「用户无法自助注册 SSO 提供商」的前提下成立：`/sso/register` 等管理端点
 * 必须在 `disabledPaths` 中关闭，且 `providersLimit` 为 0（见 security.md §1.1）。
 *
 * 这里把该隐式前提抽成共享常量 + 纯函数：`lib/auth/sso.ts` 与启动期配置守卫读取同一组
 * 常量，避免注释约定与运行配置漂移；守卫不改变当前配置（当前前提成立）。
 */

/** SSO 自助注册端点（相对 `AUTH_BASE_PATH`） */
export const SSO_SELF_SERVICE_REGISTRATION_PATH = '/sso/register'

/** 关闭 SSO 自助注册（0 表示关闭） */
export const SSO_PROVIDERS_LIMIT = 0

/** 允许 SSO 首次登录时隐式创建本地用户 */
export const SSO_DISABLE_IMPLICIT_SIGN_UP = false

/** 信任 SSO 提供商返回的 email_verified（前提见文件头） */
export const SSO_TRUST_EMAIL_VERIFIED = true

export interface SsoTrustPreconditionInput {
    /** 是否信任 SSO 提供商返回的邮箱验证状态 */
    trustEmailVerified: boolean
    /** 是否关闭隐式注册（关闭后不存在首次登录自助建号面） */
    disableImplicitSignUp?: boolean
    /** SSO 提供商数量上限（0 表示禁止自助注册） */
    providersLimit?: number
    /** 传给 better-auth 的禁用路径（相对 `AUTH_BASE_PATH`，也接受带前缀的绝对路径） */
    disabledPaths: readonly string[]
}

function normalizeDisabledPath(path: string): string {
    const trimmed = path.trim()
    if (!trimmed) {
        return ''
    }
    const withoutPrefix = trimmed.startsWith(AUTH_BASE_PATH)
        ? trimmed.slice(AUTH_BASE_PATH.length)
        : trimmed
    return normalizeAuthPath(withoutPrefix)
}

/** 判断 `disabledPaths` 是否已关闭 SSO 自助注册端点（忽略首尾空白、尾部斜杠与 `AUTH_BASE_PATH` 前缀） */
export function isSsoSelfServiceRegistrationDisabled(disabledPaths: readonly string[]): boolean {
    return disabledPaths.some((path) => normalizeDisabledPath(path) === SSO_SELF_SERVICE_REGISTRATION_PATH)
}

/**
 * 返回 `trustEmailVerified` 前提违规项列表；空数组表示前提成立。
 *
 * 只要开启 `trustEmailVerified` 就校验前提（与 `disableImplicitSignUp` 取值无关：即使关闭隐式注册，
 * 既有已验证邮箱账号仍可能被上游 SSO 回调链接，上游 `requestSignUp` 也可覆盖该开关）。
 */
export function findSsoTrustPreconditionViolations(input: SsoTrustPreconditionInput): string[] {
    if (!input.trustEmailVerified) {
        return []
    }
    const violations: string[] = []
    if (input.providersLimit !== SSO_PROVIDERS_LIMIT) {
        violations.push(
            `trustEmailVerified requires providersLimit=${SSO_PROVIDERS_LIMIT} to disable self-service SSO registration, got ${String(input.providersLimit)}`,
        )
    }
    if (!isSsoSelfServiceRegistrationDisabled(input.disabledPaths)) {
        violations.push(
            `trustEmailVerified requires ${AUTH_BASE_PATH}${SSO_SELF_SERVICE_REGISTRATION_PATH} in disabledPaths`,
        )
    }
    return violations
}
