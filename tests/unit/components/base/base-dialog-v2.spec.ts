import { mount } from '@vue/test-utils'
import { describe, it, expect } from 'vitest'
import BaseDialogV2 from '@/components/base/base-dialog-v2.vue'

/** 只承载 props 的对话框替身：把实例级 zIndex 暴露成可断言属性。 */
const DialogStub = {
    props: ['open', 'title', 'size', 'zIndex', 'breakpoints', 'closable', 'closeOnEsc', 'closeOnOverlay'],
    template: '<div data-testid="dialog" :data-z-index="zIndex"><slot /><slot name="footer" /></div>',
}

const mountOptions = {
    global: {
        stubs: { CaomeiDialog: DialogStub },
    },
}

describe('BaseDialogV2', () => {
    it('透传实例级 zIndex 给 CaomeiDialog', () => {
        const wrapper = mount(BaseDialogV2, {
            props: { visible: true, zIndex: 1003 },
            ...mountOptions,
        })

        expect(wrapper.find('[data-testid="dialog"]').attributes('data-z-index')).toBe('1003')
    })

    it('未传 zIndex 时不写入层级，沿用组件库固定档位', () => {
        const wrapper = mount(BaseDialogV2, {
            props: { visible: true },
            ...mountOptions,
        })

        expect(wrapper.find('[data-testid="dialog"]').attributes('data-z-index')).toBeUndefined()
    })
})
