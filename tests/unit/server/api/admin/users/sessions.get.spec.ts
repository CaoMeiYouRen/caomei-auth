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

const { checkAdmin } = await import('@/server/utils/check-admin')
const { validateParamsSafe } = await import('@/server/utils/validation')
const { dataSource } = await import('@/server/database')
const { default: handler } = await import('@/server/api/admin/users/[id]/sessions.get')

const event = {} as never
const userRepo = { findOne: vi.fn() }
const sessionRepo = { findAndCount: vi.fn() }

describe('admin users sessions list', () => {
    beforeEach(() => {
        vi.clearAllMocks()
        vi.mocked(checkAdmin).mockResolvedValue({ data: { userId: 'admin-1' } } as never)
        vi.mocked(validateParamsSafe).mockResolvedValue({ success: true, data: { id: 'user-1' } } as never)
        userRepo.findOne.mockResolvedValue({ id: 'user-1' })
        sessionRepo.findAndCount.mockResolvedValue([[], 0])
        vi.mocked(dataSource.getRepository).mockImplementation(((entity: unknown) => (
            (entity as { name?: string })?.name === 'User' ? userRepo : sessionRepo
        )) as never)
    })

    it('未登录时返回 401 且不触达数据库', async () => {
        vi.mocked(checkAdmin).mockRejectedValue(Object.assign(new Error('未登录用户'), { statusCode: 401 }))

        await expect(handler(event)).rejects.toMatchObject({ statusCode: 401 })
        expect(userRepo.findOne).not.toHaveBeenCalled()
        expect(sessionRepo.findAndCount).not.toHaveBeenCalled()
    })

    it('非管理员返回 403 且不触达数据库', async () => {
        vi.mocked(checkAdmin).mockRejectedValue(Object.assign(new Error('无权限访问'), { statusCode: 403 }))

        await expect(handler(event)).rejects.toMatchObject({ statusCode: 403 })
        expect(userRepo.findOne).not.toHaveBeenCalled()
        expect(sessionRepo.findAndCount).not.toHaveBeenCalled()
    })

    it('参数非法时返回 400', async () => {
        vi.mocked(validateParamsSafe).mockResolvedValue({ success: false } as never)

        await expect(handler(event)).rejects.toMatchObject({ statusCode: 400 })
        expect(sessionRepo.findAndCount).not.toHaveBeenCalled()
    })

    it('用户不存在时返回 404', async () => {
        userRepo.findOne.mockResolvedValue(null)

        await expect(handler(event)).rejects.toMatchObject({ statusCode: 404 })
        expect(sessionRepo.findAndCount).not.toHaveBeenCalled()
    })

    it('只返回会话展示字段，不下发会话令牌', async () => {
        const createdAt = new Date('2026-12-01T00:00:00Z')
        const expiresAt = new Date('2027-01-01T00:00:00Z')
        sessionRepo.findAndCount.mockResolvedValue([[
            {
                id: 'session-1',
                token: 'secret-token',
                userId: 'user-1',
                ipAddress: '203.0.113.10',
                userAgent: 'UA',
                createdAt,
                expiresAt,
            },
        ], 1])

        const result = await handler(event)

        expect(sessionRepo.findAndCount).toHaveBeenCalledWith(expect.objectContaining({
            where: expect.objectContaining({ userId: 'user-1' }),
            order: { createdAt: 'DESC' },
            take: 50,
            select: ['id', 'userId', 'ipAddress', 'userAgent', 'createdAt', 'expiresAt'],
        }))
        /* 只返回未过期会话：标题为「活跃会话」，过期记录在日志页排查 */
        const where = sessionRepo.findAndCount.mock.calls[0]![0].where as { expiresAt: { type: string } }
        expect(where.expiresAt.type).toBe('moreThan')
        expect(result).toEqual({
            status: true,
            data: {
                sessions: [
                    expect.objectContaining({
                        id: 'session-1',
                        userId: 'user-1',
                        ipAddress: '203.0.113.10',
                        userAgent: 'UA',
                        createdAt,
                        loginTime: createdAt,
                        expiresAt,
                        isActive: true,
                    }),
                ],
                total: 1,
                truncated: false,
                limit: 50,
            },
        })
        expect(JSON.stringify(result)).not.toContain('secret-token')
    })

    it('活跃会话超过上限时返回 total 与 truncated', async () => {
        const createdAt = new Date('2026-12-01T00:00:00Z')
        const expiresAt = new Date('2027-01-01T00:00:00Z')
        const rows = Array.from({ length: 50 }, (_, index) => ({
            id: `session-${index}`,
            userId: 'user-1',
            ipAddress: null,
            userAgent: null,
            createdAt,
            expiresAt,
        }))
        sessionRepo.findAndCount.mockResolvedValue([rows, 51])

        const result = await handler(event)

        expect(result.data.total).toBe(51)
        expect(result.data.truncated).toBe(true)
        expect(result.data.sessions).toHaveLength(50)
    })
})
