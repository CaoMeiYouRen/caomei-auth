// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/server/utils/check-admin', () => ({ checkAdmin: vi.fn() }))
vi.mock('@/server/utils/validation', () => ({ validateParamsSafe: vi.fn() }))
vi.mock('@/server/utils/i18n', () => ({
    getServerI18n: vi.fn(async () => ({ t: (key: string) => key })),
    createLocalizedError: vi.fn(async (_event: unknown, options: { statusCode: number, key: string }) => {
        const error = new Error(options.key)
        Object.assign(error, { statusCode: options.statusCode })
        return error
    }),
}))
vi.mock('@/server/database', () => ({
    dataSource: {
        getRepository: vi.fn(),
    },
}))
vi.mock('@/server/utils/audit-log', () => ({ auditFromEvent: vi.fn() }))
vi.mock('@/lib/auth', () => ({
    auth: {
        api: {
            revokeUserSessions: vi.fn(async () => ({ status: true })),
        },
    },
}))

const { checkAdmin } = await import('@/server/utils/check-admin')
const { validateParamsSafe } = await import('@/server/utils/validation')
const { dataSource } = await import('@/server/database')
const { auditFromEvent } = await import('@/server/utils/audit-log')
const { auth } = await import('@/lib/auth')
const { default: handler } = await import('@/server/api/admin/users/[id]/revoke-sessions.post')

const event = {} as never
const userRepo = { findOne: vi.fn() }

describe('admin users revoke all sessions', () => {
    beforeEach(() => {
        vi.clearAllMocks()
        vi.mocked(checkAdmin).mockResolvedValue({ data: { userId: 'admin-1' } } as never)
        vi.mocked(validateParamsSafe).mockResolvedValue({ success: true, data: { id: 'user-1' } } as never)
        userRepo.findOne.mockResolvedValue({ id: 'user-1' })
        vi.mocked(dataSource.getRepository).mockReturnValue(userRepo as never)
    })

    it('撤销其他用户全部会话成功并写审计', async () => {
        const result = await handler(event)

        expect(result).toEqual({ status: true })
        expect(auth.api.revokeUserSessions).toHaveBeenCalledWith({
            body: { userId: 'user-1' },
            headers: undefined,
        })
        expect(auditFromEvent).toHaveBeenCalledWith(event, expect.objectContaining({
            action: 'session.revokeAll',
            actorId: 'admin-1',
            targetUserId: 'user-1',
            source: 'admin',
        }))
    })

    it('撤销自身全部会话返回 409 且不调用撤销与审计（阶段 28 M2.1）', async () => {
        vi.mocked(validateParamsSafe).mockResolvedValue({ success: true, data: { id: 'admin-1' } } as never)
        userRepo.findOne.mockResolvedValue({ id: 'admin-1' })

        await expect(handler(event)).rejects.toMatchObject({
            statusCode: 409,
            message: 'errors.admin.cannotRevokeOwnSessions',
        })
        expect(auth.api.revokeUserSessions).not.toHaveBeenCalled()
        expect(auditFromEvent).not.toHaveBeenCalled()
    })

    it('路径参数大小写不同但命中同一用户时仍按数据库 id 判定自身（阶段 28 R1-W3）', async () => {
        vi.mocked(validateParamsSafe).mockResolvedValue({ success: true, data: { id: 'ADMIN-1' } } as never)
        userRepo.findOne.mockResolvedValue({ id: 'admin-1' })

        await expect(handler(event)).rejects.toMatchObject({ statusCode: 409 })
        expect(auth.api.revokeUserSessions).not.toHaveBeenCalled()
    })

    it('目标用户不存在时返回 404', async () => {
        userRepo.findOne.mockResolvedValue(null)

        await expect(handler(event)).rejects.toMatchObject({ statusCode: 404 })
        expect(auth.api.revokeUserSessions).not.toHaveBeenCalled()
    })

    it('参数非法时返回 400', async () => {
        vi.mocked(validateParamsSafe).mockResolvedValue({ success: false } as never)

        await expect(handler(event)).rejects.toMatchObject({ statusCode: 400 })
        expect(userRepo.findOne).not.toHaveBeenCalled()
    })
})
