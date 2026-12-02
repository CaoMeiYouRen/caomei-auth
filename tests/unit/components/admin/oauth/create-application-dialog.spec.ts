import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import CreateApplicationDialog from '@/components/admin/oauth/create-application-dialog.vue'
import { useI18nText } from '@/tests/mocks/i18n-text'
import type { AdminOAuthApplicationRow } from '@/types/admin'

/**
 * Admin OAuth 创建 / 编辑应用对话框（阶段 24 M5.1）。
 *
 * 覆盖：新建与编辑两种标题与提交方法、必填校验不发起请求、提交成功后回到父级、
 * 接口失败走 danger toast、关闭按钮回传 `update:visible`。
 * `$fetch` 通过 `#build/fetch` 拦截（阶段 23 M3：4.7 起该虚拟模块才是真实调用链）。
 */

const { toast, fetchMock, writeText } = vi.hoisted(() => ({
    toast: { success: vi.fn(), danger: vi.fn() },
    fetchMock: vi.fn(),
    writeText: vi.fn(),
}))

vi.mock('caomei-ui', async (importOriginal) => {
    const actual = await importOriginal<typeof import('caomei-ui')>()
    return { ...actual, useToast: () => toast }
})

vi.mock('#build/fetch', () => ({ $fetch: fetchMock }))

mockNuxtImport('useI18n', () => () => ({ t: useI18nText(), locale: { value: 'zh-CN' } }))

const InputStub = {
    name: 'BaseInputV2',
    props: ['id', 'modelValue', 'label', 'hint', 'error', 'required'],
    emits: ['update:modelValue', 'blur'],
    template: '<div class="input-stub" :data-id="id"><span class="input-stub__label">{{ label }}</span><span class="input-stub__error">{{ error }}</span></div>',
}

const ButtonStub = {
    name: 'CaomeiButton',
    props: ['type', 'variant', 'loading'],
    template: '<button :type="type" v-bind="$attrs"><slot name="icon" /><slot /></button>',
}

const DialogStub = {
    name: 'BaseDialogV2',
    props: ['visible', 'title', 'size'],
    template: '<div class="dialog-stub"><p class="dialog-stub__title">{{ title }}</p><slot /><slot name="footer" /></div>',
}

const FormItemStub = {
    name: 'CaomeiFormItem',
    props: ['id', 'label', 'hint', 'error', 'required'],
    template: '<div class="form-item-stub"><slot :id="id" aria-labelledby="label-id" aria-describedby="hint-id" /></div>',
}

const SelectStub = {
    name: 'CaomeiSelect',
    props: ['id', 'modelValue', 'options'],
    emits: ['update:modelValue'],
    template: '<div class="select-stub" />',
}

const MultiSelectStub = {
    name: 'CaomeiMultiSelect',
    props: ['id', 'modelValue', 'options'],
    emits: ['update:modelValue'],
    template: '<div class="multi-select-stub" />',
}

const CheckboxStub = {
    name: 'CaomeiCheckbox',
    props: ['id', 'modelValue', 'text'],
    emits: ['update:modelValue'],
    template: '<label class="checkbox-stub">{{ text }}</label>',
}

const TextareaStub = {
    name: 'CaomeiTextarea',
    props: ['id', 'modelValue', 'rows'],
    emits: ['update:modelValue'],
    template: '<textarea class="textarea-stub" />',
}

function mountDialog(props: Record<string, unknown> = {}) {
    return mount(CreateApplicationDialog, {
        props: { visible: true, ...props },
        global: {
            renderStubDefaultSlot: true,
            stubs: {
                BaseDialogV2: DialogStub,
                BaseInputV2: InputStub,
                CaomeiButton: ButtonStub,
                CaomeiFormItem: FormItemStub,
                CaomeiSelect: SelectStub,
                CaomeiMultiSelect: MultiSelectStub,
                CaomeiCheckbox: CheckboxStub,
                CaomeiTextarea: TextareaStub,
            },
        },
    })
}

/** 按 `data-id` 找到输入桩并写值（等价于用户输入） */
async function fillInput(wrapper: ReturnType<typeof mountDialog>, id: string, value: string) {
    const target = wrapper.findAllComponents(InputStub).find((input) => input.props('id') === id)
    if (!target) {
        throw new Error(`未找到输入桩 ${id}`)
    }
    target.vm.$emit('update:modelValue', value)
    await flushPromises()
}

const createdCredentials = {
    client_id: 'client-id-1',
    client_secret: 'client-secret-1',
    client_name: '新应用',
}

const existingApplication = {
    id: 'app-1',
    name: '既有应用',
    description: '说明',
    redirectURLs: ['https://a.example.com/cb', 'https://b.example.com/cb'],
    clientUri: 'https://a.example.com',
    scope: 'openid profile',
    contacts: 'dev@example.com',
    grantTypes: 'authorization_code,refresh_token',
    responseTypes: 'code',
    tokenEndpointAuthMethod: 'client_secret_post',
    requirePkce: false,
} as unknown as AdminOAuthApplicationRow

describe('CreateApplicationDialog', () => {
    beforeEach(() => {
        fetchMock.mockReset()
        writeText.mockReset()
        vi.stubGlobal('navigator', { clipboard: { writeText } })
    })

    it('新建模式渲染创建标题与默认 PKCE 勾选', () => {
        const wrapper = mountDialog()

        expect(wrapper.find('.dialog-stub__title').text()).toBe('创建新应用')
        expect(wrapper.find('.checkbox-stub').text()).toContain('要求 PKCE 校验')
    })

    it('必填项为空时展示错误且不发起请求', async () => {
        const wrapper = mountDialog()

        /* 默认 scope 有值，清空后三个必填项都应报错 */
        await fillInput(wrapper, 'scope', '')
        await wrapper.find('form').trigger('submit')
        await flushPromises()

        const errors = wrapper.findAll('.input-stub__error').map((node) => node.text()).filter(Boolean)
        expect(errors).toEqual(expect.arrayContaining([
            '应用名称为必填项',
            '至少需要一个重定向URL',
            '授权范围为必填项',
        ]))
        expect(fetchMock).not.toHaveBeenCalled()
        expect(toast.danger).toHaveBeenCalledWith(expect.objectContaining({ title: '表单验证失败' }))
        expect(toast.success).not.toHaveBeenCalled()
    })

    it('填写完整后 POST 创建并回传创建结果', async () => {
        fetchMock.mockResolvedValue({ success: true, data: createdCredentials })
        const wrapper = mountDialog()

        await fillInput(wrapper, 'client_name', '新应用')
        await fillInput(wrapper, 'redirectURLs', 'https://a.example.com/cb, https://b.example.com/cb')
        await fillInput(wrapper, 'contacts', 'dev@example.com')
        await wrapper.find('form').trigger('submit')
        await flushPromises()

        expect(fetchMock).toHaveBeenCalledTimes(1)
        const [url, options] = fetchMock.mock.calls[0]!
        expect(url).toBe('/api/admin/oauth/applications')
        expect(options.method).toBe('POST')
        expect(options.body).toMatchObject({
            client_name: '新应用',
            redirect_uris: ['https://a.example.com/cb', 'https://b.example.com/cb'],
            contacts: ['dev@example.com'],
            scope: 'openid profile email',
            require_pkce: true,
            grant_types: ['authorization_code'],
        })
        expect(wrapper.emitted('created')?.[0]).toEqual([createdCredentials])
        expect(wrapper.emitted('update:visible')?.[0]).toEqual([false])
        expect(toast.success).toHaveBeenCalledWith(expect.objectContaining({ title: '创建成功' }))
    })

    it('编辑模式回填既有值并走 PUT', async () => {
        fetchMock.mockResolvedValue({ success: true, data: createdCredentials })
        const wrapper = mountDialog({ application: existingApplication })
        await flushPromises()

        expect(wrapper.find('.dialog-stub__title').text()).toBe('编辑应用')
        const nameInput = wrapper.findAllComponents(InputStub).find((input) => input.props('id') === 'client_name')
        expect(nameInput?.props('modelValue')).toBe('既有应用')
        const redirectInput = wrapper.findAllComponents(InputStub).find((input) => input.props('id') === 'redirectURLs')
        expect(redirectInput?.props('modelValue')).toBe('https://a.example.com/cb, https://b.example.com/cb')
        expect(wrapper.find('.checkbox-stub').text()).toBe('要求 PKCE 校验')

        await wrapper.find('form').trigger('submit')
        await flushPromises()

        const [url, options] = fetchMock.mock.calls[0]!
        expect(url).toBe('/api/admin/oauth/applications/app-1')
        expect(options.method).toBe('PUT')
        expect(options.body).toMatchObject({ id: 'app-1', client_name: '既有应用', require_pkce: false })
        expect(wrapper.emitted('updated')).toHaveLength(1)
        expect(wrapper.emitted('created')).toBeUndefined()
    })

    it('接口失败时提示 danger 且不关闭对话框', async () => {
        fetchMock.mockRejectedValue(new Error('boom'))
        const wrapper = mountDialog()

        await fillInput(wrapper, 'client_name', '新应用')
        await fillInput(wrapper, 'redirectURLs', 'https://a.example.com/cb')
        await wrapper.find('form').trigger('submit')
        await flushPromises()

        expect(toast.danger).toHaveBeenCalledWith(expect.objectContaining({ title: '创建失败' }))
        expect(wrapper.emitted('created')).toBeUndefined()
        expect(wrapper.emitted('update:visible')).toBeUndefined()
    })

    it('取消按钮回传关闭事件', async () => {
        const wrapper = mountDialog()

        const cancel = wrapper.findAllComponents(ButtonStub).find((button) => button.text() === '取消')
        await cancel!.trigger('click')

        expect(wrapper.emitted('update:visible')?.[0]).toEqual([false])
    })
})
