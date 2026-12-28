import { sso } from '@better-auth/sso'
import {
    SSO_DISABLE_IMPLICIT_SIGN_UP,
    SSO_PROVIDERS_LIMIT,
    SSO_TRUST_EMAIL_VERIFIED,
} from '@/utils/shared/sso-trust-precondition'
import {
    SSO_ADMIN_ATTRIBUTE_GRANT,
    SSO_ADMIN_DEPARTMENT_ALLOWLIST,
    SSO_ADMIN_JOB_TITLE_ALLOWLIST,
} from '@/utils/shared/env'
import { resolveSsoAdminRole } from '@/utils/shared/sso-admin-role'

/**
 * SSO 插件配置（阶段 27 M1.3）。
 *
 * 用户自动注册、组织自动配置与自助注册限制；提供商由管理员通过
 * `/api/admin/sso/providers` 维护，登录端点仍由 `disabledPaths` 守住。
 */
export const ssoOptions: Parameters<typeof sso>[0] = {
    // 用户自动注册函数，当用户通过 SSO 提供商登录时运行
    provisionUser: async ({ user, provider }) => {
        // 记录 SSO 登录日志
        console.log(`用户 ${user.email} 通过 SSO 提供商 ${provider.providerId} 登录`)

        // 可以在这里添加用户同步逻辑，如：
        // - 更新用户资料信息
        // - 同步外部系统数据
        // - 创建用户特定资源
        // - 记录登录审计日志

    // 示例：更新用户最后登录时间
    // await updateUserLastLogin(user.id, provider.providerId)
    },
    // 组织自动配置选项
    organizationProvisioning: {
        disabled: false, // 启用组织自动配置
        defaultRole: 'member', // 新成员的默认角色
        // 按 SF-03 默认策略 A 解析角色：默认不按 IdP 属性自动授 admin（详见 utils/shared/sso-admin-role.ts）
        getRole: async ({ userInfo }) => resolveSsoAdminRole(
            userInfo.attributes as Record<string, unknown> | undefined,
            {
                mode: SSO_ADMIN_ATTRIBUTE_GRANT,
                departmentAllowlist: SSO_ADMIN_DEPARTMENT_ALLOWLIST,
                jobTitleAllowlist: SSO_ADMIN_JOB_TITLE_ALLOWLIST,
            },
        ),
    },
    // 默认覆盖用户信息：使用 SSO 提供商的信息更新本地用户信息
    defaultOverrideUserInfo: false,
    // 隐式注册：false 表示允许 SSO 首次登录时自动创建本地用户
    disableImplicitSignUp: SSO_DISABLE_IMPLICIT_SIGN_UP,
    // 禁止用户自助注册 SSO 提供商（0 表示关闭，双保险：disabledPaths 已关闭该端点）
    // 提供商只能由管理员通过 /api/admin/sso/providers 维护
    providersLimit: SSO_PROVIDERS_LIMIT,
    // 信任邮箱验证状态：信任 SSO 提供商返回的 email_verified。
    // 该选项仅在上游端点不可自助注册时成立（见 disabledPaths 与本文件注释）；
    // 若未来要重新开放 /sso/register，必须同时改为 false 或启用 domainVerification。
    trustEmailVerified: SSO_TRUST_EMAIL_VERIFIED,
}
