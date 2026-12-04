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

    it('新增非空错误后尝试聚焦首个无效字段', async () => {
        const errors = ref<Record<string, string>>({})
        useFocusFirstInvalid(errors)

        errors.value = { email: '请输入邮箱' }
        await nextTick()
        await nextTick()

        expect(focusFirstInvalidField).toHaveBeenCalledTimes(1)
    })

    it('仅写入空串不抢焦点', async () => {
        const errors = ref<Record<string, string>>({})
        useFocusFirstInvalid(errors)

        errors.value = { captcha: '' }
        await nextTick()
        await nextTick()

        expect(focusFirstInvalidField).not.toHaveBeenCalled()
    })

    it('已有错误时新增空串不重复抢焦点', async () => {
        const errors = ref<Record<string, string>>({})
        useFocusFirstInvalid(errors)

        errors.value = { email: '请输入邮箱' }
        await nextTick()
        await nextTick()
        focusFirstInvalidField.mockClear()

        errors.value = { email: '请输入邮箱', captcha: '' }
        await nextTick()
        await nextTick()

        expect(focusFirstInvalidField).not.toHaveBeenCalled()
    })

    it('清空后再次出现错误会重新聚焦', async () => {
        const errors = ref<Record<string, string>>({})
        useFocusFirstInvalid(errors)

        errors.value = {}
        await nextTick()
        errors.value = { email: '请输入邮箱' }
        await nextTick()
        await nextTick()

        expect(focusFirstInvalidField).toHaveBeenCalledTimes(1)
    })
})
