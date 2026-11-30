import { AUTH_BASE_URL, AUTH_SECRET } from '@/utils/shared/env'
import { findRuntimeConfigViolations } from '@/server/utils/runtime-config-guard'
import logger from '@/server/utils/logger'

/**
 * 启动期配置守卫：生产环境拒绝弱密钥 / 缺失基础 URL。
 *
 * 放在 Nitro 插件而不是模块顶层，避免 `nuxt build` 阶段因缺少运行时环境变量而失败。
 */
export default defineNitroPlugin(() => {
    const violations = findRuntimeConfigViolations({
        nodeEnv: process.env.NODE_ENV,
        authSecret: AUTH_SECRET,
        authBaseUrl: AUTH_BASE_URL,
    })
    if (!violations.length) {
        return
    }
    for (const violation of violations) {
        logger.error(`[security] refusing to start: ${violation}`)
    }
    throw new Error(`Insecure runtime configuration: ${violations.join('; ')}`)
})
