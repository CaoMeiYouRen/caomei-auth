import { describe, it, expect, vi, beforeEach } from 'vitest'
import { nextTick } from 'vue'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { useLogsManagement } from '@/composables/admin/use-logs-management'

// Mock dependencies
const toast = { success: vi.fn(), danger: vi.fn(), warning: vi.fn() }

vi.mock('caomei-ui', () => ({
    useToast: () => toast,
}))

vi.mock('@/composables/utils/use-i18n-text', () => import('@/tests/mocks/i18n-text'))

/* 日志页从路由 query 读取 userId 过滤（阶段 28 M2.2） */
const { routeQuery } = vi.hoisted(() => ({ routeQuery: { current: {} as Record<string, unknown> } }))
mockNuxtImport('useRoute', () => () => ({ query: routeQuery.current }))

// Mock $fetch
const fetchMock = vi.hoisted(() => vi.fn())
vi.mock('#build/fetch', () => ({
    $fetch: fetchMock,
}))

const emptySessionsResponse = {
    success: true,
    data: {
        sessions: [],
        pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
    },
}

describe('useLogsManagement', () => {
    beforeEach(() => {
        vi.clearAllMocks()
        routeQuery.current = {}
        fetchMock.mockResolvedValue(emptySessionsResponse)
    })

    it('带 userId query 时会话列表按用户过滤（阶段 28 M2.2）', async () => {
        routeQuery.current = { userId: 'user-9' }

        useLogsManagement()
        await new Promise((resolve) => setTimeout(resolve, 0))

        expect(fetchMock).toHaveBeenCalledWith('/api/admin/logs/sessions', expect.objectContaining({
            query: expect.objectContaining({ userId: 'user-9' }),
        }))
    })

    it('无 userId query 时不携带 userId，既有筛选行为不变（阶段 28 M2.2）', async () => {
        useLogsManagement()
        await new Promise((resolve) => setTimeout(resolve, 0))

        const call = fetchMock.mock.calls.find((item) => item[0] === '/api/admin/logs/sessions')
        expect(call).toBeDefined()
        expect(call![1]?.query).not.toHaveProperty('userId')
    })

    it('initializes and loads data', async () => {
        const { loading, sessions, total } = useLogsManagement()

        await new Promise((resolve) => setTimeout(resolve, 0))

        expect(loading.value).toBe(false)
        expect(sessions.value).toEqual([])
        expect(total.value).toBe(0)
        expect(fetchMock).toHaveBeenCalledWith('/api/admin/logs/sessions', expect.any(Object))
    })

    it('handles search', async () => {
        const { searchQuery, refreshSessions } = useLogsManagement()

        searchQuery.value = 'test log'
        await refreshSessions()

        expect(fetchMock).toHaveBeenCalledWith('/api/admin/logs/sessions', expect.objectContaining({
            query: expect.objectContaining({
                search: 'test log',
            }),
        }))
    })

    it('按状态筛选并清空后不再携带 status', async () => {
        const { selectedStatus } = useLogsManagement()

        selectedStatus.value = 'expired'
        await nextTick()
        await new Promise((resolve) => setTimeout(resolve, 0))

        expect(fetchMock).toHaveBeenCalledWith('/api/admin/logs/sessions', expect.objectContaining({
            query: expect.objectContaining({ status: 'expired' }),
        }))

        selectedStatus.value = undefined
        await nextTick()
        await new Promise((resolve) => setTimeout(resolve, 0))

        const query = fetchMock.mock.calls.at(-1)?.[1]?.query ?? {}
        expect(query).not.toHaveProperty('status')
    })

    it('日期区间两端齐全时下发 startDate / endDate，清空后不再携带', async () => {
        const { dateRange } = useLogsManagement()
        const start = new Date('2026-06-01T00:00:00.000Z')
        const end = new Date('2026-06-15T00:00:00.000Z')
        const expectedEnd = new Date(end)
        expectedEnd.setHours(23, 59, 59, 999)

        dateRange.value = [start, end]
        await nextTick()
        await new Promise((resolve) => setTimeout(resolve, 0))

        expect(fetchMock).toHaveBeenCalledWith('/api/admin/logs/sessions', expect.objectContaining({
            query: expect.objectContaining({
                startDate: start.toISOString(),
                endDate: expectedEnd.toISOString(),
            }),
        }))

        dateRange.value = null
        await nextTick()
        await new Promise((resolve) => setTimeout(resolve, 0))

        const query = fetchMock.mock.calls.at(-1)?.[1]?.query ?? {}
        expect(query).not.toHaveProperty('startDate')
        expect(query).not.toHaveProperty('endDate')
    })

    it('按会话 ID 调用撤销接口', async () => {
        const { revokeSession } = useLogsManagement()
        const session = { id: 'session-123' }

        fetchMock.mockResolvedValue(emptySessionsResponse) // 撤销与重新加载

        await revokeSession(session as any)

        expect(fetchMock).toHaveBeenCalledWith('/api/admin/sessions/session-123/revoke', {
            method: 'POST',
        })
        expect(toast.success).toHaveBeenCalledWith(expect.objectContaining({
            title: '撤销成功',
        }))
    })

    it('撤销请求失败时不得误报撤销成功', async () => {
        const { revokeSession } = useLogsManagement()

        fetchMock.mockRejectedValue(new Error('无权限撤销'))

        await revokeSession({ id: 'session-123' } as any)

        expect(toast.danger).toHaveBeenCalledWith(expect.objectContaining({
            title: '撤销失败',
            description: '无权限撤销',
        }))
        expect(toast.success).not.toHaveBeenCalled()
    })

    it('撤销失败时清空 loading 并保留 danger 语气', async () => {
        const { revokeSession, revokingSessionId } = useLogsManagement()

        fetchMock.mockRejectedValue(new Error('会话不存在'))

        await revokeSession({ id: 'session-123' } as any)

        expect(toast.danger).toHaveBeenCalledWith(expect.objectContaining({
            title: '撤销失败',
            description: '会话不存在',
        }))
        expect(revokingSessionId.value).toBe('')
    })
})
