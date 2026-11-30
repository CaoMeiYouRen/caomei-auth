import type { H3Event } from 'h3'
import { createLocalizedError } from './i18n'
import { verifyAccountPassword, type PasswordVerificationFailure } from './recovery-proof'

const PASSWORD_FAILURE_MAP: Record<PasswordVerificationFailure, { statusCode: number, key: string }> = {
    PASSWORD_REQUIRED: { statusCode: 403, key: 'errors.recovery.proofRequired' },
    PASSWORD_INVALID: { statusCode: 403, key: 'errors.recovery.passwordInvalid' },
    TOO_MANY_ATTEMPTS: { statusCode: 429, key: 'errors.recovery.proofLocked' },
}

/**
 * 包装端点的密码确认门禁。
 *
 * 这些端点通过 `auth.api.*` 直接调用上游，绕过 better-auth 路由层限流；
 * 必须在调用前端点前自行校验密码并累计失败次数（按用户 15 分钟 5 次锁定）。
 */
export async function requireAccountPassword(
    event: H3Event,
    userId: string,
    password: string | null | undefined,
): Promise<void> {
    const result = await verifyAccountPassword(userId, password)
    if (result.ok) {
        return
    }
    const mapping = PASSWORD_FAILURE_MAP[result.reason]
    throw await createLocalizedError(event, {
        statusCode: mapping.statusCode,
        key: mapping.key,
        data: { code: result.reason },
    })
}
