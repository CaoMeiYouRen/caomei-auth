// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { toAdminSessionView } from '@/server/utils/admin-session-view'

/**
 * 阶段 27 M2.3：管理端会话视图共享序列化。
 *
 * 日志页与会话弹窗共用同一函数，字段口径以这里为准；序列化不读取 token。
 */
describe('toAdminSessionView', () => {
    it('统一产出弹窗与日志页共用字段', () => {
        const createdAt = new Date('2026-12-01T00:00:00Z')
        const expiresAt = new Date('2027-01-01T00:00:00Z')
        const view = toAdminSessionView({
            id: 'session-1',
            userId: 'user-1',
            user: { id: 'user-1', name: '测试用户', email: 'user@example.com' },
            ipAddress: '203.0.113.10',
            userAgent: 'UA',
            createdAt,
            expiresAt,
        })

        expect(view).toMatchObject({
            id: 'session-1',
            userId: 'user-1',
            user: { id: 'user-1', name: '测试用户', email: 'user@example.com' },
            ipAddress: '203.0.113.10',
            userAgent: 'UA',
            createdAt,
            loginTime: createdAt,
            expiresAt,
            isActive: true,
            location: '',
            provider: 'email',
        })
        expect(view.device).toEqual({ browser: expect.any(String), os: expect.any(String) })
    })

    it('兼容 Demo 数据的 loginTime / device / isActive 口径', () => {
        const loginTime = new Date('2026-12-01T00:00:00Z')
        const expiresAt = new Date('2026-12-31T00:00:00Z')
        const device = { browser: 'Chrome 140.0.0.0', os: 'Windows 10.0.0', device: 'Desktop', isMobile: false }
        const view = toAdminSessionView({
            id: 'demo-1',
            userId: 'user-1',
            user: { id: 'user-1', name: 'Demo', email: 'demo@example.com' },
            loginTime,
            expiresAt,
            isActive: false,
            ipAddress: '203.0.113.10',
            location: '北京市',
            device,
            provider: 'oauth',
        })

        expect(view).toMatchObject({
            createdAt: loginTime,
            loginTime,
            isActive: false,
            location: '北京市',
            device,
            provider: 'oauth',
        })
    })

    it('不把会话令牌带入视图', () => {
        const view = toAdminSessionView({
            id: 'session-1',
            token: 'secret-token',
            expiresAt: new Date('2027-01-01T00:00:00Z'),
        } as never)

        expect(JSON.stringify(view)).not.toContain('secret-token')
    })
})
