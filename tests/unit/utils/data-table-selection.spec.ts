import { describe, expect, it } from 'vitest'
import { mergePageSelection, toPageState, toSortState } from '@/utils/web/data-table-selection'

interface Row {
    id: string
    name: string
}

const row = (id: string, name = id): Row => ({ id, name })

describe('mergePageSelection', () => {
    it('首次选择只保留当前页选择', () => {
        const pageRows = [row('a'), row('b'), row('c')]
        expect(mergePageSelection([], pageRows, [pageRows[1]!])).toEqual([pageRows[1]])
    })

    it('翻页后保留其它页历史选择并合并当前页选择', () => {
        const firstPage = [row('a'), row('b')]
        const secondPage = [row('c'), row('d')]
        const selected = [firstPage[0]!]

        const merged = mergePageSelection(selected, secondPage, [secondPage[0]!])

        expect(merged.map((item) => item.id)).toEqual(['a', 'c'])
    })

    it('当前页取消勾选只移除本页行，其它页选择保持不变', () => {
        const secondPage = [row('c'), row('d')]
        const selected = [row('a'), secondPage[0]!]

        const merged = mergePageSelection(selected, secondPage, [])

        expect(merged.map((item) => item.id)).toEqual(['a'])
    })

    it('同页重新选择按对象身份替换：新行对象不会与旧引用重复', () => {
        const pageRows = [row('a', '新引用'), row('b')]
        const staleSelection = [row('a', '旧引用')]

        const merged = mergePageSelection(staleSelection, pageRows, [pageRows[0]!])

        expect(merged).toHaveLength(1)
        expect(merged[0]).toBe(pageRows[0])
    })

    it('兼容单选（对象）与 null', () => {
        const pageRows = [row('a'), row('b')]
        expect(mergePageSelection([], pageRows, pageRows[0]!)).toEqual([pageRows[0]])
        expect(mergePageSelection([row('z')], pageRows, null)).toEqual([row('z')])
    })
})

describe('toPageState', () => {
    it('把 0 基 first 换算为 0 基页码', () => {
        expect(toPageState({ first: 20, rows: 10 })).toEqual({ page: 2, rows: 10 })
    })

    it('首屏分页保持 0 基', () => {
        expect(toPageState({ first: 0, rows: 25 })).toEqual({ page: 0, rows: 25 })
    })
})

describe('toSortState', () => {
    it('asc / desc 分别映射为 1 / -1', () => {
        expect(toSortState({ sortField: 'createdAt', sortOrder: 'asc' })).toEqual({ sortField: 'createdAt', sortOrder: 1 })
        expect(toSortState({ sortField: 'createdAt', sortOrder: 'desc' })).toEqual({ sortField: 'createdAt', sortOrder: -1 })
    })

    it('缺失排序字段或方向为空串时返回 null（调用方忽略事件）', () => {
        expect(toSortState({ sortField: '', sortOrder: 'asc' })).toBeNull()
        expect(toSortState({ sortField: 'createdAt', sortOrder: '' })).toBeNull()
    })
})
