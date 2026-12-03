import { flushPromises, mount } from '@vue/test-utils'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { defineComponent } from 'vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ApplicationsPage from '@/pages/admin/oauth/applications.vue'
import { useI18nText } from '@/tests/mocks/i18n-text'

/**
 * 阶段 22 M3.1：Admin OAuth 应用页交互深度（分页 / 排序换算、新建入口、列表渲染）。
 *
 * `CaomeiDataTable` 用功能桩驱动事件；其余组件走真实实现，让页面 setup 与模板逻辑
 * 真实执行并计入 `pages` 覆盖率分母（M3.2 的守卫要求两页都有执行语句）。
 */

mockNuxtImport('useI18n', () => () => ({ t: useI18nText(), locale: { value: 'zh-CN' } }))

vi.mock('@/composables/utils/use-page-meta', () => ({ usePageMeta: vi.fn() }))

vi.mock('@/composables/utils/use-locale-date', () => ({
    useLocaleDate: () => ({ formatDateTimeShort: (value: string) => value }),
}))

const spies = vi.hoisted(() => ({
    onPage: vi.fn(),
    onSort: vi.fn(),
    onRowsChange: vi.fn(),
    openCreateDialog: vi.fn(),
    handleRefreshApplications: vi.fn(),
    onSearchInput: vi.fn(),
    confirmDelete: vi.fn(),
    editApplication: vi.fn(),
    toggleApplicationStatus: vi.fn(),
}))

const holder = vi.hoisted(() => ({
    applications: null as unknown as { value: Array<Record<string, unknown>> },
    page: null as unknown as { value: number },
    sortField: null as unknown as { value: string },
}))

vi.mock('@/composables/admin/use-application-management', async () => {
    const { ref, computed } = await import('vue')
    const applications = ref<Array<Record<string, unknown>>>([])
    const page = ref(0)
    holder.applications = applications
    holder.page = page
    holder.sortField = ref('createdAt')
    return {
        useApplicationManagement: () => ({
            loading: ref(false),
            applications,
            total: computed(() => applications.value.length),
            page,
            pageSize: ref(10),
            sortField: holder.sortField,
            sortOrder: ref('desc'),
            searchQuery: ref(''),
            handleRefreshApplications: spies.handleRefreshApplications,
            toggleApplicationStatus: spies.toggleApplicationStatus,
            onPage: spies.onPage,
            onRowsChange: spies.onRowsChange,
            onSort: spies.onSort,
            showCreateDialog: ref(false),
            showSecretDialog: ref(false),
            showApiDocsDialog: ref(false),
            editingApplication: ref(null),
            newApplication: ref(null),
            openCreateDialog: spies.openCreateDialog,
            editApplication: spies.editApplication,
            confirmDelete: spies.confirmDelete,
            onApplicationCreated: vi.fn(),
            onApplicationUpdated: vi.fn(),
            onSearchInput: spies.onSearchInput,
        }),
    }
})

const DataTableStub = defineComponent({
    name: 'CaomeiDataTable',
    props: {
        data: { type: Array, default: () => [] },
        columns: { type: Array, default: () => [] },
    },
    emits: ['page', 'sort', 'update:rows'],
    template: `
        <div class="data-table-stub">
            <div v-for="row in data" :key="row.id" class="stub-row">
                <slot name="cell-name" :row="row">{{ row.name }}</slot>
            </div>
        </div>
    `,
})

const mountOptions = {
    global: {
        stubs: {
            CaomeiDataTable: DataTableStub,
            CreateApplicationDialog: true,
            ApplicationSecretDialog: true,
            ApiDocsDialog: true,
            NuxtLink: { props: ['to'], template: '<a :href="to"><slot /></a>' },
        },
    },
}

function mountPage() {
    return mount(ApplicationsPage, mountOptions)
}

describe('Admin OAuth 应用页交互', () => {
    beforeEach(() => {
        holder.applications.value = [
            { id: 'c1', name: '视觉测试应用', clientId: 'client-1', scope: 'openid profile', disabled: false, createdAt: '2026-01-01' },
            { id: 'c2', name: '第二应用', clientId: 'client-2', scope: 'openid', disabled: true, createdAt: '2026-01-02' },
        ]
        vi.clearAllMocks()
    })

    it('渲染应用行并展示应用名', async () => {
        const wrapper = mountPage()
        await flushPromises()

        expect(wrapper.text()).toContain('视觉测试应用')
        expect(wrapper.text()).toContain('第二应用')
    })

    it('含 fragment 回调的应用展示警示标记', async () => {
        holder.applications.value = [
            { id: 'c1', name: '待迁移应用', clientId: 'client-1', redirectUriFragmentCount: 2, createdAt: '2026-01-01' },
            { id: 'c2', name: '正常应用', clientId: 'client-2', redirectUriFragmentCount: 0, createdAt: '2026-01-02' },
        ]
        const wrapper = mountPage()
        await flushPromises()

        const warnings = wrapper.findAll('.application-fragment-warning')
        expect(warnings).toHaveLength(1)
        expect(warnings[0]!.text()).toContain('2')
    })

    it('分页事件换算为 0 基页码并透传每页条数', async () => {
        const wrapper = mountPage()
        await flushPromises()

        await wrapper.findComponent(DataTableStub).vm.$emit('page', { first: 10, rows: 10 })

        expect(spies.onPage).toHaveBeenCalledWith({ page: 1, rows: 10 })
    })

    it('排序事件把 asc / desc 换算为 1 / -1，空排序被忽略', async () => {
        const wrapper = mountPage()
        await flushPromises()

        const table = wrapper.findComponent(DataTableStub)
        await table.vm.$emit('sort', { sortField: 'name', sortOrder: 'asc' })
        await table.vm.$emit('sort', { sortField: 'name', sortOrder: '' })

        expect(spies.onSort).toHaveBeenCalledTimes(1)
        expect(spies.onSort).toHaveBeenCalledWith({ sortField: 'name', sortOrder: 1 })
    })

    it('可排序列使用受控常量 accessor，当前页不会被客户端二次排序', async () => {
        const wrapper = mountPage()
        await flushPromises()

        const columns = wrapper.findComponent(DataTableStub).props('columns') as Array<{
            key: string
            sortable?: boolean
            accessor?: (row: Record<string, unknown>) => unknown
        }>
        const sortableColumns = columns.filter((column) => column.sortable)
        expect(sortableColumns.length).toBeGreaterThan(0)

        for (const column of sortableColumns) {
            expect(column.accessor, `${column.key} 缺少受控 accessor`).toBeTypeOf('function')
            const first = column.accessor!({ id: 'c1', name: '视觉测试应用', createdAt: '2026-01-01', disabled: false })
            const second = column.accessor!({ id: 'c2', name: '第二应用', createdAt: '2025-01-01', disabled: true })
            expect(first, `${column.key} accessor 仍按字段排序`).toBe(second)
        }
    })

    it('每页条数变更转发给 composable', async () => {
        const wrapper = mountPage()
        await flushPromises()

        await wrapper.findComponent(DataTableStub).vm.$emit('update:rows', 25)

        expect(spies.onRowsChange).toHaveBeenCalledWith(25)
    })

    it('「创建应用」按钮调用 openCreateDialog', async () => {
        const wrapper = mountPage()
        await flushPromises()

        const createButton = wrapper.findAll('button').find((button) => button.text().includes('创建应用'))
        expect(createButton, '未找到创建应用按钮').toBeTruthy()
        await createButton!.trigger('click')

        expect(spies.openCreateDialog).toHaveBeenCalledTimes(1)
    })
})
