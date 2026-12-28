/**
 * SSO 管理员角色解析（2026-12-28 用户确认 SF-03 默认策略 A）。
 *
 * 默认 `disabled`：不按 IdP 属性自动授予 `admin`，SSO 新用户一律为 `member`，管理员由管理端授予。
 * - `allowlist`：仅当部门 / 职位在显式白名单中（大小写不敏感、去首尾空白、精确相等）时授 `admin`；
 * - `legacy`：完全保留旧规则（`jobTitle` 含 manager/director/admin 子串，或部门等于 IT / 信息技术部），
 *   仅供迁移过渡并会在启动时告警；
 * - 未知取值（含大小写变体）按 `disabled` 处理（fail-closed）并标记 invalid 供启动守卫告警 / 严格模式拒绝。
 *
 * 设计 / 开关契约见 docs/design/governance/2026-12-25-sso-admin-attribute-grant.md。
 */

export type SsoAdminAttributeGrantMode = 'disabled' | 'allowlist' | 'legacy'

export interface SsoAdminRoleConfig {
    /** 属性直授策略 */
    mode: SsoAdminAttributeGrantMode
    /** 部门白名单（精确匹配，大小写不敏感） */
    departmentAllowlist: readonly string[]
    /** 职位白名单（精确匹配，大小写不敏感） */
    jobTitleAllowlist: readonly string[]
}

export interface SsoAdminAttributeGrantParseResult {
    mode: SsoAdminAttributeGrantMode
    /** 是否提供了非法取值（已回落 disabled，供启动守卫告警 / 严格模式拒绝启动） */
    invalid: boolean
}

export interface SsoAdminRoleWarningInput {
    mode: SsoAdminAttributeGrantMode
    invalidGrantMode?: boolean
}

const SSO_ADMIN_ATTRIBUTE_GRANT_MODES = new Set<SsoAdminAttributeGrantMode>(['disabled', 'allowlist', 'legacy'])

/** 解析 `SSO_ADMIN_ATTRIBUTE_GRANT`：未设置 / 空串 → disabled（不告警）；只接受精确小写枚举值 */
export function parseSsoAdminAttributeGrant(value: string | undefined): SsoAdminAttributeGrantParseResult {
    if (value === undefined || value === '') {
        return { mode: 'disabled', invalid: false }
    }
    if (SSO_ADMIN_ATTRIBUTE_GRANT_MODES.has(value as SsoAdminAttributeGrantMode)) {
        return { mode: value as SsoAdminAttributeGrantMode, invalid: false }
    }
    return { mode: 'disabled', invalid: true }
}

/** 解析逗号分隔白名单：去首尾空白、忽略空项、统一小写并去重 */
export function parseSsoAdminAllowlist(value: string | undefined): string[] {
    if (!value) {
        return []
    }
    const entries = value
        .split(',')
        .map((entry) => entry.trim().toLowerCase())
        .filter(Boolean)
    return [...new Set(entries)]
}

function normalizeAllowlist(entries: readonly string[]): string[] {
    return entries.map((entry) => entry.trim().toLowerCase()).filter(Boolean)
}

function normalizeAttributeString(value: unknown): string | null {
    if (typeof value !== 'string') {
        return null
    }
    const normalized = value.trim().toLowerCase()
    return normalized ? normalized : null
}

/**
 * 按配置解析 SSO 用户的组织角色。
 *
 * 仅接受字符串属性；数字 / 布尔 / 数组 / 对象一律视为未命中（不授 `admin`，fail-closed）。
 */
export function resolveSsoAdminRole(
    attributes: Record<string, unknown> | undefined | null,
    config: SsoAdminRoleConfig,
): 'admin' | 'member' {
    if (config.mode === 'disabled') {
        return 'member'
    }

    const department = attributes?.department
    const jobTitle = attributes?.jobTitle

    if (config.mode === 'legacy') {
        const title = typeof jobTitle === 'string' ? jobTitle.toLowerCase() : ''
        if (title.includes('manager') || title.includes('director') || title.includes('admin')) {
            return 'admin'
        }
        const dept = typeof department === 'string' ? department.toLowerCase() : ''
        if (dept === 'it' || dept === '信息技术部') {
            return 'admin'
        }
        return 'member'
    }

    const normalizedDepartment = normalizeAttributeString(department)
    if (normalizedDepartment && normalizeAllowlist(config.departmentAllowlist).includes(normalizedDepartment)) {
        return 'admin'
    }
    const normalizedJobTitle = normalizeAttributeString(jobTitle)
    if (normalizedJobTitle && normalizeAllowlist(config.jobTitleAllowlist).includes(normalizedJobTitle)) {
        return 'admin'
    }
    return 'member'
}

/** 返回 SSO 管理员属性直授相关的非阻断启动告警（`legacy` 过渡、非法取值） */
export function findSsoAdminRoleWarnings(input: SsoAdminRoleWarningInput): string[] {
    const warnings: string[] = []
    if (input.invalidGrantMode) {
        warnings.push(
            'SSO_ADMIN_ATTRIBUTE_GRANT has an invalid value; falling back to disabled (no attribute-based admin grant). Use disabled, allowlist, or legacy.',
        )
    }
    if (input.mode === 'legacy') {
        warnings.push(
            'SSO_ADMIN_ATTRIBUTE_GRANT=legacy keeps attribute-based admin grant (department/jobTitle); migrate to allowlist or grant admin manually.',
        )
    }
    return warnings
}
