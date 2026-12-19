import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useApplicationManagement } from '@/composables/admin/use-application-management'

// Mock dependencies
const toast = { success: vi.fn(), danger: vi.fn(), warning: vi.fn() }
const confirm = { open: vi.fn() }

vi.mock('@/composables/utils/use-i18n-text', () => import('@/tests/mocks/i18n-text'))

vi.mock('caomei-ui', () => ({
    useToast: () => toast,
    useConfirm: () => confirm,
}))

// Mock $fetch
const fetchMock = vi.hoisted(() => vi.fn())
vi.mock('#build/fetch', () => ({
    $fetch: fetchMock,
}))

describe('useApplicationManagement', () => {
    beforeEach(() => {
        /* reset 而非 clear：清空 mockResolvedValueOnce 队列，避免残留值串到下一个用例 */
        vi.resetAllMocks()
        // Default mock for list
        fetchMock.mockResolvedValue({
            success: true,
            data: [],
            total: 0,
        })
    })

    it('initializes and loads data', async () => {
        const { loading, applications, total } = useApplicationManagement()

        // Wait for the promise to resolve
        await new Promise((resolve) => setTimeout(resolve, 0))

        expect(loading.value).toBe(false)
        expect(applications.value).toEqual([])
        expect(total.value).toBe(0)
        expect(fetchMock).toHaveBeenCalledWith('/api/admin/oauth/applications', expect.any(Object))
    })

    it('空排序不发送孤立的 sortOrder 参数', async () => {
        const { onSort } = useApplicationManagement()
        onSort({ sortField: 'name', sortOrder: 1 })
        await new Promise((resolve) => setTimeout(resolve, 0))
        expect(fetchMock).toHaveBeenLastCalledWith('/api/admin/oauth/applications', expect.objectContaining({
            query: expect.objectContaining({ sortField: 'name', sortOrder: 'asc' }),
        }))

        fetchMock.mockClear()
        onSort({ sortField: undefined, sortOrder: undefined })
        await new Promise((resolve) => setTimeout(resolve, 0))
        const query = fetchMock.mock.calls.at(-1)?.[1]?.query as Record<string, unknown>
        expect(query.sortField).toBeUndefined()
        expect(query.sortOrder).toBeUndefined()
    })

    it('handles search', async () => {
        const { searchQuery, refreshApplications } = useApplicationManagement()

        searchQuery.value = 'test app'
        await refreshApplications()

        expect(fetchMock).toHaveBeenCalledWith('/api/admin/oauth/applications', expect.objectContaining({
            query: expect.objectContaining({
                search: 'test app',
            }),
        }))
    })

    it('toggles application status', async () => {
        const { toggleApplicationStatus } = useApplicationManagement()
        const app = { id: '1', clientId: 'client-1', name: '测试应用', createdAt: '2026-01-01T00:00:00.000Z', disabled: false }

        fetchMock.mockResolvedValueOnce({ success: true }) // For the PUT request
        fetchMock.mockResolvedValueOnce({ success: true, data: [], total: 0 }) // For the refresh

        await toggleApplicationStatus(app)

        expect(fetchMock).toHaveBeenCalledWith('/api/admin/oauth/applications/1', expect.objectContaining({
            method: 'PUT',
            body: {
                disabled: true,
            },
        }))
        expect(toast.success).toHaveBeenCalledWith(expect.objectContaining({
            title: '成功',
        }))
    })

    it('deletes application', async () => {
        const { deleteApplication } = useApplicationManagement()

        fetchMock.mockResolvedValueOnce({ success: true }) // For DELETE
        fetchMock.mockResolvedValueOnce({ success: true, data: [], total: 0 }) // For refresh

        await deleteApplication('1')

        expect(fetchMock).toHaveBeenCalledWith('/api/admin/oauth/applications/1', expect.objectContaining({
            method: 'DELETE',
        }))
        expect(toast.success).toHaveBeenCalledWith(expect.objectContaining({
            title: '删除成功',
        }))
    })

    it('跳过删除且不提示，当用户在确认框取消', async () => {
        const { confirmDelete } = useApplicationManagement()

        confirm.open.mockResolvedValueOnce(false)

        await confirmDelete({ id: '1', clientId: 'client-1', name: '测试应用', createdAt: '2026-01-01T00:00:00.000Z', disabled: false })

        expect(confirm.open).toHaveBeenCalledWith(expect.objectContaining({
            title: '确认删除',
            tone: 'danger',
        }))
        expect(fetchMock).not.toHaveBeenCalledWith('/api/admin/oauth/applications/1', expect.objectContaining({
            method: 'DELETE',
        }))
        expect(toast.success).not.toHaveBeenCalledWith(expect.objectContaining({ title: '删除成功' }))
        expect(toast.danger).not.toHaveBeenCalled()
        /* 只有 composable 初始化时的列表请求，取消后不再发请求 */
        expect(fetchMock).toHaveBeenCalledTimes(1)
    })

    it('确认后删除应用并刷新列表', async () => {
        const { confirmDelete } = useApplicationManagement()

        confirm.open.mockResolvedValueOnce(true)
        fetchMock.mockResolvedValueOnce({ success: true }) // DELETE
        fetchMock.mockResolvedValueOnce({ success: true, data: [], total: 0 }) // 刷新

        await confirmDelete({ id: '1', clientId: 'client-1', name: '测试应用', createdAt: '2026-01-01T00:00:00.000Z', disabled: false })

        expect(fetchMock).toHaveBeenCalledWith('/api/admin/oauth/applications/1', expect.objectContaining({
            method: 'DELETE',
        }))
        expect(toast.success).toHaveBeenCalledWith(expect.objectContaining({ title: '删除成功' }))
        /* 初始化列表 + DELETE + 删除后刷新列表 */
        expect(fetchMock).toHaveBeenCalledTimes(3)
        expect(fetchMock.mock.calls.at(-1)?.[0]).toBe('/api/admin/oauth/applications')
    })

    it('刷新：清空搜索条件并重新加载列表', async () => {
        const { handleRefreshApplications, searchQuery } = useApplicationManagement()
        await new Promise((resolve) => setTimeout(resolve, 0))
        searchQuery.value = '旧关键字'

        handleRefreshApplications()
        await new Promise((resolve) => setTimeout(resolve, 0))

        expect(searchQuery.value).toBe('')
        /* 初始化列表 + 刷新请求 */
        expect(fetchMock).toHaveBeenCalledTimes(2)
        const lastQuery = fetchMock.mock.calls.at(-1)?.[1]?.query ?? {}
        expect(lastQuery).not.toHaveProperty('search')
    })

    describe('对话框流程', () => {
        it('新建：打开创建对话框且清空编辑目标', () => {
            /* 必须用同一个实例：composable 内的 dialog 状态是函数内 ref()，跨实例不共享，
             * 分成两次调用会让断言恒真（新建是否清空都测不到）。 */
            const { openCreateDialog, editApplication, showCreateDialog, editingApplication } = useApplicationManagement()

            editApplication({ id: '1', clientId: 'client-1', name: '旧应用', createdAt: '2026-01-01T00:00:00.000Z', disabled: false })
            expect(editingApplication.value).toMatchObject({ id: '1' })

            openCreateDialog()

            expect(showCreateDialog.value).toBe(true)
            expect(editingApplication.value).toBeNull()
        })

        it('编辑：打开对话框并带上目标应用', () => {
            const { editApplication, showCreateDialog, editingApplication } = useApplicationManagement()
            const app = { id: '2', clientId: 'client-2', name: '待编辑', createdAt: '2026-01-01T00:00:00.000Z', disabled: true }

            editApplication(app)

            expect(showCreateDialog.value).toBe(true)
            expect(editingApplication.value).toEqual(app)
        })

        it('创建成功：切到密钥对话框并刷新列表', async () => {
            const { onApplicationCreated, showSecretDialog, newApplication } = useApplicationManagement()
            const credentials = { client_id: 'client-new', client_secret: 'secret-new', client_name: '新应用' }

            onApplicationCreated(credentials)
            await new Promise((resolve) => setTimeout(resolve, 0))

            expect(showSecretDialog.value).toBe(true)
            expect(newApplication.value).toEqual(credentials)
            /* 初始化列表 + 创建后刷新 */
            expect(fetchMock).toHaveBeenCalledTimes(2)
        })

        it('更新成功：直接刷新列表且不改动编辑目标', async () => {
            const { onApplicationUpdated, showCreateDialog, showSecretDialog } = useApplicationManagement()

            onApplicationUpdated()
            await new Promise((resolve) => setTimeout(resolve, 0))

            expect(showCreateDialog.value).toBe(false)
            expect(showSecretDialog.value).toBe(false)
            expect(fetchMock).toHaveBeenCalledTimes(2)
        })

        it('搜索输入：防抖后写入查询条件并重新加载', async () => {
            vi.useFakeTimers()
            try {
                const { onSearchInput, searchQuery } = useApplicationManagement()

                onSearchInput('草梅')
                expect(searchQuery.value).toBe('')

                await vi.advanceTimersByTimeAsync(300)

                expect(searchQuery.value).toBe('草梅')
                /* 初始化列表 + 防抖后的搜索请求 */
                expect(fetchMock).toHaveBeenCalledTimes(2)
                expect(fetchMock.mock.calls.at(-1)?.[0]).toBe('/api/admin/oauth/applications')
                expect(fetchMock.mock.calls.at(-1)?.[1]).toMatchObject({ query: expect.objectContaining({ search: '草梅' }) })
            } finally {
                vi.useRealTimers()
            }
        })
    })
})
