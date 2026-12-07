import { flushPromises, mount } from '@vue/test-utils'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import ProfileHeader from '@/components/profile/profile-header.vue'
import { useI18nText } from '@/tests/mocks/i18n-text'

mockNuxtImport('useI18n', () => () => ({ t: useI18nText(), locale: { value: 'zh-CN' } }))

const ButtonStub = {
    props: ['variant', 'tone', 'size'],
    emits: ['click'],
    template: '<button type="button" @click="$emit(\'click\')"><slot name="icon" /><slot /></button>',
}

const GroupStub = {
    props: ['orientation'],
    template: '<div class="group-stub" :data-orientation="orientation"><slot /></div>',
}

const TooltipStub = {
    template: '<span><slot /></span>',
}

const mountOptions = {
    props: { privacyMode: false },
    global: {
        stubs: {
            CaomeiButton: ButtonStub,
            CaomeiButtonGroup: GroupStub,
            BaseTooltip: TooltipStub,
        },
    },
}

describe('个人资料头部', () => {
    it('隐私模式在标题行，导航组只保留三个入口', () => {
        const wrapper = mount(ProfileHeader, mountOptions)

        const titleRow = wrapper.find('.profile-header__title-row')
        expect(titleRow.text()).toContain('显示详情')

        const group = wrapper.find('.profile-header-actions')
        expect(group.findAll('button')).toHaveLength(3)
        expect(group.text()).toContain('授权应用')
        expect(group.text()).toContain('安全设置')
        expect(group.text()).toContain('退出登录')
        expect(group.text()).not.toContain('显示详情')
    })

    it('按视口宽度切换导航组方向（≤1024 纵向）', async () => {
        Object.defineProperty(window, 'innerWidth', { value: 1280, configurable: true })
        const desktop = mount(ProfileHeader, mountOptions)
        await flushPromises()
        expect(desktop.findComponent(GroupStub).props('orientation')).toBe('horizontal')
        desktop.unmount()

        Object.defineProperty(window, 'innerWidth', { value: 768, configurable: true })
        const tablet = mount(ProfileHeader, mountOptions)
        await flushPromises()
        expect(tablet.findComponent(GroupStub).props('orientation')).toBe('vertical')
        tablet.unmount()
    })

    it('点击隐私模式按钮切换状态', async () => {
        const wrapper = mount(ProfileHeader, mountOptions)

        await wrapper.find('.profile-header__title-row button').trigger('click')

        expect(wrapper.emitted('update:privacyMode')?.[0]).toEqual([true])
    })
})
