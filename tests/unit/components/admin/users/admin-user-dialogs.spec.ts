import { mount } from '@vue/test-utils'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { useI18nText } from '@/tests/mocks/i18n-text'
import BanUserDialog from '@/components/admin/users/ban-user-dialog.vue'
import ChannelChangeDialog from '@/components/admin/users/channel-change-dialog.vue'
import CreateUserDialog from '@/components/admin/users/create-user-dialog.vue'
import UserDetailDialog from '@/components/admin/users/user-detail-dialog.vue'
import UserSessionsDialog from '@/components/admin/users/user-sessions-dialog.vue'
import type { AdminUserProfile } from '@/types/admin'

interface AuthResponse {
    data?: unknown
    error?: { message?: string } | null
}

const { toast, confirmOpen, banUser, createUser, fetchMock, sessionState } = vi.hoisted(() => ({
    toast: { success: vi.fn(), danger: vi.fn() },
    confirmOpen: vi.fn(async () => true),
    banUser: vi.fn(async (): Promise<AuthResponse> => ({ data: {} })),
    createUser: vi.fn(async (): Promise<AuthResponse> => ({ data: {} })),
    fetchMock: vi.fn(),
    sessionState: { value: { data: null as null | { session: { id: string }, user?: { id: string } } } },
}))

vi.mock('caomei-ui', async (importOriginal) => {
    const actual = await importOriginal<typeof import('caomei-ui')>()
    return {
        ...actual,
        useToast: () => toast,
        useConfirm: () => ({ open: confirmOpen }),
    }
})

vi.mock('@/lib/auth-client', () => ({
    authClient: {
        admin: {
            banUser,
            createUser,
        },
        useSession: () => sessionState,
    },
}))

vi.mock('@/composables/admin/use-user-table', () => ({
    useUserTable: () => ({ roleOptions: [{ label: '用户', value: 'user' }, { label: '管理员', value: 'admin' }] }),
}))

mockNuxtImport('useI18n', () => () => ({ t: useI18nText(), locale: { value: 'zh-CN' } }))
mockNuxtImport('$fetch', () => fetchMock)

const ButtonStub = {
    props: ['label'],
    emits: ['click'],
    template: '<button v-bind="$attrs" @click="$emit(\'click\')"><slot /></button>',
}

const DialogStub = {
    props: ['zIndex'],
    template: '<div :data-z-index="zIndex"><slot /></div>',
}

const DataTableStub = {
    props: ['data'],
    template: '<div><div v-for="row in data" :key="row.id"><slot name="cell-actions" :row="row" /></div></div>',
}

const mountOptions = {
    global: {
        renderStubDefaultSlot: true,
        stubs: {
            BaseDialogV2: DialogStub,
            CaomeiButton: ButtonStub,
            CaomeiDataTable: DataTableStub,
            NuxtLink: { props: ['to'], template: '<a :href="to"><slot /></a>' },
        },
    },
}

const user: AdminUserProfile = {
    id: 'user-1',
    name: '测试用户',
    email: 'user@example.com',
    role: 'user',
    banned: false,
    emailVerified: true,
    createdAt: '2026-01-01T00:00:00',
} as unknown as AdminUserProfile

function findButtonByText(wrapper: ReturnType<typeof mount>, text: string) {
    return wrapper.findAll('button').find((button) => button.text().includes(text))
}

describe('admin 用户对话框', () => {
    it('会话 / 禁用 / 渠道变更弹窗使用二级层级，避免被详情弹窗压住', () => {
        const sessions = mount(UserSessionsDialog, {
            props: { visible: true, user },
            ...mountOptions,
        })
        expect(sessions.find('[data-z-index="1003"]').exists()).toBe(true)

        const ban = mount(BanUserDialog, {
            props: { visible: true, user },
            ...mountOptions,
        })
        expect(ban.find('[data-z-index="1003"]').exists()).toBe(true)

        const channel = mount(ChannelChangeDialog, {
            props: { visible: true, user, channel: 'email' },
            ...mountOptions,
        })
        expect(channel.find('[data-z-index="1003"]').exists()).toBe(true)
    })

    beforeEach(() => {
        sessionState.value = { data: null }
        fetchMock.mockReset()
        fetchMock.mockImplementation(async (url: string) => {
            if (String(url).includes('/trusted-devices')) {
                return { data: { devices: [] } }
            }
            if (String(url).endsWith('/sessions')) {
                return { status: true, data: { sessions: [] } }
            }
            return { status: true }
        })
        vi.clearAllMocks()
        confirmOpen.mockResolvedValue(true)
    })

    it('封禁时长 0 换算为永久（banExpiresIn 为 undefined）', async () => {
        const wrapper = mount(BanUserDialog, {
            props: { visible: true, user },
            ...mountOptions,
        })

        await wrapper.setProps({ visible: false })
        await wrapper.setProps({ visible: true })
        const submit = findButtonByText(wrapper, '确认禁用')
        expect(submit).toBeTruthy()
        await submit!.trigger('click')
        await vi.waitFor(() => expect(banUser).toHaveBeenCalled(), { timeout: 5000 })

        expect(banUser).toHaveBeenCalledWith({
            userId: 'user-1',
            banReason: undefined,
            banExpiresIn: undefined,
        })
    })

    it('详情对话框对当前用户展示不可操作状态', () => {
        const wrapper = mount(UserDetailDialog, {
            props: { visible: true, user: { ...user, role: 'admin' } as unknown as AdminUserProfile, currentUserId: 'user-1' },
            ...mountOptions,
        })

        expect(wrapper.text()).toContain('不能移除自己的管理员权限')
        expect(wrapper.text()).toContain('不能操作自己的账户')
        expect(findButtonByText(wrapper, '禁用用户')).toBeUndefined()
    })

    it('会话对话框撤销全部会调用接口并关闭对话框', async () => {
        const wrapper = mount(UserSessionsDialog, {
            props: { visible: false, user },
            ...mountOptions,
        })

        await wrapper.setProps({ visible: true })
        await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledWith('/api/admin/users/user-1/sessions'), { timeout: 5000 })
        const revokeAll = findButtonByText(wrapper, '撤销所有会话')
        expect(revokeAll).toBeTruthy()
        await revokeAll!.trigger('click')
        await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledWith('/api/admin/users/user-1/revoke-sessions', { method: 'POST' }), { timeout: 5000 })

        expect(confirmOpen).toHaveBeenCalled()
        expect(wrapper.emitted('update:visible')?.at(-1)).toEqual([false])
    })

    it('封禁失败时弹出错误提示且不误报成功', async () => {
        banUser.mockResolvedValueOnce({ error: { message: '目标用户不存在' } })
        const wrapper = mount(BanUserDialog, {
            props: { visible: true, user },
            ...mountOptions,
        })

        await findButtonByText(wrapper, '确认禁用')!.trigger('click')
        await vi.waitFor(() => expect(banUser).toHaveBeenCalled(), { timeout: 5000 })

        expect(toast.danger).toHaveBeenCalledWith(expect.objectContaining({ description: '目标用户不存在' }))
        expect(toast.success).not.toHaveBeenCalled()
        expect(wrapper.emitted('banned')).toBeUndefined()
        expect(wrapper.emitted('update:visible')).toBeUndefined()
    })

    it('创建用户成功时提示并通知父组件', async () => {
        const wrapper = mount(CreateUserDialog, {
            props: { visible: true },
            ...mountOptions,
        })

        await wrapper.find('#createName').setValue('新用户')
        await wrapper.find('#createEmail').setValue('new-user@example.com')
        await wrapper.find('#createPassword').setValue('secret123')
        await wrapper.vm.$nextTick()
        await wrapper.find('form').trigger('submit')
        await vi.waitFor(() => expect(createUser).toHaveBeenCalled(), { timeout: 5000 })

        expect(createUser).toHaveBeenCalledWith(expect.objectContaining({ email: 'new-user@example.com', role: 'user' }))
        expect(toast.success).toHaveBeenCalled()
        expect(wrapper.emitted('created')).toEqual([[]])
    })

    it('创建用户失败时弹出错误提示且不误报成功', async () => {
        createUser.mockResolvedValueOnce({ error: { message: '邮箱已被占用' } })
        const wrapper = mount(CreateUserDialog, {
            props: { visible: true },
            ...mountOptions,
        })

        await wrapper.find('#createName').setValue('新用户')
        await wrapper.find('#createEmail').setValue('new-user@example.com')
        await wrapper.find('#createPassword').setValue('secret123')
        await wrapper.vm.$nextTick()
        await wrapper.find('form').trigger('submit')
        await vi.waitFor(() => expect(createUser).toHaveBeenCalled(), { timeout: 5000 })

        expect(toast.danger).toHaveBeenCalledWith(expect.objectContaining({ description: '邮箱已被占用' }))
        expect(toast.success).not.toHaveBeenCalled()
        expect(wrapper.emitted('created')).toBeUndefined()
    })

    it('当前登录会话的撤销按钮禁用并展示说明', async () => {
        sessionState.value = { data: { session: { id: 'session-self' } } }
        fetchMock.mockImplementation(async (url: string) => {
            if (String(url).includes('/trusted-devices')) {
                return { data: { devices: [] } }
            }
            if (String(url).endsWith('/sessions')) {
                return {
                    status: true,
                    data: {
                        sessions: [
                            { id: 'session-self', createdAt: '2026-01-01T00:00:00', expiresAt: '2026-02-01T00:00:00' },
                            { id: 'session-other', createdAt: '2026-01-02T00:00:00', expiresAt: '2026-02-02T00:00:00' },
                        ],
                    },
                }
            }
            return { status: true }
        })
        const wrapper = mount(UserSessionsDialog, {
            props: { visible: false, user },
            ...mountOptions,
        })

        await wrapper.setProps({ visible: true })
        await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledWith('/api/admin/users/user-1/sessions'), { timeout: 5000 })

        const revokeButtons = wrapper.findAll('button').filter((button) => button.text().trim() === '撤销')
        expect(revokeButtons).toHaveLength(2)
        expect(revokeButtons[0]!.attributes('disabled')).toBeDefined()
        expect(revokeButtons[1]!.attributes('disabled')).toBeUndefined()
        expect(wrapper.text()).toContain('当前登录会话，无法撤销')
    })

    it('会话超过上限时展示截断提示并链接日志页', async () => {
        fetchMock.mockImplementation(async (url: string) => {
            if (String(url).includes('/trusted-devices')) {
                return { data: { devices: [] } }
            }
            if (String(url).endsWith('/sessions')) {
                return {
                    status: true,
                    data: {
                        sessions: [{ id: 'session-1', createdAt: '2026-01-01T00:00:00', expiresAt: '2026-02-01T00:00:00' }],
                        total: 120,
                        truncated: true,
                        limit: 50,
                    },
                }
            }
            return { status: true }
        })
        const wrapper = mount(UserSessionsDialog, {
            props: { visible: false, user },
            ...mountOptions,
        })

        await wrapper.setProps({ visible: true })
        await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledWith('/api/admin/users/user-1/sessions'), { timeout: 5000 })

        expect(wrapper.text()).toContain('仅显示最近 50 条活跃会话，共 120 条')
        const link = wrapper.find('.user-sessions__logs-link')
        expect(link.exists()).toBe(true)
        expect(link.attributes('href')).toContain('/admin/logs')
        expect(link.attributes('href')).toContain('userId=user-1')
    })

    it('目标为当前登录用户时禁用「撤销所有会话」并说明（阶段 28 M2.1）', async () => {
        sessionState.value = { data: { session: { id: 'session-self' }, user: { id: 'user-1' } } }
        const wrapper = mount(UserSessionsDialog, {
            props: { visible: false, user },
            ...mountOptions,
        })

        await wrapper.setProps({ visible: true })
        await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledWith('/api/admin/users/user-1/sessions'), { timeout: 5000 })

        const revokeAll = findButtonByText(wrapper, '撤销所有会话')
        expect(revokeAll!.attributes('disabled')).toBeDefined()
        expect(wrapper.text()).toContain('不能在此撤销自己的全部会话')

        await revokeAll!.trigger('click')
        await wrapper.vm.$nextTick()
        expect(confirmOpen).not.toHaveBeenCalled()
        expect(fetchMock).not.toHaveBeenCalledWith('/api/admin/users/user-1/revoke-sessions', { method: 'POST' })
    })

    it('其他用户的「撤销所有会话」不受当前用户限制影响', async () => {
        sessionState.value = { data: { session: { id: 'session-self' }, user: { id: 'admin-1' } } }
        const wrapper = mount(UserSessionsDialog, {
            props: { visible: false, user },
            ...mountOptions,
        })

        await wrapper.setProps({ visible: true })
        await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledWith('/api/admin/users/user-1/sessions'), { timeout: 5000 })

        const revokeAll = findButtonByText(wrapper, '撤销所有会话')
        expect(revokeAll!.attributes('disabled')).toBeUndefined()
        expect(wrapper.text()).not.toContain('不能在此撤销自己的全部会话')
    })

    it('多标签页下客户端会话 ID 未同步时单条撤销仍可发起，由服务端 409 兜底（阶段 28 M2.3）', async () => {
        sessionState.value = { data: { session: { id: 'stale-session-id' }, user: { id: 'admin-1' } } }
        fetchMock.mockImplementation(async (url: string) => {
            if (String(url).includes('/trusted-devices')) {
                return { data: { devices: [] } }
            }
            if (String(url).endsWith('/sessions')) {
                return {
                    status: true,
                    data: {
                        sessions: [{ id: 'session-server', createdAt: '2026-01-01T00:00:00', expiresAt: '2026-02-01T00:00:00' }],
                    },
                }
            }
            return { status: true }
        })
        const wrapper = mount(UserSessionsDialog, {
            props: { visible: false, user },
            ...mountOptions,
        })

        await wrapper.setProps({ visible: true })
        await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledWith('/api/admin/users/user-1/sessions'), { timeout: 5000 })

        const revokeButton = wrapper.findAll('button').find((button) => button.text().trim() === '撤销')
        expect(revokeButton!.attributes('disabled')).toBeUndefined()
    })

    it('撤销单个会话失败时弹出错误提示且不误报成功', async () => {
        fetchMock.mockImplementation(async (url: string) => {
            if (String(url).includes('/trusted-devices')) {
                return { data: { devices: [] } }
            }
            if (String(url).endsWith('/sessions')) {
                return { status: true, data: { sessions: [{ id: 'session-1', createdAt: '2026-01-01T00:00:00', expiresAt: '2026-02-01T00:00:00' }] } }
            }
            if (String(url).includes('/revoke')) {
                throw new Error('会话不存在')
            }
            return { status: true }
        })
        const wrapper = mount(UserSessionsDialog, {
            props: { visible: false, user },
            ...mountOptions,
        })

        await wrapper.setProps({ visible: true })
        await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledWith('/api/admin/users/user-1/sessions'), { timeout: 5000 })
        const revokeButton = wrapper.findAll('button').find((button) => button.text().trim() === '撤销')
        expect(revokeButton).toBeTruthy()
        await revokeButton!.trigger('click')
        await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledWith('/api/admin/sessions/session-1/revoke', { method: 'POST' }), { timeout: 5000 })

        expect(toast.danger).toHaveBeenCalledWith(expect.objectContaining({ description: '会话不存在' }))
        expect(toast.success).not.toHaveBeenCalled()
    })

    it('撤销全部会话失败时弹出错误提示且不关闭对话框', async () => {
        fetchMock.mockImplementation(async (url: string) => {
            if (String(url).endsWith('/revoke-sessions')) {
                throw new Error('无权限撤销')
            }
            if (String(url).includes('/trusted-devices')) {
                return { data: { devices: [] } }
            }
            return { status: true }
        })
        const wrapper = mount(UserSessionsDialog, {
            props: { visible: false, user },
            ...mountOptions,
        })

        await wrapper.setProps({ visible: true })
        await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledWith('/api/admin/users/user-1/sessions'), { timeout: 5000 })
        await findButtonByText(wrapper, '撤销所有会话')!.trigger('click')
        await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledWith('/api/admin/users/user-1/revoke-sessions', { method: 'POST' }), { timeout: 5000 })

        expect(toast.danger).toHaveBeenCalledWith(expect.objectContaining({ description: '无权限撤销' }))
        expect(toast.success).not.toHaveBeenCalled()
        expect(wrapper.emitted('update:visible')).toBeUndefined()
    })
})
