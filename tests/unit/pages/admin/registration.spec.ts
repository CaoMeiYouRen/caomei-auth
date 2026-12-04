import { flushPromises, mount } from '@vue/test-utils'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import RegistrationPage from '@/pages/admin/registration.vue'
import { useI18nText } from '@/tests/mocks/i18n-text'

/**
 * 阶段 28 之外的用户反馈修复：新增规则在匹配值为空时静默返回，看起来像「按钮无响应」。
 * 这里锁住「空值给可见错误且不发请求」「有值正常提交并清空」两条行为。
 */
mockNuxtImport('useI18n', () => () => ({ t: useI18nText(), locale: { value: 'zh-CN' } }))

vi.mock('@/composables/utils/use-page-meta', () => ({ usePageMeta: vi.fn() }))

const { toast, fetchMock } = vi.hoisted(() => ({
    toast: { success: vi.fn(), danger: vi.fn(), warning: vi.fn() },
    fetchMock: vi.fn(),
}))

vi.mock('caomei-ui', async (importOriginal) => {
    const actual = await importOriginal<typeof import('caomei-ui')>()
    return { ...actual, useToast: () => toast }
})

mockNuxtImport('$fetch', () => fetchMock)

const InputStub = {
    props: ['modelValue', 'label', 'placeholder', 'invalid'],
    emits: ['update:modelValue', 'enter'],
    template: '<input :value="modelValue" :data-invalid="invalid ? \'true\' : undefined" @input="$emit(\'update:modelValue\', $event.target.value)" @keydown.enter="$emit(\'enter\')">',
}

const SelectStub = {
    props: ['modelValue', 'options', 'label'],
    emits: ['update:modelValue'],
    template: '<div class="select-stub" />',
}

const ButtonStub = {
    props: ['loading'],
    emits: ['click'],
    template: '<button type="button" @click="$emit(\'click\')"><slot /></button>',
}

const mountOptions = {
    global: {
        stubs: {
            CaomeiInput: InputStub,
            CaomeiSelect: SelectStub,
            CaomeiButton: ButtonStub,
        },
    },
}

describe('admin 注册控制页', () => {
    beforeEach(() => {
        vi.clearAllMocks()
        fetchMock.mockImplementation(async (url: string, options?: { method?: string }) => {
            if (url === '/api/admin/registration/rules' && (!options || options.method !== 'POST')) {
                return { success: true, data: { rules: [] } }
            }
            return { success: true, data: { rule: { id: 'r1' } } }
        })
    })

    it('匹配值为空时给出错误提示且不发起创建请求', async () => {
        const wrapper = mount(RegistrationPage, mountOptions)
        await flushPromises()

        const addButton = wrapper.findAll('button').find((button) => button.text().includes('新增规则'))
        expect(addButton).toBeTruthy()
        await addButton!.trigger('click')
        await flushPromises()

        expect(fetchMock).not.toHaveBeenCalledWith('/api/admin/registration/rules', expect.objectContaining({ method: 'POST' }))
        expect(toast.danger).toHaveBeenCalledWith(expect.objectContaining({ title: '请填写匹配值' }))
        expect(wrapper.find('input[data-invalid="true"]').exists()).toBe(true)
    })

    it('填写匹配值后可提交并清空输入', async () => {
        const wrapper = mount(RegistrationPage, mountOptions)
        await flushPromises()

        const valueInput = wrapper.find('input')
        await valueInput.setValue('example.com')
        const addButton = wrapper.findAll('button').find((button) => button.text().includes('新增规则'))
        await addButton!.trigger('click')
        await flushPromises()

        expect(fetchMock).toHaveBeenCalledWith('/api/admin/registration/rules', expect.objectContaining({
            method: 'POST',
            body: expect.objectContaining({ type: 'email-domain', mode: 'deny', value: 'example.com' }),
        }))
        expect(toast.success).toHaveBeenCalledWith(expect.objectContaining({ title: '规则已保存' }))
        expect((wrapper.find('input').element as HTMLInputElement).value).toBe('')
    })
})
