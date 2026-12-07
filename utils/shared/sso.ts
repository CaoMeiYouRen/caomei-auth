/** 敏感字段脱敏后统一使用的占位值，管理端据此判断「已配置」而不暴露明文。 */
export const SSO_SECRET_MASK = '***'

/**
 * 判断提交的密钥值是否表示「未修改」。
 *
 * 空串、纯空白与打码占位都视为未提交新值：编辑表单不会回填明文，
 * 用户留空时应保留原密钥，而不是把占位值或空值写回实体（阶段 31 M2.1 / D162）。
 */
export function isUnchangedSsoSecret(value: unknown): boolean {
    if (value === undefined || value === null) {
        return true
    }
    if (typeof value !== 'string') {
        return false
    }
    const trimmed = value.trim()
    return trimmed === '' || trimmed === SSO_SECRET_MASK
}
