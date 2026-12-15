import { expect, test } from '@playwright/test'
import { useAdminSession } from '../helpers/admin-session'
import { applyTheme, expectNoHorizontalOverflow, waitForVisualStable } from '../helpers/visual'

/**
 * ru-RU / pt-BR 长文案溢出守卫（阶段 36 M3.1）。
 *
 * 只做「页面级无横向溢出」断言，不采截图基线：
 * - 11 语启用后，俄语长词与葡语长句在 390 / 1440 下不得撑出视口；
 * - 覆盖登录 / 注册 / SSO 登录与 Admin 用户 / 应用 / SSO 三张表；
 * - ui-ready 语言同时断言 noindex，避免 readiness 回退后静默进入索引。
 */

interface OverflowRoute {
    code: 'ru-RU' | 'pt-BR'
    slug: string
    path: string
    readySelector: string
    auth?: boolean
    dataRow?: string
}

const ROUTES: readonly OverflowRoute[] = [
    { code: 'ru-RU', slug: 'ru-login', path: '/ru-RU/login', readySelector: '.auth-card' },
    { code: 'ru-RU', slug: 'ru-register', path: '/ru-RU/register', readySelector: '#email' },
    { code: 'ru-RU', slug: 'ru-sso-login', path: '/ru-RU/sso-login', readySelector: '.sso-login' },
    { code: 'ru-RU', slug: 'ru-admin-users', path: '/ru-RU/admin/users', readySelector: '.admin-users', auth: true, dataRow: '.admin-users tbody tr' },
    { code: 'ru-RU', slug: 'ru-admin-applications', path: '/ru-RU/admin/oauth/applications', readySelector: '.admin-clients', auth: true, dataRow: '.admin-clients tbody tr' },
    { code: 'ru-RU', slug: 'ru-admin-sso', path: '/ru-RU/admin/sso/providers', readySelector: '.admin-sso', auth: true, dataRow: '.admin-sso tbody tr' },
    { code: 'pt-BR', slug: 'pt-login', path: '/pt-BR/login', readySelector: '.auth-card' },
    { code: 'pt-BR', slug: 'pt-register', path: '/pt-BR/register', readySelector: '#email' },
    { code: 'pt-BR', slug: 'pt-sso-login', path: '/pt-BR/sso-login', readySelector: '.sso-login' },
    { code: 'pt-BR', slug: 'pt-admin-users', path: '/pt-BR/admin/users', readySelector: '.admin-users', auth: true, dataRow: '.admin-users tbody tr' },
    { code: 'pt-BR', slug: 'pt-admin-applications', path: '/pt-BR/admin/oauth/applications', readySelector: '.admin-clients', auth: true, dataRow: '.admin-clients tbody tr' },
    { code: 'pt-BR', slug: 'pt-admin-sso', path: '/pt-BR/admin/sso/providers', readySelector: '.admin-sso', auth: true, dataRow: '.admin-sso tbody tr' },
]

const VIEWPORTS = [
    { name: 'mobile', width: 390, height: 844 },
    { name: 'desktop', width: 1440, height: 900 },
] as const

for (const viewport of VIEWPORTS) {
    test.describe(`长文案溢出 ${viewport.name}`, () => {
        test.use({ colorScheme: 'light', viewport: { width: viewport.width, height: viewport.height } })

        for (const route of ROUTES) {
            test(`${route.slug} 无横向溢出（${viewport.name}）`, async ({ page }) => {
                if (route.auth) {
                    await useAdminSession(page)
                }

                await applyTheme(page, 'light')
                await page.goto(route.path, { waitUntil: 'domcontentloaded' })
                await expect(page.locator(route.readySelector)).toBeVisible()
                if (route.dataRow) {
                    /* 容器可见不等于数据表已渲出：夹具或接口异常时空白页同样「无溢出」 */
                    await expect(page.locator(route.dataRow).first()).toBeVisible()
                }
                await waitForVisualStable(page)

                await expect(page.locator('html')).toHaveAttribute('lang', route.code)
                await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/u)
                await expectNoHorizontalOverflow(page, `${route.path} 在 ${viewport.name} 下出现横向溢出`)
            })
        }
    })
}
