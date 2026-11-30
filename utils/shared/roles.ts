/**
 * 角色判定（前后端共用）。
 *
 * better-auth 的 `role` 可能是逗号 / 空格分隔的多角色（如 `member,admin`），
 * 必须按单个角色精确匹配，禁止用 `String.includes('admin')`：
 * `not-admin`、`superadmin` 都不应被当成管理员。
 */
export function hasAdminRole(role?: string | string[] | null): boolean {
    if (Array.isArray(role)) {
        return role.some((item) => item.trim() === 'admin')
    }
    return role?.split(/[\s,]+/).includes('admin') ?? false
}
