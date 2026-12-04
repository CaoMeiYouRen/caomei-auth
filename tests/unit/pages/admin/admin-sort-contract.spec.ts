import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * 阶段 27 M4.2：三个 Admin 列表页的受控排序静态契约。
 *
 * 页面级排序行为已有 `toSortState` / 用户页 / OAuth 应用页交互测试覆盖；
 * 这里用源码守卫锁住三页共同的接线，避免新增页面或改列时漏掉中性 accessor。
 */
const PAGES = [
    'pages/admin/users.vue',
    'pages/admin/oauth/applications.vue',
    'pages/admin/sso/providers.vue',
] as const

function readPage(file: string): string {
    return fs.readFileSync(path.join(process.cwd(), file), 'utf8')
}

interface ParsedColumn {
    key: string
    sortable: boolean
    hasCell: boolean
}

/** 解析 `const columns` 数组：按 `key:` 切段，段内识别 `sortable` 与 `cell`（阶段 28 M3.1） */
function parseColumns(source: string): ParsedColumn[] {
    const start = source.indexOf('const columns')
    if (start === -1) {
        return []
    }
    const tail = source.slice(start)
    const endIndex = tail.search(/\n\]/u)
    const body = endIndex === -1 ? tail : tail.slice(0, endIndex)
    const matches = Array.from(body.matchAll(/\bkey:\s*'([^']+)'/gu))

    return matches.map((match, index) => {
        const from = match.index ?? 0
        const next = matches[index + 1]?.index ?? body.length
        const segment = body.slice(from, next)
        return {
            key: match[1] ?? '',
            sortable: /\bsortable:\s*true\b/u.test(segment),
            hasCell: /\bcell:\s*/u.test(segment),
        }
    })
}

/** sortable 列既没有 `cell` 也没有同名 `#cell-*` 插槽时，受控 accessor 下会静默渲染 `0` */
function findUnguardedSortableColumns(source: string): string[] {
    return parseColumns(source)
        .filter((column) => column.sortable)
        .filter((column) => !column.hasCell && !new RegExp(`#cell-${column.key}(?![\\w-])`, 'u').test(source))
        .map((column) => column.key)
}

describe('Admin 列表页受控排序静态契约', () => {
    it.each(PAGES)('%s 排序受控并提供中性 accessor', (file) => {
        const source = readPage(file)

        expect(source).toMatch(/:sort-field="sortField"/u)
        expect(source).toMatch(/:sort-order="sortOrder"/u)
        expect(source).toMatch(/@sort="onTableSort"/u)
        expect(source).toMatch(/import \{ controlledSortAccessor \} from '@\/utils\/web\/data-table-sort'/u)

        const sortableCount = source.match(/sortable: true/gu)?.length ?? 0
        /* 每个 sortable 列都必须配一个常量 accessor（导入语句额外出现一次） */
        const accessorCount = source.match(/controlledSortAccessor/gu)?.length ?? 0
        expect(sortableCount).toBeGreaterThan(0)
        expect(accessorCount).toBe(sortableCount + 1)
    })

    it.each(PAGES)('%s 空排序事件由 toSortState 忽略', (file) => {
        const source = readPage(file)
        expect(source).toMatch(/import \{[^}]*\btoSortState\b[^}]*\} from '@\/utils\/web\/data-table-selection'/u)
        expect(source).toMatch(/const sort = toSortState\(event\)\s*\n\s*if \(sort\)/u)
    })

    it.each(PAGES)('%s 每个 sortable 列都有 cell 或同名 #cell-* 插槽', (file) => {
        const source = readPage(file)

        expect(parseColumns(source).filter((column) => column.sortable).length).toBeGreaterThan(0)
        expect(findUnguardedSortableColumns(source)).toEqual([])
    })

    it('移除 cell 与同名插槽后契约会失败', () => {
        const source = `const columns = [
    { key: 'name', sortable: true, accessor: controlledSortAccessor },
    { key: 'createdAt', sortable: true, accessor: controlledSortAccessor, cell: ({ row }) => row.createdAt },
]`

        expect(findUnguardedSortableColumns(source)).toEqual(['name'])
    })
})
