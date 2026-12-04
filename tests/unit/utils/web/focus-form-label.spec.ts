import { beforeEach, describe, expect, it } from 'vitest'
import { focusFormLabelControl } from '@/utils/web/focus-form-label'

describe('focusFormLabelControl', () => {
    beforeEach(() => {
        document.body.innerHTML = ''
    })

    it('点击 FormItem 标签时聚焦同组输入', () => {
        document.body.innerHTML = `
            <div class="caomei-form-item">
                <span class="caomei-form-item__label">用户名</span>
                <input id="username" />
            </div>
        `
        const label = document.querySelector('.caomei-form-item__label')!
        const input = document.querySelector('#username') as HTMLInputElement

        expect(focusFormLabelControl({ target: label } as unknown as MouseEvent)).toBe(true)
        expect(document.activeElement).toBe(input)
    })

    it('优先按 aria-labelledby 聚焦手机号输入，而不是前面的区号选择器', () => {
        document.body.innerHTML = `
            <div class="caomei-form-item">
                <span class="caomei-form-item__label" id="phone-label">手机号</span>
                <button role="combobox" id="region">CN +86</button>
                <input id="phone" aria-labelledby="phone-label" />
            </div>
        `
        const label = document.querySelector('.caomei-form-item__label')!
        const input = document.querySelector('#phone') as HTMLInputElement

        expect(focusFormLabelControl({ target: label } as unknown as MouseEvent)).toBe(true)
        expect(document.activeElement).toBe(input)
    })

    it('点击非标签区域不抢焦点', () => {
        document.body.innerHTML = `
            <div class="caomei-form-item">
                <span class="caomei-form-item__label">用户名</span>
                <p class="caomei-form-item__hint">提示</p>
                <input id="username" />
            </div>
        `
        const hint = document.querySelector('.caomei-form-item__hint')!

        expect(focusFormLabelControl({ target: hint } as unknown as MouseEvent)).toBe(false)
        expect(document.activeElement).not.toBe(document.querySelector('#username'))
    })
})
