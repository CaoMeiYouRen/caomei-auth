import { describe, expect, it } from 'vitest'
import {
    MAX_IP_TEXT_LENGTH,
    isTrustedProxyAddress,
    normalizeClientIp,
    resolveClientIp,
    resolveForwardedClientIp,
    resolveTrustedClientIp,
} from '@/server/utils/client-ip'

/**
 * 阶段 17 M3.1：来源 IP 归一化边界矩阵。
 *
 * 动机：`varchar(45)` 列在 MySQL 严格模式 / PostgreSQL 下对超长与带端口值会整行拒绝，
 * SQLite 照存。这里锁住「合法值原样保留、不可归一化回落 null」的口径。
 */
describe('server/utils/client-ip', () => {
    it.each([
        ['203.0.113.10', '203.0.113.10'],
        ['  203.0.113.10  ', '203.0.113.10'],
        ['203.0.113.10:8080', '203.0.113.10'],
        ['2001:db8::1', '2001:db8::1'],
        ['[2001:db8::1]', '2001:db8::1'],
        ['[2001:db8::1]:443', '2001:db8::1'],
        ['fe80::1%eth0', 'fe80::1'],
        ['[fe80::1%eth0]:443', 'fe80::1'],
        ['::ffff:192.0.2.1', '::ffff:192.0.2.1'],
        ['203.0.113.10, 198.51.100.7', '203.0.113.10'],
        ['  , 198.51.100.7', null],
    ])('%s → %s', (input, expected) => {
        expect(normalizeClientIp(input)).toBe(expected)
    })

    it.each([
        [null, null],
        [undefined, null],
        ['', null],
        ['   ', null],
        ['unknown', null],
        ['not-an-ip', null],
        ['1.2.3.4:not-a-port', null],
        ['[2001:db8::1', null],
        ['999.1.1.1', null],
    ])('非法输入 %s 回落 null', (input, expected) => {
        expect(normalizeClientIp(input as string | null | undefined)).toBe(expected)
    })

    it('超过 45 字符的 IPv6 文本回落 null 而不是截断', () => {
        const longIp = `${'2001:db8:'.repeat(7)}1`
        expect(longIp.length).toBeGreaterThan(MAX_IP_TEXT_LENGTH)
        expect(normalizeClientIp(longIp)).toBeNull()
    })

    it('优先取 x-forwarded-for，其次回退 x-real-ip，两者都非法时为 null', () => {
        expect(resolveClientIp('203.0.113.10:80', '198.51.100.7')).toBe('203.0.113.10')
        expect(resolveClientIp(undefined, '198.51.100.7:443')).toBe('198.51.100.7')
        expect(resolveClientIp('garbage', 'also-garbage')).toBeNull()
        expect(resolveClientIp(undefined, undefined)).toBeNull()
    })

    it('只信任回环与私有网段作为反向代理', () => {
        expect(isTrustedProxyAddress('127.0.0.1')).toBe(true)
        expect(isTrustedProxyAddress('::1')).toBe(true)
        expect(isTrustedProxyAddress('::ffff:127.0.0.1')).toBe(true)
        expect(isTrustedProxyAddress('172.17.0.2')).toBe(true)
        expect(isTrustedProxyAddress('8.8.8.8')).toBe(false)
        expect(isTrustedProxyAddress('not-an-ip')).toBe(false)
        expect(isTrustedProxyAddress(null)).toBe(false)
    })

    it('可信代理才采信 XFF，且从右向左跳过可信跳数', () => {
        /* 直连客户端伪造 XFF 不生效 */
        expect(resolveTrustedClientIp({ socketAddress: '203.0.113.10', forwardedFor: '198.51.100.9' }))
            .toBe('203.0.113.10')
        /* 可信代理转发：取右侧第一个不可信地址 */
        expect(resolveTrustedClientIp({ socketAddress: '127.0.0.1', forwardedFor: '198.51.100.9' }))
            .toBe('198.51.100.9')
        expect(resolveTrustedClientIp({ socketAddress: '10.1.2.3', forwardedFor: '1.1.1.1, 198.51.100.9' }))
            .toBe('198.51.100.9')
        expect(resolveTrustedClientIp({ socketAddress: '10.1.2.3', forwardedFor: '203.0.113.7, 10.0.0.5' }))
            .toBe('203.0.113.7')
        expect(resolveTrustedClientIp({ socketAddress: '::ffff:127.0.0.1', forwardedFor: '198.51.100.9' }))
            .toBe('198.51.100.9')
        /* 没有 XFF 时回退 X-Real-IP，再回退 socket */
        expect(resolveTrustedClientIp({ socketAddress: '127.0.0.1', realIp: '198.51.100.11' }))
            .toBe('198.51.100.11')
        expect(resolveTrustedClientIp({ socketAddress: '127.0.0.1' })).toBe('127.0.0.1')
    })

    it('无 socket（Serverless）时只采信单值 XFF', () => {
        expect(resolveTrustedClientIp({ forwardedFor: '203.0.113.7' })).toBe('203.0.113.7')
        expect(resolveTrustedClientIp({ forwardedFor: '203.0.113.7, 10.0.0.5' })).toBeNull()
        expect(resolveTrustedClientIp({ forwardedFor: 'garbage', realIp: '198.51.100.8' }))
            .toBe('198.51.100.8')
    })

    it('审计场景取 XFF 最右侧合法地址', () => {
        expect(resolveForwardedClientIp('203.0.113.9, 10.0.0.1')).toBe('10.0.0.1')
        expect(resolveForwardedClientIp('garbage, 198.51.100.7')).toBe('198.51.100.7')
        expect(resolveForwardedClientIp(undefined, '198.51.100.6')).toBe('198.51.100.6')
        expect(resolveForwardedClientIp('garbage', 'also-garbage')).toBeNull()
    })
})
