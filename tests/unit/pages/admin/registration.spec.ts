import { flushPromises, mount } from '@vue/test-utils'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import RegistrationPage from '@/pages/admin/registration.vue'
import { useI18nText } from '@/tests/mocks/i18n-text'

/**
 * 注册控制页：新增规则走对话框、顶部只做筛选。
 * 锁住「空值可见错误不发请求」「提交后关闭」「筛选」与「Enter 不重复提交」等行为。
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
    props: { modelValue: null, options: null, label: String, allowEmptyValue: Boolean, placeholder: String },
    emits: ['update:modelValue'],
    template: '<div class="select-stub" :data-allow-empty="allowEmptyValue ? \'true\' : undefined"><span v-for="option in options" :key="option.value">{{ option.label }}</span></div>',
}

const ButtonStub = {
    props: ['loading', 'type'],
    emits: ['click'],
    template: '<button :type="type || \'button\'" @click="$emit(\'click\')"><slot /></button>',
}

const DialogStub = {
    props: ['visible', 'title', 'size'],
    emits: ['update:visible'],
    template: '<div v-if="visible" class="dialog-stub"><slot /></div>',
}

const mountOptions = {
    global: {
        stubs: {
            CaomeiInput: InputStub,
            CaomeiSelect: SelectStub,
            CaomeiButton: ButtonStub,
            BaseDialogV2: DialogStub,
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

        expect(wrapper.find('.dialog-stub').exists()).toBe(true)
        await wrapper.find('.admin-registration__dialog-form').trigger('submit')
        await flushPromises()

        expect(fetchMock).not.toHaveBeenCalledWith('/api/admin/registration/rules', expect.objectContaining({ method: 'POST' }))
        expect(toast.danger).toHaveBeenCalledWith(expect.objectContaining({ title: '请填写匹配值' }))
        expect(wrapper.find('input[data-invalid="true"]').exists()).toBe(true)
    })

    it('三个筛选项都允许「全部」空值选项', async () => {
        const wrapper = mount(RegistrationPage, mountOptions)
        await flushPromises()

        const selects = wrapper.findAllComponents(SelectStub)
        expect(selects).toHaveLength(3)
        for (const select of selects) {
            expect(select.props('allowEmptyValue')).toBe(true)
        }
        expect(selects[0]!.text()).toContain('全部类型')
        expect(selects[1]!.text()).toContain('全部模式')
        expect(selects[2]!.text()).toContain('全部状态')
    })

    it('在对话框填写匹配值后可提交并关闭', async () => {
        const wrapper = mount(RegistrationPage, mountOptions)
        await flushPromises()

        const addButton = wrapper.findAll('button').find((button) => button.text().includes('新增规则'))
        await addButton!.trigger('click')
        await flushPromises()

        const dialogInputs = wrapper.findAll('.admin-registration__dialog-form input')
        await dialogInputs[0]!.setValue('example.com')
        /* Enter 只触发 keydown，不应发请求；提交交给 form submit */
        await dialogInputs[0]!.trigger('keydown.enter')
        expect(fetchMock).not.toHaveBeenCalledWith('/api/admin/registration/rules', expect.objectContaining({ method: 'POST' }))

        await wrapper.find('.admin-registration__dialog-form').trigger('submit')
        await flushPromises()

        expect(fetchMock).toHaveBeenCalledWith('/api/admin/registration/rules', expect.objectContaining({
            method: 'POST',
            body: expect.objectContaining({ type: 'email-domain', mode: 'deny', value: 'example.com' }),
        }))
        expect(toast.success).toHaveBeenCalledWith(expect.objectContaining({ title: '规则已保存' }))
        expect(wrapper.find('.dialog-stub').exists()).toBe(false)
        /* 一次提交只发一条 POST（Enter 与 submit 不叠加） */
        const postCalls = fetchMock.mock.calls.filter(([url, options]) => url === '/api/admin/registration/rules' && options?.method === 'POST')
        expect(postCalls).toHaveLength(1)
    })

    it('取消对话框不发起创建请求', async () => {
        const wrapper = mount(RegistrationPage, mountOptions)
        await flushPromises()

        const addButton = wrapper.findAll('button').find((button) => button.text().includes('新增规则'))
        await addButton!.trigger('click')
        await flushPromises()

        const cancelButton = wrapper.findAll('button').find((button) => button.text().includes('取消'))
        await cancelButton!.trigger('click')
        await flushPromises()

        expect(wrapper.find('.dialog-stub').exists()).toBe(false)
        expect(fetchMock).not.toHaveBeenCalledWith('/api/admin/registration/rules', expect.objectContaining({ method: 'POST' }))
    })

    it('按匹配值关键字筛选当前规则列表', async () => {
        fetchMock.mockImplementation(async (url: string, options?: { method?: string }) => {
            if (url === '/api/admin/registration/rules' && (!options || options.method !== 'POST')) {
                return {
                    success: true,
                    data: {
                        rules: [
                            { id: 'r1', type: 'email-domain', mode: 'deny', value: 'example.com', enabled: true, note: null },
                            { id: 'r2', type: 'phone-country', mode: 'allow', value: '+86', enabled: false, note: null },
                        ],
                    },
                }
            }
            return { success: true, data: { rule: { id: 'r1' } } }
        })
        const wrapper = mount(RegistrationPage, mountOptions)
        await flushPromises()

        expect(wrapper.findAll('tbody tr')).toHaveLength(2)

        await wrapper.find('.admin-registration__filters input').setValue('example')
        await flushPromises()

        expect(wrapper.findAll('tbody tr')).toHaveLength(1)
        expect(wrapper.text()).toContain('example.com')
        expect(wrapper.text()).not.toContain('+86')

        /* 类型与状态筛选同样生效 */
        wrapper.findAllComponents(SelectStub)[2]!.vm.$emit('update:modelValue', 'enabled')
        await flushPromises()
        expect(wrapper.findAll('tbody tr')).toHaveLength(1)

        wrapper.findAllComponents(SelectStub)[0]!.vm.$emit('update:modelValue', 'phone-country')
        await flushPromises()
        expect(wrapper.findAll('tbody tr')).toHaveLength(1)
        expect(wrapper.text()).toContain('没有匹配的规则')
    })
})
