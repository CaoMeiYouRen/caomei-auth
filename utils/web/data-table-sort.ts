/**
 * 受控服务端排序下的列 accessor（阶段 27 M4.1 / D131）。
 *
 * `CaomeiDataTable` 只把 `lazy` 传给 TanStack 的 `manualPagination`，没有 `manualSorting`
 * 透传；页面传入受控 `sortField` / `sortOrder` 后，TanStack 仍会对**当前页**按列的 accessor
 * 再排序一次。若 accessor 返回真实字段，服务端刚返回的顺序会被客户端重排。
 *
 * 服务端排序页面统一给可排序列使用该常量 accessor，让客户端排序稳定为 no-op；
 * 展示内容仍由 `#cell-*` 插槽或列的 `cell` 负责，排序只以服务端结果为准。
 */
export function controlledSortAccessor(): number {
    return 0
}
