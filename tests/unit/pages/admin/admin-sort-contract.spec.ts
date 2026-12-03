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

    it.each(PAGES)('%s 空排序事件被忽略', (file) => {
        const source = readPage(file)

        if (source.includes('toSortState')) {
            expect(source).toMatch(/const sort = toSortState\(event\)\s*\n\s*if \(sort\)/u)
            return
        }
        /* SSO 页直接判断字段与方向 */
        expect(source).toMatch(/if \(!event\.sortField \|\| !event\.sortOrder\) \{\s*\n\s*return\s*\n\s*\}/u)
    })
})
