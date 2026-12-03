import { createAuthMiddleware } from 'better-auth/api'
import type { BetterAuthOptions } from 'better-auth'
import { auditSocialAccountLinked } from '@/server/utils/audit-hooks'
import { assertAdminWriteAllowed, assertPasswordResetCompleted } from '@/server/utils/recovery-guards'
import { applyChannelChangeBeforeSession } from '@/server/utils/channel-change-apply'
import { assertRegistrationAllowed } from '@/server/utils/registration-guard'

/**
 * better-auth 请求钩子（阶段 27 M1.2）。
 *
 * - `hooks.before`：管理员写操作边界（阶段 9 D8 / D9），禁止直接改邮箱 / 手机与代设密码。
 * - `databaseHooks`：注册准入（邮箱域名 / 手机号国家码）、社交绑定审计、重置密码会话守卫与冷静期。
 */
export const authHooks: BetterAuthOptions['hooks'] = {
    before: createAuthMiddleware(async (ctx) => {
        assertAdminWriteAllowed(ctx.path, ctx.body, ctx.request)
    }),
}

export const databaseHooks: BetterAuthOptions['databaseHooks'] = {
    user: {
        create: {
            before: async (user, context) => {
                await assertRegistrationAllowed({
                    email: user.email,
                    phone: (user as { phoneNumber?: string | null }).phoneNumber,
                    emailVerified: (user as { emailVerified?: boolean | null }).emailVerified,
                }, context)
                return { data: user }
            },
        },
        update: {
            before: async (data, context) => {
                const changes = data as { email?: string | null, phoneNumber?: string | null }
                /* 只在邮箱 / 手机号变更时校验，避免时区、语言等更新被误拦 */
                if (changes.email === undefined && changes.phoneNumber === undefined) {
                    return { data }
                }
                await assertRegistrationAllowed({
                    email: changes.email,
                    phone: changes.phoneNumber,
                }, context)
                return { data }
            },
        },
    },
    account: {
        create: {
            /* 社交账号绑定成功后记录结构化审计（阶段 9 M1） */
            after: async (account, context) => {
                auditSocialAccountLinked(account, context)
            },
        },
    },
    session: {
        create: {
            /* 强制重置密码期间拒绝任何新会话（阶段 9 M11） */
            before: async (session, context) => {
                /* 冷静期到期即生效：旧邮箱不得再拿到新会话（阶段 10 M3.1） */
                if (typeof session.userId === 'string') {
                    await applyChannelChangeBeforeSession(session.userId)
                }
                await assertPasswordResetCompleted(session, context?.request)
                return { data: session }
            },
        },
    },
}
