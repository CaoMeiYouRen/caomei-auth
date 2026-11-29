import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { compareWithBaseline, findLiteralPaths, isIgnoredTarget, scan } from '../../../scripts/quality/check-locale-paths.mjs'

/**
 * 阶段 20 M1.2：站内字面路径扫描与基线比较。
 *
 * 关键不变量：六类写法能被识别、排除项不误报、基线只拦「新增 / 增加」。
 */
describe('scripts/quality/check-locale-paths', () => {
    it('识别六类字面路径写法', () => {
        const content = [
            '<NuxtLink to="/login">a</NuxtLink>',
            '<NuxtLink :to="\'/register\'">b</NuxtLink>',
            'navigateTo(\'/profile\')',
            'navigateTo({ path: \'/security\', query: { tab: 1 } })',
            'window.location.href = \'/admin/users\'',
            'router.push(\'/oauth/clients\')',
        ].join('\n')

        const targets = findLiteralPaths(content).map((hit) => hit.target)
        expect(targets).toEqual(['/login', '/register', '/profile', '/security', '/admin/users', '/oauth/clients'])
    })

    it('排除接口、静态资源、外部地址与锚点', () => {
        expect(isIgnoredTarget('/api/auth/sign-in')).toBe(true)
        expect(isIgnoredTarget('/_nuxt/entry.js')).toBe(true)
        expect(isIgnoredTarget('//cdn.example.com/x')).toBe(true)
        expect(isIgnoredTarget('/login')).toBe(false)
        expect(findLiteralPaths('navigateTo(\'/api/security/change-email\')')).toEqual([])
    })

    it('已包在 localePath 的调用不重复计数', () => {
        const content = '<NuxtLink :to="localePath(\'/login\')">x</NuxtLink>'
        expect(findLiteralPaths(content)).toEqual([])
    })

    it('扫描目录并按文件聚合', () => {
        const root = mkdtempSync(join(tmpdir(), 'locale-paths-'))
        mkdirSync(join(root, 'pages'), { recursive: true })
        writeFileSync(join(root, 'pages', 'a.vue'), '<NuxtLink to="/login">a</NuxtLink>', 'utf8')
        writeFileSync(join(root, 'pages', 'b.vue'), '<NuxtLink :to="localePath(\'/x\')">b</NuxtLink>', 'utf8')

        const { counts } = scan(root, ['pages'])
        expect(counts).toEqual({ 'pages/a.vue': 1 })
    })

    it('基线只拦新增文件与数量增加', () => {
        const baseline = { files: { 'pages/a.vue': 2 } }
        expect(compareWithBaseline({ 'pages/a.vue': 2 }, baseline)).toEqual([])
        expect(compareWithBaseline({ 'pages/a.vue': 1 }, baseline)).toEqual([])
        expect(compareWithBaseline({ 'pages/a.vue': 3 }, baseline)).toEqual([{ file: 'pages/a.vue', expected: 2, actual: 3 }])
        expect(compareWithBaseline({ 'pages/new.vue': 1 }, baseline)).toEqual([{ file: 'pages/new.vue', expected: 0, actual: 1 }])
    })
})
