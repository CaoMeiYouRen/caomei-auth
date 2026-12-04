import { nextTick, ref } from 'vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const { focusFirstInvalidField } = vi.hoisted(() => ({
    focusFirstInvalidField: vi.fn(),
}))

vi.mock('@/utils/web/focus-first-invalid', () => ({
    focusFirstInvalidField,
}))

const { useFocusFirstInvalid } = await import('@/composables/utils/use-focus-first-invalid')

describe('useFocusFirstInvalid', () => {
    beforeEach(() => {
        focusFirstInvalidField.mockClear()
    })

    it('错误出现后尝试聚焦首个无效字段', async () => {
        const errors = ref<Record<string, string>>({})
        useFocusFirstInvalid(errors)

        errors.value = { email: '请输入邮箱' }
        await nextTick()
        await nextTick()

        expect(focusFirstInvalidField).toHaveBeenCalledTimes(1)
    })

    it('清空错误时不抢焦点', async () => {
        const errors = ref<Record<string, string>>({})
        useFocusFirstInvalid(errors)

        errors.value = {}
        await nextTick()
        await nextTick()

        expect(focusFirstInvalidField).not.toHaveBeenCalled()
    })
})
