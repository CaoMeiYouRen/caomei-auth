<template>
    <div class="trend-chart">
        <div class="section-header">
            <h2 id="trend-chart-title" class="section-title">
                {{ t('admin.logs.trend.title') }}
            </h2>
        </div>
        <div class="chart-container">
            <CaomeiChart
                v-if="ready"
                class="chart-canvas"
                :kernel="chartKernel"
                :option="option"
                height="400px"
                role="img"
                aria-labelledby="trend-chart-title"
            />
            <div
                v-else
                class="chart-canvas chart-placeholder"
                aria-hidden="true"
            />
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import dayjs from 'dayjs'
import VChart from 'vue-echarts'
import 'vue-echarts/style.css'
import { useAppTheme } from '@/composables/use-app-theme'
import { formatDate } from '@/utils/shared/date'
import { useDemoMode } from '@/composables/use-demo-mode'
import type { ChartKernel } from 'caomei-ui'
import type { AdminLogTrendPoint } from '@/types/admin'
import { buildTrendChartOption, type TrendChartTokens } from './trend-chart-option'
import { ensureTrendChartRuntime } from './trend-chart-runtime'

/** caomei-ui 1.6.0 起图表内核改为运行期说明符，浏览器打包场景需由消费方注入 */
const chartKernel: ChartKernel = { VChart }

const props = defineProps<{
    trendData: AdminLogTrendPoint[]
}>()

const { t, locale } = useI18n()
const { isDark } = useAppTheme()
const { isDemoMode } = useDemoMode()

/** ECharts 内核按需注册完成前不挂载图表，避免空容器先渲染一帧 */
const ready = ref(false)
const reduceMotion = ref(false)
/** Demo 示例数据只生成一次，主题切换 / 重绘不换曲线 */
let demoSeries: { labels: string[], data: number[] } | null = null
let mediaQuery: MediaQueryList | null = null
let onMediaChange: ((event: MediaQueryListEvent) => void) | null = null

/** 读取 Admin 语义 token；SSR / 未挂载时回退到浅色值 */
function readToken(name: string, fallback: string) {
    if (typeof window === 'undefined') {
        return fallback
    }
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
}

function readTokens(): TrendChartTokens {
    return {
        text: readToken('--admin-text', isDark.value ? '#ffffff' : '#2d3748'),
        muted: readToken('--admin-muted', isDark.value ? '#a1a1aa' : '#718096'),
        grid: readToken('--admin-border', isDark.value ? '#374151' : '#e2e8f0'),
        series: readToken('--color-blue', '#4285f4'),
        seriesDark: readToken('--color-blue-dark', '#2563eb'),
        seriesFill: readToken('--color-blue-light-alpha', 'rgba(66, 133, 244, 0.1)'),
    }
}

const tokens = ref<TrendChartTokens>(readTokens())

function prefersReducedMotion() {
    return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function buildLabelsAndData() {
    // 如果没有数据且处于 Demo 模式，生成最近 7 天的示例数据用于展示
    if ((!props.trendData || props.trendData.length === 0) && isDemoMode.value) {
        if (!demoSeries) {
            const labels: string[] = []
            const data: number[] = []
            /* 用 Intl 而不是 dayjs 的 locale 化 token：dayjs 全局 locale 固定为 zh-cn，`MMM D` 会渲染成「11月 15」 */
            const dayFormatter = new Intl.DateTimeFormat(locale.value, { month: 'short', day: 'numeric' })

            for (let i = 6; i >= 0; i--) {
                labels.push(dayFormatter.format(dayjs().subtract(i, 'day').toDate()))
                data.push(Math.floor(Math.random() * 10) + 1)
            }
            demoSeries = { labels, data }
        }

        return demoSeries
    }

    return {
        labels: (props.trendData || []).map((item) => formatDate(item.date)),
        data: (props.trendData || []).map((item) => item.count),
    }
}

const option = computed(() => {
    const { labels, data } = buildLabelsAndData()
    return buildTrendChartOption({
        labels,
        data,
        tokens: tokens.value,
        translate: t,
        reduceMotion: reduceMotion.value,
    })
})

function refreshTokens() {
    tokens.value = readTokens()
}

/* 主题切换后重算 token 颜色（暗色 / 浅色 token 在根元素上切换，需等 DOM 类名落定） */
watch(isDark, () => {
    nextTick(refreshTokens)
})

/* 语言切换后重算 Demo 标签与轴 / 图例文案 */
watch(locale, () => {
    demoSeries = null
})

onMounted(async () => {
    reduceMotion.value = prefersReducedMotion()
    mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    onMediaChange = (event) => {
        reduceMotion.value = event.matches
    }
    if (typeof mediaQuery.addEventListener === 'function') {
        mediaQuery.addEventListener('change', onMediaChange)
    } else {
        mediaQuery.addListener?.(onMediaChange)
    }
    refreshTokens()

    try {
        await ensureTrendChartRuntime()
        ready.value = true
    } catch (error) {
        console.error('Failed to load trend chart runtime:', error)
    }
})

onBeforeUnmount(() => {
    if (mediaQuery && onMediaChange) {
        if (typeof mediaQuery.removeEventListener === 'function') {
            mediaQuery.removeEventListener('change', onMediaChange)
        } else {
            /* 旧 Safari（< 14）只有 addListener / removeListener */
            mediaQuery.removeListener?.(onMediaChange)
        }
    }
})
</script>

<style lang="scss" scoped>
.trend-chart {
    margin-bottom: 2rem;
    overflow: hidden;
    background: var(--admin-surface);
    border-radius: 12px;
    box-shadow: var(--admin-shadow);
}

.section-header {
    padding: 1.5rem 2rem;
    background: var(--admin-surface-muted);
    border-bottom: 1px solid var(--admin-border);
}

.section-title {
    margin: 0;
    font-size: $font-size-2xl;
    font-weight: 600;
    color: var(--color-primary);
}

.chart-container {
    padding: 2rem;
    background: var(--admin-surface);

    .chart-canvas {
        width: 100%;
        padding: 1rem;
        background: var(--admin-surface);
        border-radius: 8px;
    }

    .chart-placeholder {
        height: 400px;
    }
}
</style>
