import { defineEventHandler, getRequestHeader, setResponseHeaders, type H3Event } from 'h3'
import { AUTH_BASE_URL } from '@/utils/shared/env'
import { isTrustedProxyAddress } from '@/server/utils/client-ip'

/**
 * 全站安全响应头（阶段 23 安全加固）。
 *
 * 认证站点的登录页、OAuth 同意页都属于高价值决策界面：
 * - `frame-ancestors 'none'` / `X-Frame-Options: DENY` 阻断点击劫持（OAuth 同意页尤其关键）；
 * - `nosniff` 阻止浏览器把上传内容嗅探成 HTML；
 * - `Referrer-Policy` 避免完整 URL（含 OAuth state / 令牌参数）经 Referer 外泄。
 *
 * CSP 只设置不与现有内联脚本 / 样式冲突的指令：`frame-ancestors` / `base-uri` 之外的
 * `object-src 'none'` 与 `form-action 'self'` 属低风险增量。
 * 完整 CSP（`default-src` / `script-src` / `style-src`）需要配合构建期 nonce 或 hash 单独推进，
 * 避免误伤 Nuxt payload、内联样式与统计脚本；评估见 `docs/design/governance/2026-12-26-csp-coverage-assessment.md`。
 */
const SECURITY_HEADERS = {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Content-Security-Policy': 'frame-ancestors \'none\'; base-uri \'self\'; object-src \'none\'; form-action \'self\'',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
} as const

function isHttpsRequest(event: H3Event): boolean {
    const proto = getRequestHeader(event, 'x-forwarded-proto')?.split(',')[0]?.trim().toLowerCase()
    const socketAddress = event.node?.req?.socket?.remoteAddress
    /* 只有可信代理写入的 X-Forwarded-Proto 才可信；直连客户端伪造时不写入 HSTS */
    const trustedProto = proto && (!socketAddress || isTrustedProxyAddress(socketAddress))
    if (trustedProto) {
        return proto === 'https'
    }
    return AUTH_BASE_URL.startsWith('https://')
}

export default defineEventHandler((event) => {
    setResponseHeaders(event, { ...SECURITY_HEADERS })
    if (isHttpsRequest(event)) {
        setResponseHeaders(event, {
            'Strict-Transport-Security': 'max-age=31536000',
        })
    }
})
