import { flushPromises, mount } from '@vue/test-utils'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { defineComponent, ref, computed } from 'vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import SsoProvidersPage from '@/pages/admin/sso/providers.vue'
import { useI18nText } from '@/tests/mocks/i18n-text'

/**
 * 阶段 27 M4.2：Admin SSO 提供商页的分页 / 排序契约。
 *
 * 与用户页、OAuth 应用页同一口径：排序事件换算为 1 / -1，空排序被忽略；
 * 可排序列的 accessor 必须是受控常量，避免当前页被客户端二次排序。
 */

mockNuxtImport('useI18n', () => () => ({ t: useI18nText(), locale: { value: 'zh-CN' } }))
mockNuxtImport('useHead', () => vi.fn())

vi.mock('@/composables/utils/use-page-meta', () => ({ usePageMeta: vi.fn() }))
vi.mock('@/composables/use-locale-date', () => ({
    useLocaleDate: () => ({
        formatDateTimeShort: (value: string) => value,
        formatRelativeTime: () => '刚刚',
    }),
}))
vi.mock('caomei-ui', async (importOriginal) => {
    const actual = await importOriginal<typeof import('caomei-ui')>()
    return {
        ...actual,
        useConfirm: () => ({ open: vi.fn(async () => true) }),
    }
})

const spies = vi.hoisted(() => ({
    onPage: vi.fn(),
    onSort: vi.fn(),
    onRowsChange: vi.fn(),
    onSearch: vi.fn(),
    refreshProviders: vi.fn(),
    handleRefreshProviders: vi.fn(),
    deleteProvider: vi.fn(),
    toggleProviderStatus: vi.fn(),
}))

const holder = vi.hoisted(() => ({
    providers: null as unknown as { value: Array<Record<string, unknown>> },
}))

vi.mock('@/composables/admin/use-sso-providers', async () => {
    const providers = ref<Array<Record<string, unknown>>>([])
    holder.providers = providers
    return {
        useSsoProviders: () => ({
            providers,
            loading: ref(false),
            total: computed(() => providers.value.length),
            page: ref(0),
            pageSize: ref(10),
            sortField: ref('createdAt'),
            sortOrder: ref('desc'),
            searchQuery: ref(''),
            typeFilter: ref(''),
            statusFilter: ref(''),
            refreshProviders: spies.refreshProviders,
            handleRefreshProviders: spies.handleRefreshProviders,
            deleteProvider: spies.deleteProvider,
            toggleProviderStatus: spies.toggleProviderStatus,
            onPage: spies.onPage,
            onRowsChange: spies.onRowsChange,
            onSort: spies.onSort,
            onSearch: spies.onSearch,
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
            AdminSsoCreateProviderDialog: true,
            AdminSsoProviderDetailDialog: true,
            NuxtLink: { props: ['to'], template: '<a :href="to"><slot /></a>' },
        },
    },
}

function mountPage() {
    return mount(SsoProvidersPage, mountOptions)
}

describe('Admin SSO 提供商页交互', () => {
    beforeEach(() => {
        holder.providers.value = [
            { id: 'p1', name: '企业 IdP', providerId: 'corp', type: 'oidc', enabled: true, createdAt: '2026-01-01', domain: 'example.com', issuer: 'https://idp.example.com' },
            { id: 'p2', name: '备用 SAML', providerId: 'saml', type: 'saml', enabled: false, createdAt: '2026-01-02', domain: 'example.com', issuer: 'https://saml.example.com' },
        ]
        vi.clearAllMocks()
    })

    it('渲染提供商行并展示名称', async () => {
        const wrapper = mountPage()
        await flushPromises()

        expect(wrapper.text()).toContain('企业 IdP')
        expect(wrapper.text()).toContain('备用 SAML')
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
        await table.vm.$emit('sort', { sortField: 'createdAt', sortOrder: 'asc' })
        await table.vm.$emit('sort', { sortField: 'createdAt', sortOrder: '' })

        expect(spies.onSort).toHaveBeenCalledTimes(1)
        expect(spies.onSort).toHaveBeenCalledWith({ sortField: 'createdAt', sortOrder: 1 })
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
            const first = column.accessor!({ id: 'p1', name: '企业 IdP', createdAt: '2026-01-01' })
            const second = column.accessor!({ id: 'p2', name: '备用 SAML', createdAt: '2025-01-01' })
            expect(first, `${column.key} accessor 仍按字段排序`).toBe(second)
        }
    })

    it('每页条数变更转发给 composable', async () => {
        const wrapper = mountPage()
        await flushPromises()

        await wrapper.findComponent(DataTableStub).vm.$emit('update:rows', 25)

        expect(spies.onRowsChange).toHaveBeenCalledWith(25)
    })
})
