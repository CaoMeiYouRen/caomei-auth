import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import ApiDocsDialog from '@/components/admin/oauth/api-docs-dialog.vue'
import { useI18nText } from '@/tests/mocks/i18n-text'

/**
 * Admin OAuth API 文档对话框（阶段 24 M5.1）。
 *
 * 覆盖：端点与示例渲染、复制成功 / 失败两条 toast 分支、关闭回传 `update:visible`，
 * 以及 `authBaseUrl` 的运行时取值进入渲染结果。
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
    template: '<div class="dialog-stub"><p class="dialog-stub__title">{{ title }}</p><slot /><slot name="footer" /></div>',
}

const AccordionStub = {
    name: 'CaomeiAccordion',
    template: '<div class="accordion-stub"><slot /></div>',
}

const AccordionItemStub = {
    name: 'CaomeiAccordionItem',
    template: '<section class="accordion-item-stub"><slot name="trigger" /><slot /></section>',
}

const AlertStub = {
    name: 'CaomeiAlert',
    props: ['tone'],
    template: '<div class="alert-stub"><slot /></div>',
}

function mountDialog() {
    return mount(ApiDocsDialog, {
        props: { visible: true },
        global: {
            renderStubDefaultSlot: true,
            stubs: {
                BaseDialogV2: DialogStub,
                CaomeiButton: ButtonStub,
                CaomeiAccordion: AccordionStub,
                CaomeiAccordionItem: AccordionItemStub,
                CaomeiAlert: AlertStub,
            },
        },
    })
}

function copyButtons(wrapper: ReturnType<typeof mountDialog>) {
    return wrapper.findAllComponents(ButtonStub)
}

describe('ApiDocsDialog', () => {
    let originalBaseUrl: unknown

    beforeEach(() => {
        toast.success.mockReset()
        toast.danger.mockReset()
        writeText.mockReset()
        vi.stubGlobal('navigator', { clipboard: { writeText } })
        const config = useRuntimeConfig()
        originalBaseUrl = config.public.authBaseUrl
        config.public.authBaseUrl = 'https://auth.example.com'
    })

    afterEach(() => {
        const config = useRuntimeConfig()
        config.public.authBaseUrl = originalBaseUrl
    })

    it('渲染发现文档、四个端点与示例配置', () => {
        const wrapper = mountDialog()

        expect(wrapper.find('.dialog-stub__title').text()).toBe('OIDC API 端点文档')
        const text = wrapper.text()
        expect(text).toContain('https://auth.example.com/api/auth/.well-known/openid-configuration')
        expect(text).toContain('/api/auth/oauth2/authorize')
        expect(text).toContain('/api/auth/oauth2/token')
        expect(text).toContain('/api/auth/oauth2/userinfo')
        expect(text).toContain('/api/auth/jwks')
        expect(text).toContain('"issuer": "https://auth.example.com"')
        /* 4 个端点 + 发现文档 + 示例配置 = 6 个复制按钮，加底部关闭按钮 */
        expect(copyButtons(wrapper)).toHaveLength(7)
    })

    it('复制成功后写入剪贴板并提示 success', async () => {
        writeText.mockResolvedValue(undefined)
        const wrapper = mountDialog()

        await copyButtons(wrapper)[0]!.trigger('click')
        await flushPromises()

        expect(writeText).toHaveBeenCalledWith('https://auth.example.com/api/auth/.well-known/openid-configuration')
        expect(toast.success).toHaveBeenCalledWith(expect.objectContaining({ title: '已复制' }))
        expect(toast.danger).not.toHaveBeenCalled()
    })

    it('复制失败时提示 danger 且不抛出', async () => {
        writeText.mockRejectedValue(new Error('denied'))
        const wrapper = mountDialog()

        await copyButtons(wrapper)[1]!.trigger('click')
        await flushPromises()

        expect(toast.danger).toHaveBeenCalledWith(expect.objectContaining({ title: '复制失败' }))
        expect(toast.success).not.toHaveBeenCalled()
    })

    it('关闭按钮回传 update:visible=false', async () => {
        const wrapper = mountDialog()

        const close = copyButtons(wrapper).at(-1)!
        await close.trigger('click')

        expect(wrapper.emitted('update:visible')?.[0]).toEqual([false])
    })
})
