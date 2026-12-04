import { describe, expect, it, vi } from 'vitest'
import { useFormLabelFocus } from '@/composables/utils/use-form-label-focus'

describe('useFormLabelFocus', () => {
    it('点击 FormItem 标签时聚焦输入', () => {
        const { inputRef, onFormItemClick } = useFormLabelFocus()
        const focus = vi.fn()
        inputRef.value = { focus }

        const label = document.createElement('span')
        label.className = 'caomei-form-item__label'
        onFormItemClick({ target: label } as unknown as MouseEvent)

        expect(focus).toHaveBeenCalledTimes(1)
    })

    it('点击非标签区域不抢焦点', () => {
        const { inputRef, onFormItemClick } = useFormLabelFocus()
        const focus = vi.fn()
        inputRef.value = { focus }

        const hint = document.createElement('p')
        hint.className = 'caomei-form-item__hint'
        onFormItemClick({ target: hint } as unknown as MouseEvent)

        expect(focus).not.toHaveBeenCalled()
    })
})
