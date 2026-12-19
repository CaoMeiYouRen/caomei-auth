import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useDataTable } from '@/composables/core/use-data-table'

describe('useDataTable', () => {
    const mockFetcher = vi.fn()

    beforeEach(() => {
        mockFetcher.mockReset()
        mockFetcher.mockResolvedValue({ data: [], total: 0 })
    })

    it('initializes with default values', () => {
        const { page, pageSize, sortField, sortOrder, loading, data, total } = useDataTable({
            fetcher: mockFetcher,
            immediate: false,
        })

        expect(page.value).toBe(0)
        expect(pageSize.value).toBe(10)
        expect(sortField.value).toBeUndefined()
        expect(sortOrder.value).toBe('desc')
        expect(loading.value).toBe(false)
        expect(data.value).toEqual([])
        expect(total.value).toBe(0)
    })

    it('calls fetcher immediately if immediate is true', async () => {
        useDataTable({
            fetcher: mockFetcher,
            immediate: true,
        })

        expect(mockFetcher).toHaveBeenCalledTimes(1)
    })

    it('loads data correctly', async () => {
        const mockData = [{ id: 1, name: 'Test' }]
        mockFetcher.mockResolvedValue({ data: mockData, total: 1 })

        const { load, data, total } = useDataTable({
            fetcher: mockFetcher,
            immediate: false,
        })

        await load()

        expect(data.value).toEqual(mockData)
        expect(total.value).toBe(1)
        expect(mockFetcher).toHaveBeenCalledWith(expect.objectContaining({
            page: 0,
            limit: 10,
        }))
    })

    it('handles pagination', async () => {
        const { onPage, page, pageSize } = useDataTable({
            fetcher: mockFetcher,
            immediate: false,
        })

        onPage({ page: 1, rows: 20 })

        expect(page.value).toBe(1)
        expect(pageSize.value).toBe(20)
        expect(mockFetcher).toHaveBeenCalledWith(expect.objectContaining({
            page: 1,
            limit: 20,
        }))
    })

    it('ignores the stale page event re-emitted with the previous page size', () => {
        const { onPage, onRowsChange, page, pageSize } = useDataTable({
            fetcher: mockFetcher,
            immediate: false,
        })

        /* 第 2 页把每页条数从 20 改成 10：组件先抛 update:rows，再抛携带新条数的 page，
         * 分页器随后补发的事件仍带旧条数（20），必须丢弃 */
        onRowsChange(10)
        onPage({ page: 2, rows: 10 })
        onPage({ page: 2, rows: 20 })

        expect(page.value).toBe(2)
        expect(pageSize.value).toBe(10)
        expect(mockFetcher).toHaveBeenCalledTimes(1)
        expect(mockFetcher).toHaveBeenCalledWith(expect.objectContaining({
            page: 2,
            limit: 10,
        }))

        /* 后续正常翻页仍使用新条数 */
        onPage({ page: 3, rows: 10 })

        expect(page.value).toBe(3)
        expect(mockFetcher).toHaveBeenLastCalledWith(expect.objectContaining({
            page: 3,
            limit: 10,
        }))
    })

    it('handles sorting and clears controlled sort on empty sort', async () => {
        const { onSort, sortField, sortOrder } = useDataTable({
            fetcher: mockFetcher,
            immediate: false,
            defaultSortOrder: 'desc',
        })

        onSort({ sortField: 'name', sortOrder: 1 })

        expect(sortField.value).toBe('name')
        expect(sortOrder.value).toBe('asc')
        expect(mockFetcher).toHaveBeenCalledWith(expect.objectContaining({
            sortField: 'name',
            sortOrder: 'asc',
        }))

        onSort({ sortField: undefined, sortOrder: undefined })

        expect(sortField.value).toBeUndefined()
        expect(sortOrder.value).toBe('desc')
        expect(mockFetcher).toHaveBeenLastCalledWith(expect.objectContaining({
            sortField: undefined,
            sortOrder: 'desc',
        }))
    })

    it('handles filtering', async () => {
        const { onFilter, page } = useDataTable({
            fetcher: mockFetcher,
            immediate: false,
        })

        // Simulate page change
        page.value = 2

        onFilter()

        expect(page.value).toBe(0) // Should reset to first page
        expect(mockFetcher).toHaveBeenCalled()
    })

    it('handles search', async () => {
        const { onSearch, page } = useDataTable({
            fetcher: mockFetcher,
            immediate: false,
        })

        page.value = 2
        onSearch()

        expect(page.value).toBe(0)
        expect(mockFetcher).toHaveBeenCalled()
    })

    it('handles errors', async () => {
        const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => { /* noop */ })
        mockFetcher.mockRejectedValue(new Error('Fetch failed'))

        const { load, loading } = useDataTable({
            fetcher: mockFetcher,
            immediate: false,
        })

        await expect(load()).rejects.toThrow('Fetch failed')
        expect(loading.value).toBe(false)

        consoleSpy.mockRestore()
    })
})
