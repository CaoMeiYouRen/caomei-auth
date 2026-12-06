import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick, ref } from 'vue'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import TrendChart from '@/components/admin/logs/trend-chart.vue'
import { useI18nText } from '@/tests/mocks/i18n-text'

const localeRef = ref('zh-CN')
mockNuxtImport('useI18n', () => () => ({ t: useI18nText(), locale: localeRef }))

const runtime = vi.hoisted(() => ({ ensure: vi.fn(() => Promise.resolve()) }))
vi.mock('@/components/admin/logs/trend-chart-runtime', () => ({
    ensureTrendChartRuntime: runtime.ensure,
}))

/* 图表内核注入：单测只验证 kernel 形态，不加载真实 ECharts */
const vchart = vi.hoisted(() => ({ name: 'EChartsStub' }))
vi.mock('vue-echarts', () => ({ default: vchart }))
vi.mock('vue-echarts/style.css', () => ({}))

const isDark = ref(false)
vi.mock('@/composables/use-app-theme', () => ({
    useAppTheme: () => ({ isDark, toggle: vi.fn() }),
}))

const isDemoMode = ref(false)
vi.mock('@/composables/use-demo-mode', () => ({
    useDemoMode: () => ({ isDemoMode }),
}))

interface ChartOption {
    animation: boolean
    xAxis: { data: string[] }
    series: Array<{ data: number[] }>
}

const ChartStub = {
    name: 'CaomeiChart',
    props: ['option', 'height', 'label', 'kernel'],
    template: '<div class="chart-stub" />',
}

function lastOption(wrapper: ReturnType<typeof mount>): ChartOption {
    const chart = wrapper.findComponent(ChartStub)
    return chart.props('option') as ChartOption
}

enableAutoUnmount(afterEach)

function mountChart(trendData: Array<{ date: string, count: number }> = []) {
    return mount(TrendChart, {
        props: { trendData },
        global: { stubs: { CaomeiChart: ChartStub } },
    })
}

async function mountReady(trendData: Array<{ date: string, count: number }> = []) {
    const wrapper = mountChart(trendData)
    await flushPromises()
    return wrapper
}

describe('TrendChart', () => {
    beforeEach(() => {
        runtime.ensure.mockClear()
        isDark.value = false
        isDemoMode.value = false
        localeRef.value = 'zh-CN'
        /* happy-dom 默认没有 matchMedia；组件用它判断减少动态偏好 */
        vi.stubGlobal('matchMedia', vi.fn(() => ({
            matches: false,
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
        })))
    })

    it('maps trend data to labels and counts', async () => {
        const wrapper = await mountReady([
            { date: '2026-06-01', count: 3 },
            { date: '2026-06-02', count: 5 },
        ])

        expect(runtime.ensure).toHaveBeenCalledTimes(1)
        expect(lastOption(wrapper).xAxis.data).toEqual(['2026-06-01', '2026-06-02'])
        expect(lastOption(wrapper).series[0]?.data).toEqual([3, 5])
    })

    it('injects the vue-echarts kernel for browser bundles', async () => {
        const wrapper = await mountReady([{ date: '2026-06-01', count: 1 }])

        expect(wrapper.findComponent(ChartStub).props('kernel')).toEqual({ VChart: vchart })
    })

    it('renders empty labels outside demo mode', async () => {
        const wrapper = await mountReady([])

        expect(lastOption(wrapper).xAxis.data).toEqual([])
        expect(lastOption(wrapper).series[0]?.data).toEqual([])
    })

    it('generates a stable 7-point demo series and reuses it on theme change', async () => {
        isDemoMode.value = true
        const wrapper = await mountReady([])

        const labels = lastOption(wrapper).xAxis.data
        const data = lastOption(wrapper).series[0]?.data
        expect(labels).toHaveLength(7)
        expect(data).toHaveLength(7)

        isDark.value = true
        await nextTick()
        await nextTick()
        await flushPromises()

        expect(lastOption(wrapper).xAxis.data).toEqual(labels)
        expect(lastOption(wrapper).series[0]?.data).toEqual(data)
    })

    it('rebuilds demo labels in the active locale', async () => {
        isDemoMode.value = true
        const wrapper = await mountReady([])

        const zhLabels = lastOption(wrapper).xAxis.data
        expect(zhLabels[0]).toMatch(/月/u)

        localeRef.value = 'en-US'
        await nextTick()
        await flushPromises()

        const enLabels = lastOption(wrapper).xAxis.data
        expect(enLabels[0]).toMatch(/^[A-Z][a-z]{2} \d{1,2}$/u)
    })

    it('disables animation when reduced motion is preferred', async () => {
        vi.stubGlobal('matchMedia', vi.fn(() => ({
            matches: true,
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
        })))

        const wrapper = await mountReady([{ date: '2026-06-01', count: 1 }])

        expect(lastOption(wrapper).animation).toBe(false)
    })

    it('keeps a placeholder until the runtime is registered', () => {
        const wrapper = mountChart([{ date: '2026-06-01', count: 1 }])

        expect(wrapper.find('.chart-stub').exists()).toBe(false)
        expect(wrapper.find('.chart-placeholder').exists()).toBe(true)
    })

    it('does not mount the chart when the runtime fails to load', async () => {
        runtime.ensure.mockRejectedValueOnce(new Error('boom'))
        vi.spyOn(console, 'error').mockReturnValue(undefined)

        const wrapper = await mountReady([{ date: '2026-06-01', count: 1 }])

        expect(wrapper.find('.chart-stub').exists()).toBe(false)
        expect(wrapper.find('.chart-placeholder').exists()).toBe(true)
    })
})
