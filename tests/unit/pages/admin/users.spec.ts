import { flushPromises, mount } from '@vue/test-utils'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { defineComponent } from 'vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import UsersPage from '@/pages/admin/users.vue'
import { useI18nText } from '@/tests/mocks/i18n-text'

/**
 * 阶段 22 M3.1：Admin 用户页交互深度（表格选择跨页合并 / 分页排序换算 / 批量入口）。
 *
 * 只 stub `CaomeiDataTable`：它需要真实数据与视口才能交互，换成能按需 emit 的功能桩，
 * 其余组件走真实实现，页面 setup 逻辑（selection 合并、行对象重绑）因此被真实执行，
 * 会计入 `pages` 覆盖率分母（M3.2 的守卫依赖这一点）。
 */

mockNuxtImport('useI18n', () => () => ({ t: useI18nText(), locale: { value: 'zh-CN' } }))

vi.mock('@/composables/utils/use-page-meta', () => ({ usePageMeta: vi.fn() }))

interface Row { id: string, name: string, email: string, role: string, banned: boolean, createdAt: string }

const state = vi.hoisted(() => ({
    page: vi.fn(),
    sort: vi.fn(),
}))

/** composable mock 暴露出来的响应式状态，供用例断言（ref 由 mock 工厂在 vue 加载后创建） */
const holder = vi.hoisted(() => ({
    users: null as unknown as { value: Row[] },
    selectedUsers: null as unknown as { value: Row[] },
}))

vi.mock('@/composables/admin/use-user-management', async () => {
    const { ref, computed } = await import('vue')
    const users = ref<Row[]>([])
    const selectedUsers = ref<Row[]>([])
    holder.users = users
    holder.selectedUsers = selectedUsers
    return {
        useUserManagement: () => ({
            loading: ref(false),
            users,
            totalUsers: computed(() => users.value.length),
            pageSize: ref(10),
            currentPage: ref(0),
            searchQuery: ref(''),
            selectedRole: ref(null),
            selectedStatus: ref(null),
            selectedUsers,
            sortField: ref('createdAt'),
            sortOrder: ref('desc'),
            loadUsers: vi.fn(),
            debouncedSearch: vi.fn(),
            refreshUsers: vi.fn(),
            onPageChange: state.page,
            onRowsChange: vi.fn(),
            onSort: state.sort,
            unbanUser: vi.fn(),
            deleteUser: vi.fn(),
            showCreateDialog: ref(false),
            showBanDialog: ref(false),
            showSessionsDialog: ref(false),
            showDetailDialog: ref(false),
            currentUser: ref(null),
            batchMenuItems: [],
            openBanDialog: vi.fn(),
            openSessionsDialog: vi.fn(),
            openDetailDialog: vi.fn(),
            isCurrentUser: () => false,
            currentUserId: ref('admin-id'),
        }),
    }
})

vi.mock('@/composables/admin/use-user-table', async () => {
    const { ref } = await import('vue')
    return {
        useUserTable: () => ({
            roleOptions: ref([{ label: '管理员', value: 'admin' }]),
            statusOptions: ref([{ label: '已封禁', value: 'banned' }]),
            formatDate: (value: string) => value,
            getSortFieldLabel: (field: string) => field,
        }),
    }
})

const DataTableStub = defineComponent({
    name: 'CaomeiDataTable',
    props: {
        data: { type: Array, default: () => [] },
        columns: { type: Array, default: () => [] },
        selection: { type: Array, default: () => [] },
    },
    emits: ['update:selection', 'page', 'sort', 'update:rows'],
    template: '<div class="data-table-stub" />',
})

const mountOptions = {
    global: {
        stubs: {
            CaomeiDataTable: DataTableStub,
            CreateUserDialog: true,
            BanUserDialog: true,
            UserSessionsDialog: true,
            UserDetailDialog: true,
            NuxtLink: { props: ['to'], template: '<a :href="to"><slot /></a>' },
        },
    },
}

function mountPage() {
    return mount(UsersPage, mountOptions)
}

describe('Admin 用户页交互', () => {
    beforeEach(() => {
        holder.users.value = [
            { id: 'u1', name: '甲', email: 'a@example.com', role: 'user', banned: false, createdAt: '2026-01-01' },
            { id: 'u2', name: '乙', email: 'b@example.com', role: 'user', banned: true, createdAt: '2026-01-02' },
        ]
        holder.selectedUsers.value = []
        state.page.mockClear()
        state.sort.mockClear()
    })

    it('选择跨页合并：翻页后仍保留其它页的选中行', async () => {
        const wrapper = mountPage()
        await flushPromises()

        const table = wrapper.findComponent(DataTableStub)
        expect(table.exists()).toBe(true)

        /* 第一页选中 u1 */
        await table.vm.$emit('update:selection', [holder.users.value[0]])
        await flushPromises()
        expect(holder.selectedUsers.value.map((row) => row.id)).toEqual(['u1'])

        /* 翻到第二页：只带 u2，u1 必须保留 */
        holder.users.value = [{ id: 'u3', name: '丙', email: 'c@example.com', role: 'user', banned: false, createdAt: '2026-01-03' }]
        await flushPromises()
        const secondPage = wrapper.findAllComponents(DataTableStub)[0]!
        await secondPage.vm.$emit('update:selection', [holder.users.value[0]])
        await flushPromises()

        expect(holder.selectedUsers.value.map((row) => row.id)).toEqual(['u1', 'u3'])
    })

    it('分页事件换算为 0 基页码并透传每页条数', async () => {
        const wrapper = mountPage()
        await flushPromises()

        await wrapper.findComponent(DataTableStub).vm.$emit('page', { first: 20, rows: 10 })

        expect(state.page).toHaveBeenCalledWith({ page: 2, rows: 10 })
    })

    it('排序事件把 asc / desc 换算为 1 / -1，空排序被忽略', async () => {
        const wrapper = mountPage()
        await flushPromises()

        const table = wrapper.findComponent(DataTableStub)
        await table.vm.$emit('sort', { sortField: 'createdAt', sortOrder: 'asc' })
        await table.vm.$emit('sort', { sortField: 'createdAt', sortOrder: 'desc' })
        await table.vm.$emit('sort', { sortField: '', sortOrder: '' })

        expect(state.sort).toHaveBeenNthCalledWith(1, { sortField: 'createdAt', sortOrder: 1 })
        expect(state.sort).toHaveBeenNthCalledWith(2, { sortField: 'createdAt', sortOrder: -1 })
        expect(state.sort).toHaveBeenCalledTimes(2)
    })

    it('可排序列使用受控常量 accessor，当前页不会被客户端二次排序', async () => {
        const wrapper = mountPage()
        await flushPromises()

        const columns = wrapper.findComponent(DataTableStub).props('columns') as Array<{
            key: string
            sortable?: boolean
            accessor?: (row: Row) => unknown
        }>
        const sortableColumns = columns.filter((column) => column.sortable)
        expect(sortableColumns.length).toBeGreaterThan(0)

        for (const column of sortableColumns) {
            expect(column.accessor, `${column.key} 缺少受控 accessor`).toBeTypeOf('function')
            const first = column.accessor!({ id: 'u1', name: '甲', email: 'a@example.com', role: 'user', banned: false, createdAt: '2026-01-01' })
            const second = column.accessor!({ id: 'u2', name: '乙', email: 'b@example.com', role: 'admin', banned: true, createdAt: '2025-01-01' })
            expect(first, `${column.key} accessor 仍按字段排序`).toBe(second)
        }
    })

    it('有选中行时才出现批量操作入口', async () => {
        const wrapper = mountPage()
        await flushPromises()

        expect(wrapper.text()).not.toContain('批量')
        await wrapper.findComponent(DataTableStub).vm.$emit('update:selection', [holder.users.value[0]])
        await flushPromises()

        expect(wrapper.text()).toContain('批量')
    })
})
