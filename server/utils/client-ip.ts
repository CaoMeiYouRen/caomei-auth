import { BlockList, isIP } from 'node:net'
import type { H3Event } from 'h3'
import { TRUSTED_PROXIES } from '@/utils/shared/env'

/**
 * 请求来源 IP 归一化（阶段 17 D62）。
 *
 * 背景：`login_event.ip` 与审计日志的 `ip` 是 `varchar(45)`（IPv6 文本上限）。
 * 写入侧原样取 `x-forwarded-for` 首段 / `x-real-ip`，会带出端口、方括号、IPv6 zone index
 * 或客户端自造的超长值：MySQL 严格模式与 PostgreSQL 会整行拒绝（事件静默丢失），
 * SQLite 则照存，形成三方言行为分叉。
 *
 * 口径：
 * - 取 `x-forwarded-for` 首段，去空白；
 * - `[IPv6]` / `[IPv6]:port` 去方括号与端口；`IPv4:port` 去端口；
 * - 去 IPv6 zone index（`%eth0`）；
 * - `net.isIP()` 校验，非法或长度 > 45 一律回落 `null`（不截断：截断会伪造出别的合法 IP）。
 */
export const MAX_IP_TEXT_LENGTH = 45

/** 从可能带端口的 IPv4 文本里剥掉端口（`203.0.113.10:8080`） */
function stripIpv4Port(value: string): string {
    const match = /^(\d{1,3}(?:\.\d{1,3}){3}):(\d{1,5})$/u.exec(value)
    return match ? match[1]! : value
}

/**
 * 归一化单个 IP 文本；无法归一化时返回 `null`。
 *
 * 纯函数、无 IO，便于在审计 / 登录事件 / 仓储层共用同一口径。
 */
export function normalizeClientIp(raw: string | null | undefined): string | null {
    if (typeof raw !== 'string') {
        return null
    }

    const first = raw.split(',')[0]?.trim()
    if (!first) {
        return null
    }

    let candidate = first
    if (candidate.startsWith('[')) {
        const closing = candidate.indexOf(']')
        if (closing === -1) {
            return null
        }
        candidate = candidate.slice(1, closing)
    } else {
        candidate = stripIpv4Port(candidate)
    }

    const zoneIndex = candidate.indexOf('%')
    if (zoneIndex !== -1) {
        candidate = candidate.slice(0, zoneIndex)
    }

    if (!candidate || candidate.length > MAX_IP_TEXT_LENGTH) {
        return null
    }
    if (isIP(candidate) === 0) {
        return null
    }
    return candidate
}

/**
 * 从 `x-forwarded-for` / `x-real-ip` 取值并归一化。
 *
 * 该函数不做可信代理判定，仅用于无法获取 socket 地址的场景（如 better-auth 的
 * Web Request 钩子）。需要参与限流 / 鉴权口径的调用方必须使用 `resolveRequestIp`。
 */
export function resolveClientIp(forwardedFor?: string | null, realIp?: string | null): string | null {
    return normalizeClientIp(forwardedFor) ?? normalizeClientIp(realIp)
}

/** 去掉 IPv4-mapped IPv6 前缀，保证 `::ffff:127.0.0.1` 能命中 IPv4 网段 */
function normalizeProxyCandidate(value: string): string {
    const mapped = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/iu.exec(value)
    return mapped?.[1] ?? value
}

let trustedProxyList: BlockList | null = null

function getTrustedProxyList(): BlockList {
    if (trustedProxyList) {
        return trustedProxyList
    }
    const list = new BlockList()
    for (const entry of TRUSTED_PROXIES) {
        const [address, prefixText] = entry.split('/')
        const family = isIP(address ?? '')
        if (family === 0) {
            continue
        }
        const defaultPrefix = family === 6 ? 128 : 32
        const prefix = prefixText === undefined ? defaultPrefix : Number(prefixText)
        const maxPrefix = family === 6 ? 128 : 32
        if (!Number.isInteger(prefix) || prefix < 0 || prefix > maxPrefix) {
            continue
        }
        try {
            list.addSubnet(address!, prefix, family === 6 ? 'ipv6' : 'ipv4')
        } catch {
            /* 非法条目直接跳过，避免启动期崩溃 */
        }
    }
    trustedProxyList = list
    return list
}

/** 判断某个地址是否属于可信反向代理网段 */
export function isTrustedProxyAddress(address: string | null | undefined): boolean {
    if (!address) {
        return false
    }
    const normalized = normalizeProxyCandidate(address)
    const family = isIP(normalized)
    if (family === 0) {
        return false
    }
    return getTrustedProxyList().check(normalized, family === 6 ? 'ipv6' : 'ipv4')
}

export interface TrustedClientIpInput {
    /** 直接连接方地址（socket.remoteAddress） */
    socketAddress?: string | null
    forwardedFor?: string | null
    realIp?: string | null
}

/**
 * 可信来源 IP 解析（阶段 23 安全加固）。
 *
 * 口径：
 * - 直接连接方是可信代理时，从 `x-forwarded-for` 右侧向左跳过可信代理，取第一个不可信地址；
 *   没有 XFF 时回退 `x-real-ip`，再回退 socket 地址；
 * - 直接连接方不可信时，忽略 XFF / X-Real-IP，只使用 socket 地址（客户端无法伪造）；
 * - 拿不到 socket 地址（Serverless / 测试）时，仅在 XFF 为单值时采信，避免多值链被伪造。
 */
export function resolveTrustedClientIp(input: TrustedClientIpInput): string | null {
    const socket = normalizeClientIp(input.socketAddress)
    const forwarded = (input.forwardedFor ?? '')
        .split(',')
        .map((value) => value.trim())
        .filter(Boolean)

    if (socket) {
        if (!isTrustedProxyAddress(socket)) {
            return socket
        }
        if (forwarded.length > 0) {
            for (let index = forwarded.length - 1; index >= 0; index -= 1) {
                const candidate = normalizeClientIp(forwarded[index])
                if (!candidate) {
                    continue
                }
                if (isTrustedProxyAddress(candidate)) {
                    continue
                }
                return candidate
            }
            return null
        }
        return normalizeClientIp(input.realIp) ?? socket
    }

    /* 无 socket：只在单值 XFF 时采信，避免攻击者用逗号链伪造首段 */
    if (forwarded.length === 1) {
        const candidate = normalizeClientIp(forwarded[0])
        if (candidate) {
            return candidate
        }
    }
    return normalizeClientIp(input.realIp)
}

/**
 * 审计专用：无法获取 socket 时取 XFF 最右侧的合法地址。
 *
 * 反代通常把真实来源追加到链尾，因此右侧比左侧更难被客户端伪造；多值一律不取首段。
 */
export function resolveForwardedClientIp(forwardedFor?: string | null, realIp?: string | null): string | null {
    const entries = (forwardedFor ?? '')
        .split(',')
        .map((value) => value.trim())
        .filter(Boolean)
    for (let index = entries.length - 1; index >= 0; index -= 1) {
        const candidate = normalizeClientIp(entries[index])
        if (candidate) {
            return candidate
        }
    }
    return normalizeClientIp(realIp)
}

/** 从 H3 事件解析可信来源 IP（限流、审计、日志统一入口） */
export function resolveRequestIp(event: H3Event): string | null {
    const headers = event.node?.req?.headers as Record<string, string | string[] | undefined> | undefined
    const forwardedHeader = headers?.['x-forwarded-for']
    /* Cloudflare Workers 等无 socket 运行时提供 cf-connecting-ip；仅在拿不到 socket 时作为回落 */
    const realIpHeader = headers?.['x-real-ip'] ?? headers?.['cf-connecting-ip']
    return resolveTrustedClientIp({
        socketAddress: event.node?.req?.socket?.remoteAddress,
        forwardedFor: Array.isArray(forwardedHeader) ? forwardedHeader.join(',') : forwardedHeader,
        realIp: Array.isArray(realIpHeader) ? realIpHeader[0] : realIpHeader,
    })
}
