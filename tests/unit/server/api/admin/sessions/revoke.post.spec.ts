import { describe, it, expect, vi, beforeEach } from 'vitest'
import { getValidatedRouterParams } from 'h3'
import handler from '@/server/api/admin/sessions/[id]/revoke.post'
import { auth } from '@/lib/auth'
import { dataSource } from '@/server/database'
import { checkAdmin } from '@/server/utils/check-admin'
import { auditFromEvent } from '@/server/utils/audit-log'

vi.mock('h3', async () => {
    const actual = await vi.importActual('h3')
    return {
        ...actual,
        getValidatedRouterParams: vi.fn(),
    }
})

vi.mock('@/lib/auth', () => ({
    auth: {
        api: {
            revokeUserSession: vi.fn(),
        },
    },
}))

vi.mock('@/server/database', () => ({
    dataSource: {
        getRepository: vi.fn(),
    },
}))

vi.mock('@/server/utils/check-admin', () => ({
    checkAdmin: vi.fn(),
}))

vi.mock('@/server/utils/audit-log', () => ({
    auditFromEvent: vi.fn(),
}))

vi.mock('@/server/utils/logger', () => ({
    default: {
        error: vi.fn(),
    },
}))

describe('server/api/admin/sessions/[id]/revoke.post', () => {
    const mockRepo = {
        findOne: vi.fn(),
    }

    const createEvent = () => ({
        headers: new Headers(),
        context: { params: { id: 'session-1' } },
    }) as any

    beforeEach(() => {
        vi.clearAllMocks()
        vi.mocked(dataSource.getRepository).mockReturnValue(mockRepo as any)
        vi.mocked(checkAdmin).mockResolvedValue({
            status: 200,
            success: true,
            data: { userId: 'admin-1', session: { session: { id: 'admin-session' } } },
            demoMode: false,
        } as any)
        vi.mocked(getValidatedRouterParams).mockResolvedValue({
            success: true,
            data: { id: 'session-1' },
        } as any)
        vi.mocked(auth.api.revokeUserSession).mockResolvedValue({ success: true } as any)
    })

    it('未登录时返回 401 且不触达数据库', async () => {
        vi.mocked(checkAdmin).mockRejectedValue(Object.assign(new Error('未登录用户'), { statusCode: 401 }))

        await expect(handler(createEvent())).rejects.toMatchObject({ statusCode: 401 })
        expect(mockRepo.findOne).not.toHaveBeenCalled()
        expect(auth.api.revokeUserSession).not.toHaveBeenCalled()
    })

    it('非管理员返回 403 且不触达数据库', async () => {
        vi.mocked(checkAdmin).mockRejectedValue(Object.assign(new Error('无权限访问'), { statusCode: 403 }))

        await expect(handler(createEvent())).rejects.toMatchObject({ statusCode: 403 })
        expect(mockRepo.findOne).not.toHaveBeenCalled()
        expect(auth.api.revokeUserSession).not.toHaveBeenCalled()
    })

    it('参数非法时返回 400', async () => {
        vi.mocked(getValidatedRouterParams).mockResolvedValue({
            success: false,
            error: { issues: [{ message: 'validation.idRequired' }] },
        } as any)

        await expect(handler(createEvent())).rejects.toMatchObject({
            statusCode: 400,
            message: '参数校验失败',
        })
        expect(mockRepo.findOne).not.toHaveBeenCalled()
    })

    it('拒绝撤销调用者自身会话并返回 409 冲突', async () => {
        vi.mocked(getValidatedRouterParams).mockResolvedValue({
            success: true,
            data: { id: 'admin-session' },
        } as any)

        await expect(handler(createEvent())).rejects.toMatchObject({
            statusCode: 409,
            message: '不能撤销当前登录的会话',
        })
        expect(mockRepo.findOne).not.toHaveBeenCalled()
        expect(auth.api.revokeUserSession).not.toHaveBeenCalled()
    })

    it('会话不存在时返回 404', async () => {
        mockRepo.findOne.mockResolvedValue(null)

        await expect(handler(createEvent())).rejects.toMatchObject({
            statusCode: 404,
            message: '会话不存在或已被撤销',
        })
        expect(auth.api.revokeUserSession).not.toHaveBeenCalled()
    })

    it('better-auth 未确认撤销时返回 500 且不写审计', async () => {
        mockRepo.findOne.mockResolvedValue({ id: 'session-1', token: 'token-1', userId: 'user-1' })
        vi.mocked(auth.api.revokeUserSession).mockResolvedValue({ success: false } as any)

        await expect(handler(createEvent())).rejects.toMatchObject({
            statusCode: 500,
            message: '撤销会话失败，请稍后重试',
        })
        expect(auditFromEvent).not.toHaveBeenCalled()
    })

    it('按会话 ID 解析 token 撤销并写审计', async () => {
        mockRepo.findOne.mockResolvedValue({ id: 'session-1', token: 'token-1', userId: 'user-1' })
        const event = createEvent()

        await expect(handler(event)).resolves.toEqual({ status: true })

        expect(mockRepo.findOne).toHaveBeenCalledWith({
            where: { id: 'session-1' },
            select: ['id', 'token', 'userId'],
        })
        expect(auth.api.revokeUserSession).toHaveBeenCalledWith({
            body: { sessionToken: 'token-1' },
            headers: event.headers,
        })
        expect(auditFromEvent).toHaveBeenCalledWith(event, expect.objectContaining({
            action: 'session.revoke',
            actorId: 'admin-1',
            targetUserId: 'user-1',
            after: { sessionId: 'session-1' },
            source: 'admin',
        }))
    })
})
