import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { compareWithBaseline, findLiteralPaths, isIgnoredTarget, MIN_FILES_SCANNED, normalizeTemplateLiteral, scan, SCAN_ROOTS } from '../../../scripts/quality/check-locale-paths.mjs'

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

    /* RG-B1 回归：别名与第三方回调字段必须被检出，防止再次漏报 */
    it('识别项目内的跳转别名与第三方回调字段', () => {
        const content = [
            'navigateHandler(\'/profile\')',
            'navigateHandler(\'/admin/users\')',
            'callbackURL: \'/profile\',',
            'errorCallbackURL: \'/sso-login?error=sso_failed\',',
            'redirectTo: \'/login\',',
        ].join('\n')

        const targets = findLiteralPaths(content).map((hit) => hit.target)
        expect(targets).toEqual([
            '/profile',
            '/admin/users',
            '/profile',
            '/sso-login?error=sso_failed',
            '/login',
        ])
    })

    it('非跳转语义的字段不误报（图片、图标、静态资源）', () => {
        const content = [
            'image: \'/logo.png\',',
            'icon: \'/favicon.ico\',',
            'callbackURL: \'https://example.com/cb\',',
        ].join('\n')
        expect(findLiteralPaths(content)).toEqual([])
    })

    /* 阶段 33 M2.1：模板字面量写法不能绕过回调字段门禁 */
    it('识别回调字段的模板字面量静态路径', () => {
        const content = [
            'callbackURL: `${window.location.origin}/profile`,',
            'errorCallbackURL: `${AUTH_BASE_URL}/sso-login?error=sso_failed`,',
            'redirectTo: `/en-US/profile/${id}`,',
        ].join('\n')
        expect(findLiteralPaths(content).map((hit) => [hit.pattern, hit.target])).toEqual([
            ['jump-field-template', '/profile'],
            ['jump-field-template', '/sso-login?error=sso_failed'],
            ['jump-field-template', '/en-US/profile/'],
        ])
    })

    it('模板字面量只有表达式或已包 localePath 时不误报', () => {
        const content = [
            'callbackURL: `${origin}`,',
            'callbackURL: `${localePath(\'/profile\')}`,',
            'callbackURL: `${origin}/api/auth/callback`,',
            'callbackURL: `https://example.com/cb`,',
            'callbackURL: `${condition ? \'/a\' : \'/b\'}`,',
        ].join('\n')
        expect(findLiteralPaths(content)).toEqual([])
    })

    it('表达式里含对象或嵌套括号时不漏掉静态路径', () => {
        const content = [
            'callbackURL: `${resolveOrigin({ base: \'/x\' })}/profile`,',
            'callbackURL: `${pick(data, { key: \'origin\' })}/profile?tab=security`,',
        ].join('\n')
        expect(findLiteralPaths(content).map((hit) => [hit.pattern, hit.target])).toEqual([
            ['jump-field-template', '/profile'],
            ['jump-field-template', '/profile?tab=security'],
        ])
    })

    it('字面与模板写法按规则各自归属，不互相吞并', () => {
        const content = [
            'callbackURL: \'/profile\',',
            'callbackURL: `${origin}/profile`,',
        ].join('\n')
        expect(findLiteralPaths(content).map((hit) => [hit.pattern, hit.target])).toEqual([
            ['jump-field', '/profile'],
            ['jump-field-template', '/profile'],
        ])
    })

    it('模板静态片段按括号深度剥离表达式', () => {
        expect(normalizeTemplateLiteral('${origin}/profile?tab=1')).toBe('/profile?tab=1')
        expect(normalizeTemplateLiteral('${fn({ a: 1 })}/profile')).toBe('/profile')
        expect(normalizeTemplateLiteral('${condition ? \'/a\' : \'/b\'}')).toBe('')
    })

    it('已包在 localePath 的调用不重复计数', () => {
        const content = '<NuxtLink :to="localePath(\'/login\')">x</NuxtLink>'
        expect(findLiteralPaths(content)).toEqual([])
    })

    /* 阶段 21 M2：延迟跳转封装器不能绕过站内路径门禁 */
    it('识别延迟跳转封装器的字面路径', () => {
        const content = [
            'navigateToWithDelay(\'/profile\', 600)',
            'navigateToWithDelay(`/security`, 200)',
        ].join('\n')
        expect(findLiteralPaths(content).map((hit) => [hit.pattern, hit.target])).toEqual([
            ['wrapper-literal', '/profile'],
            ['wrapper-literal', '/security'],
        ])
    })

    it('封装器接收变量或 localePath 包装时不误报', () => {
        const content = [
            'navigateToWithDelay(redirect, 600)',
            'navigateToWithDelay(localePath(redirect), 600)',
            'navigateAfterLoginWithDelay(localePath, 600)',
        ].join('\n')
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

    it('扫描根包含根级 error.vue，并设有文件数下限', () => {
        expect(SCAN_ROOTS).toContain('error.vue')
        expect(MIN_FILES_SCANNED).toBeGreaterThan(0)
    })

    it('基线只拦新增文件与数量增加', () => {
        const baseline = { files: { 'pages/a.vue': 2 } }
        expect(compareWithBaseline({ 'pages/a.vue': 2 }, baseline)).toEqual([])
        expect(compareWithBaseline({ 'pages/a.vue': 1 }, baseline)).toEqual([])
        expect(compareWithBaseline({ 'pages/a.vue': 3 }, baseline)).toEqual([{ file: 'pages/a.vue', expected: 2, actual: 3 }])
        expect(compareWithBaseline({ 'pages/new.vue': 1 }, baseline)).toEqual([{ file: 'pages/new.vue', expected: 0, actual: 1 }])
    })
})
