import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * 阶段 27 M4.2 / 阶段 41 M1.3：三个 Admin 列表页的受控排序静态契约。
 *
 * 服务端排序页显式开启 `manual-sorting`，不再依赖 `controlledSortAccessor` 中性化；
 * 受控 `sortField` / `sortOrder` 由父级重取，空排序同步清空并重查。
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

/** sortable 列既没有 `cell` 也没有同名 `#cell-*` 插槽时，默认单元格会直接渲染原始字段（如 `createdAt`） */
function findUnguardedSortableColumns(source: string): string[] {
    return parseColumns(source)
        .filter((column) => column.sortable)
        .filter((column) => !column.hasCell && !new RegExp(`#cell-${column.key}(?![\\w-])`, 'u').test(source))
        .map((column) => column.key)
}

describe('Admin 列表页受控排序静态契约', () => {
    it.each(PAGES)('%s 排序受控并开启 manual-sorting，不再使用中性 accessor', (file) => {
        const source = readPage(file)

        expect(source).toMatch(/:sort-field="sortField"/u)
        expect(source).toMatch(/:sort-order="sortOrder"/u)
        expect(source).toMatch(/@sort="onTableSort"/u)
        expect(source).toMatch(/\bmanual-sorting\b/u)
        expect(source).not.toContain('controlledSortAccessor')
        expect(source).not.toContain('@/utils/web/data-table-sort')
    })

    it.each(PAGES)('%s 空排序事件同步清空受控排序', (file) => {
        const source = readPage(file)
        expect(source).toMatch(/import \{[^}]*\btoSortState\b[^}]*\} from '@\/utils\/web\/data-table-selection'/u)
        expect(source).toMatch(/const sort = toSortState\(event\)\s*\n\s*onSort\(sort \?\? \{ sortField: undefined, sortOrder: undefined \}\)/u)
    })

    it.each(PAGES)('%s 每个 sortable 列都有 cell 或同名 #cell-* 插槽', (file) => {
        const source = readPage(file)

        expect(parseColumns(source).filter((column) => column.sortable).length).toBeGreaterThan(0)
        expect(findUnguardedSortableColumns(source)).toEqual([])
    })

    it('移除 cell 与同名插槽后契约会失败', () => {
        const source = `const columns = [
    { key: 'name', sortable: true },
    { key: 'createdAt', sortable: true, cell: ({ row }) => row.createdAt },
]`

        expect(findUnguardedSortableColumns(source)).toEqual(['name'])
    })
})
