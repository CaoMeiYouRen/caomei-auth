import { expect, test, type Page } from '@playwright/test'
import { useAdminSession } from '../helpers/admin-session'
import { waitForVisualStable } from '../helpers/visual'

/**
 * 弹窗层级回归（caomei-ui 1.7.0 实例级 zIndex）。
 *
 * 为什么需要独立用例：组件库默认遮罩 1000 / 内容 1001，不按打开顺序分配层级；
 * 同层时由 Portal 挂载顺序决定，而从「用户详情」再开的会话 / 禁用弹窗在模板中声明得更早，
 * 会被详情弹窗压住。这里用命中测试锁住「后开弹窗必须在最上层」，避免只靠截图漏掉层级问题。
 */

async function openUsers(page: Page): Promise<void> {
    await useAdminSession(page)
    await page.goto('/admin/users', { waitUntil: 'domcontentloaded' })
    await expect(page.locator('.admin-users')).toBeVisible()
    await waitForVisualStable(page)
    /* 视觉套件里其它用例会创建用户，固定夹具用户可能被挤到第 2 页；先用搜索收敛目标行 */
    await page.getByRole('textbox', { name: '搜索用户' }).fill('wang.qiang@example.com')
    await expect(page.locator('tbody tr').filter({ hasText: 'wang.qiang@example.com' })).toBeVisible()
}

async function openDetail(page: Page): Promise<void> {
    const row = page.locator('tbody tr').filter({ hasText: 'wang.qiang@example.com' })
    const button = row.getByRole('button', { name: '编辑详情' })
    await button.focus()
    await button.press('Enter')
    await expect(page.getByRole('dialog').filter({ hasText: '用户详情' })).toBeVisible()
}

/** 统一用键盘激活，规避视觉层鼠标路径的已知假阳性（见 helpers/dialog.ts）。 */
async function pressIn(locator: ReturnType<Page['locator']>): Promise<void> {
    await locator.focus()
    await locator.press('Enter')
}

/** 断言目标元素中心点命中的就是它自己所在的最上层弹窗。 */
async function expectTopmost(page: Page, locator: ReturnType<Page['locator']>, className: string): Promise<void> {
    const box = await locator.boundingBox()
    expect(box, '目标弹窗没有可测量区域').not.toBeNull()
    const hit = await page.evaluate(({ x, y, selector }) => Boolean(document.elementFromPoint(x, y)?.closest(selector)), {
        x: box!.x + box!.width / 2,
        y: box!.y + box!.height / 2,
        selector: className,
    })
    expect(hit, `${className} 未处于最上层`).toBe(true)
}

test.describe('弹窗层级', () => {
    test.use({ viewport: { width: 1280, height: 800 } })

    test('用户详情 → 会话弹窗：后开的会话弹窗在最上层', async ({ page }) => {
        await openUsers(page)
        await openDetail(page)

        const dialogs = page.locator('.caomei-dialog__content')
        const detail = dialogs.filter({ hasText: '用户详情' })
        expect(Number(await detail.evaluate((el) => getComputedStyle(el).zIndex))).toBe(1001)

        await pressIn(detail.getByRole('button', { name: '查看会话' }))
        const sessions = dialogs.filter({ hasText: '用户会话' })
        await expect(sessions).toBeVisible()
        expect(Number(await sessions.evaluate((el) => getComputedStyle(el).zIndex))).toBe(1003)
        await expectTopmost(page, sessions, '.caomei-dialog__content')

        await pressIn(sessions.getByRole('button', { name: '关闭' }))
        await expect(sessions).toHaveCount(0)
        await expect(detail).toBeVisible()
    })

    test('用户详情 → 禁用弹窗：后开的禁用弹窗在最上层', async ({ page }) => {
        await openUsers(page)
        await openDetail(page)

        const dialogs = page.locator('.caomei-dialog__content')
        const detail = dialogs.filter({ hasText: '用户详情' })
        await pressIn(detail.getByRole('button', { name: '禁用用户' }))

        const ban = dialogs.filter({ hasText: '确定要禁用用户' })
        await expect(ban).toBeVisible()
        expect(Number(await ban.evaluate((el) => getComputedStyle(el).zIndex))).toBe(1003)
        await expectTopmost(page, ban, '.caomei-dialog__content')
    })

    test('会话弹窗 → 撤销确认框：确认框在会话弹窗之上', async ({ page }) => {
        await openUsers(page)
        const row = page.locator('tbody tr').filter({ hasText: 'wang.qiang@example.com' })
        const sessionsButton = row.getByRole('button', { name: '会话管理' })
        await sessionsButton.focus()
        await sessionsButton.press('Enter')

        const sessions = page.locator('.caomei-dialog__content').filter({ hasText: '用户会话' })
        await expect(sessions).toBeVisible()
        await pressIn(sessions.getByRole('button', { name: '撤销所有会话' }))

        const confirm = page.locator('.caomei-confirm-dialog__content')
        await expect(confirm).toBeVisible()
        expect(Number(await confirm.evaluate((el) => getComputedStyle(el).zIndex))).toBe(1005)
        await expectTopmost(page, confirm, '.caomei-confirm-dialog__content')

        await pressIn(confirm.getByRole('button', { name: '取消' }))
        await expect(confirm).toHaveCount(0)
        await expect(sessions).toBeVisible()
    })
})
