import { beforeEach, describe, expect, it, vi } from 'vitest'
import { focusFirstInvalidField } from '@/utils/web/focus-first-invalid'

function createInput(attributes: Record<string, string> = {}) {
    const input = document.createElement('input')
    for (const [key, value] of Object.entries(attributes)) {
        input.setAttribute(key, value)
    }
    /* jsdom 不实现布局，getClientRects 恒为空；这里显式模拟可见 */
    vi.spyOn(input, 'getClientRects').mockReturnValue([{} as DOMRect] as unknown as DOMRectList)
    document.body.append(input)
    return input
}

describe('focusFirstInvalidField', () => {
    beforeEach(() => {
        document.body.innerHTML = ''
    })

    it('聚焦首个可见的 aria-invalid 字段', () => {
        const first = createInput({ 'aria-invalid': 'true' })
        const second = createInput({ 'aria-invalid': 'true' })

        expect(focusFirstInvalidField()).toBe(true)
        expect(document.activeElement).toBe(first)
        expect(document.activeElement).not.toBe(second)
    })

    it('跳过隐藏与禁用字段', () => {
        const hidden = createInput({ 'aria-invalid': 'true', 'aria-hidden': 'true' })
        const disabled = createInput({ 'aria-invalid': 'true', disabled: '' })
        const visible = createInput({ 'aria-invalid': 'true' })

        expect(focusFirstInvalidField()).toBe(true)
        expect(document.activeElement).toBe(visible)
        expect(document.activeElement).not.toBe(hidden)
        expect(document.activeElement).not.toBe(disabled)
    })

    it('跳没有布局盒的 v-show 隐藏字段', () => {
        const hidden = createInput({ 'aria-invalid': 'true' })
        hidden.getClientRects = vi.fn(() => [] as unknown as DOMRectList)
        const visible = createInput({ 'aria-invalid': 'true' })

        expect(focusFirstInvalidField()).toBe(true)
        expect(document.activeElement).toBe(visible)
        expect(document.activeElement).not.toBe(hidden)
    })

    it('没有无效字段时返回 false', () => {
        createInput({ 'aria-invalid': 'false' })
        expect(focusFirstInvalidField()).toBe(false)
    })
})
