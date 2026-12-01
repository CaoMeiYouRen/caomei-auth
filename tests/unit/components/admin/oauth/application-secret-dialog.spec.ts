import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import ApplicationSecretDialog from '@/components/admin/oauth/application-secret-dialog.vue'
import { useI18nText } from '@/tests/mocks/i18n-text'
import type { AdminOAuthClientCredentials } from '@/types/admin'

/**
 * Admin OAuth 应用创建成功凭据对话框（阶段 24 M5.1）。
 *
 * 覆盖：凭据渲染与插值文案、复制 Client ID / Secret、缺凭据时不写剪贴板、
 * 复制失败走 danger toast、关闭回传 `update:visible`。
 */

const { toast, writeText } = vi.hoisted(() => ({
    toast: { success: vi.fn(), danger: vi.fn() },
    writeText: vi.fn(),
}))

vi.mock('caomei-ui', async (importOriginal) => {
    const actual = await importOriginal<typeof import('caomei-ui')>()
    return { ...actual, useToast: () => toast }
})

mockNuxtImport('useI18n', () => () => ({ t: useI18nText(), locale: { value: 'zh-CN' } }))

const ButtonStub = {
    name: 'CaomeiButton',
    props: ['label', 'iconOnly', 'variant'],
    template: '<button :aria-label="label" v-bind="$attrs"><slot name="icon" /><slot /></button>',
}

const DialogStub = {
    name: 'BaseDialogV2',
    props: ['visible', 'title', 'size'],
    template: '<div class="dialog-stub"><p class="dialog-stub__title">{{ title }}</p><slot /></div>',
}

const AlertStub = {
    name: 'CaomeiAlert',
    props: ['tone'],
    template: '<div class="alert-stub"><slot /></div>',
}

const application = {
    client_id: 'client-id-1',
    client_secret: 'client-secret-1',
    client_name: '我的博客',
} as unknown as AdminOAuthClientCredentials

function mountDialog(props: Record<string, unknown> = {}) {
    return mount(ApplicationSecretDialog, {
        props: { visible: true, application, ...props },
        global: {
            renderStubDefaultSlot: true,
            stubs: {
                BaseDialogV2: DialogStub,
                CaomeiButton: ButtonStub,
                CaomeiAlert: AlertStub,
            },
        },
    })
}

function copyButtons(wrapper: ReturnType<typeof mountDialog>) {
    return wrapper.findAllComponents(ButtonStub)
}

describe('ApplicationSecretDialog', () => {
    beforeEach(() => {
        toast.success.mockReset()
        toast.danger.mockReset()
        writeText.mockReset()
        vi.stubGlobal('navigator', { clipboard: { writeText } })
    })

    it('渲染应用名、Client ID 与 Client Secret', () => {
        const wrapper = mountDialog()

        expect(wrapper.find('.dialog-stub__title').text()).toBe('应用创建成功')
        const text = wrapper.text()
        expect(text).toContain('应用 "我的博客" 已成功创建！')
        expect(text).toContain('client-id-1')
        expect(text).toContain('client-secret-1')
        expect(wrapper.find('.alert-stub').text()).toContain('关闭此对话框后将无法再次查看 Client Secret')
    })

    it('复制 Client ID 与 Secret 分别写入对应值', async () => {
        writeText.mockResolvedValue(undefined)
        const wrapper = mountDialog()

        const [copyId, copySecret] = copyButtons(wrapper)
        await copyId!.trigger('click')
        await flushPromises()
        expect(writeText).toHaveBeenLastCalledWith('client-id-1')

        await copySecret!.trigger('click')
        await flushPromises()
        expect(writeText).toHaveBeenLastCalledWith('client-secret-1')
        expect(toast.success).toHaveBeenCalledTimes(2)
    })

    it('application 为空时不写剪贴板也不提示', async () => {
        const wrapper = mountDialog({ application: null })

        await copyButtons(wrapper)[0]!.trigger('click')
        await flushPromises()

        expect(writeText).not.toHaveBeenCalled()
        expect(toast.success).not.toHaveBeenCalled()
        expect(toast.danger).not.toHaveBeenCalled()
    })

    it('复制失败时提示 danger', async () => {
        writeText.mockRejectedValue(new Error('denied'))
        const wrapper = mountDialog()

        await copyButtons(wrapper)[0]!.trigger('click')
        await flushPromises()

        expect(toast.danger).toHaveBeenCalledWith(expect.objectContaining({ title: '复制失败' }))
        expect(toast.success).not.toHaveBeenCalled()
    })

    it('“我已保存”按钮回传 update:visible=false', async () => {
        const wrapper = mountDialog()

        const saved = copyButtons(wrapper).at(-1)!
        expect(saved.text()).toBe('我已保存')
        await saved.trigger('click')

        expect(wrapper.emitted('update:visible')?.[0]).toEqual([false])
    })
})
