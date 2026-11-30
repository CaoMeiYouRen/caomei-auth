/**
 * Admin 数据表事件的纯函数换算（阶段 22 M3.1）。
 *
 * 背景：`CaomeiDataTable` 的受控选择**按对象身份**匹配，翻页后行对象是新引用；
 * 页面必须按 id 与其它页的历史选择合并，否则跨页多选会在翻页瞬间丢选中。
 * 两个 Admin 页面（users / applications）此前把这段换算内联在 `<script setup>` 里，
 * 只能靠挂载整页才能测到；抽成纯函数后可直接覆盖「跨页合并 / 取消选择 / 事件换算」。
 */

/** 数据表分页事件：`first` 为 0 基偏移，与页面状态（0 基页码）一致 */
export interface DataTablePageLike {
    first: number
    rows: number
}

/** 数据表排序事件：`sortOrder` 为 `'asc'` / `'desc'`，未排序时为空字符串 */
export interface DataTableSortLike {
    sortField?: string
    sortOrder?: 'asc' | 'desc' | ''
}

/** 选中行只要求有主键 */
export interface SelectableRow {
    id: string
}

/** 把组件的选择载荷（单选对象 / 多选数组 / 空）归一为数组 */
function asSelectionArray<T>(selection: T | T[] | null | undefined): T[] {
    if (Array.isArray(selection)) {
        return selection
    }
    return selection ? [selection] : []
}

/**
 * 合并「当前页选择」与「其它页历史选择」。
 *
 * @param selected 已累计的选择（可能含其它页的行）
 * @param pageRows 当前页全部行
 * @param pageSelection 组件回传的当前页选择
 * @returns 其它页历史选择 + 当前页选择（去重由 id 保证）
 */
export function mergePageSelection<T extends SelectableRow>(
    selected: readonly T[],
    pageRows: readonly T[],
    pageSelection: T | T[] | null | undefined,
): T[] {
    const pageIds = new Set(pageRows.map((row) => row.id))
    const currentPageSelection = asSelectionArray(pageSelection)
    const otherPagesSelection = selected.filter((row) => !pageIds.has(row.id))
    return [...otherPagesSelection, ...currentPageSelection]
}

/** 分页事件换算为页面状态（0 基页码 + 每页条数） */
export function toPageState(event: DataTablePageLike): { page: number, rows: number } {
    return { page: event.first / event.rows, rows: event.rows }
}

/** 排序事件换算为页面状态（`asc` / `desc` → `1` / `-1`）；未排序时返回 `null`，由调用方忽略 */
export function toSortState(event: DataTableSortLike): { sortField: string, sortOrder: 1 | -1 } | null {
    if (!event.sortField || !event.sortOrder) {
        return null
    }
    return { sortField: event.sortField, sortOrder: event.sortOrder === 'asc' ? 1 : -1 }
}
