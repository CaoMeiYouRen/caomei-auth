/**
 * 外部请求超时错误识别与映射。
 *
 * 邮件 / 短信 / 存储 SDK 的显式中断统一在这里识别：超时错误映射为带明确消息与
 * 原始 cause 的 Error，其余错误原样抛出（不吞异常）。
 */

const TIMEOUT_ERROR_NAMES = new Set(['TimeoutError', 'AbortError', 'BlobRequestAbortedError'])
const TIMEOUT_ERROR_CODES = new Set([
    'ETIMEDOUT',
    'ECONNABORTED',
    'ESOCKETTIMEDOUT',
    'UND_ERR_CONNECT_TIMEOUT',
    'UND_ERR_HEADERS_TIMEOUT',
    'UND_ERR_BODY_TIMEOUT',
    'ABORT_ERR',
])
/* 仅匹配明确的超时文案，避免把「Invalid timeout parameter」等业务错误误判为超时 */
const TIMEOUT_MESSAGE_PATTERN = /\b(?:timed?\s+out|timeout\s+of\s+\d+\s*ms\s+exceeded)\b/iu

function matchesTimeoutError(error: unknown, depth: number): boolean {
    if (!error || typeof error !== 'object' || depth > 3) {
        return false
    }
    const candidate = error as {
        name?: unknown
        message?: unknown
        code?: unknown
        timeoutType?: unknown
        cause?: unknown
    }
    if (typeof candidate.name === 'string' && TIMEOUT_ERROR_NAMES.has(candidate.name)) {
        return true
    }
    if (typeof candidate.code === 'string' && TIMEOUT_ERROR_CODES.has(candidate.code)) {
        return true
    }
    if (typeof candidate.timeoutType === 'string' && candidate.timeoutType.length > 0) {
        return true
    }
    if (typeof candidate.message === 'string' && TIMEOUT_MESSAGE_PATTERN.test(candidate.message)) {
        return true
    }
    return matchesTimeoutError(candidate.cause, depth + 1)
}

/** 判断是否为超时 / 中断类错误（结构化字段优先，并检查有界 cause 链） */
export function isExternalTimeoutError(error: unknown): boolean {
    return matchesTimeoutError(error, 0)
}

/** 构造带 cause 的超时错误（保留原始错误链便于定位） */
export function createExternalTimeoutError(label: string, timeoutMs: number, cause: unknown): Error {
    return new Error(`${label} timed out after ${timeoutMs}ms`, { cause })
}
