import type { ChartOption } from 'caomei-ui'

/**
 * 趋势图 ECharts option 适配（阶段 26 M2.1）。
 *
 * 只做「数据 + 主题 token + 文案」到 option 的映射，不接触 DOM / 组件生命周期，
 * 便于单测覆盖轴、图例、tooltip 与空态；组件层只负责取 token 与渲染。
 */

export interface TrendChartTokens {
    text: string
    muted: string
    grid: string
    series: string
    seriesDark: string
    seriesFill: string
}

type Translate = (key: string, params?: Record<string, unknown>) => string

export interface TrendChartOptionInput {
    labels: string[]
    data: number[]
    tokens: TrendChartTokens
    translate: Translate
    /** 系统偏好减少动态时为 true：关闭动画，同时保证截图 / 断言可复算 */
    reduceMotion: boolean
}

interface TooltipAxisParams {
    axisValueLabel?: string
    value?: unknown
}

export function buildTrendChartOption(input: TrendChartOptionInput): ChartOption {
    const { labels, data, tokens, translate: t, reduceMotion } = input
    const seriesName = t('admin.logs.trend.series')

    return {
        animation: !reduceMotion,
        animationDuration: reduceMotion ? 0 : 800,
        animationEasing: 'quarticInOut',
        color: [tokens.series],
        grid: {
            left: 8,
            right: 16,
            top: 48,
            /* 给 x 轴刻度 + `nameGap` 标题留空间；bottom 过小会把「日期」裁出画布 */
            bottom: 48,
            containLabel: true,
        },
        legend: {
            top: 0,
            icon: 'circle',
            itemWidth: 8,
            itemHeight: 8,
            itemGap: 16,
            textStyle: {
                color: tokens.text,
                fontSize: 12,
                fontWeight: 500,
            },
            data: [seriesName],
        },
        tooltip: {
            trigger: 'axis',
            axisPointer: {
                type: 'line',
                lineStyle: { color: tokens.grid },
            },
            backgroundColor: 'rgba(45, 55, 72, 0.9)',
            borderColor: tokens.grid,
            borderWidth: 1,
            padding: 12,
            textStyle: {
                color: '#ffffff',
                fontSize: 12,
            },
            formatter: (params: unknown) => {
                const point = (Array.isArray(params) ? params[0] : params) as TooltipAxisParams | undefined
                const date = point?.axisValueLabel ?? ''
                const raw = point?.value
                const count = typeof raw === 'number' ? raw : Number(raw ?? 0)
                return `${t('admin.logs.trend.tooltipDate', { date })}<br/>${t('admin.logs.trend.tooltipValue', { count })}`
            },
        },
        xAxis: {
            type: 'category',
            data: labels,
            name: t('admin.logs.trend.axisDate'),
            nameLocation: 'middle',
            nameGap: 24,
            nameTextStyle: {
                color: tokens.text,
                fontSize: 12,
                fontWeight: 500,
            },
            axisLabel: {
                color: tokens.muted,
                fontSize: 11,
                hideOverlap: true,
            },
            axisLine: {
                lineStyle: { color: tokens.grid },
            },
            /* 与迁移前的 chart.js 网格保持一致：x 轴也画纵向网格线 */
            splitLine: {
                show: true,
                lineStyle: { color: tokens.grid },
            },
        },
        yAxis: {
            type: 'value',
            min: 0,
            minInterval: 1,
            name: t('admin.logs.trend.axisCount'),
            nameTextStyle: {
                color: tokens.text,
                fontSize: 12,
                fontWeight: 500,
            },
            axisLabel: {
                color: tokens.muted,
                fontSize: 11,
                formatter: (value: number) => (Number.isInteger(value) ? String(value) : ''),
            },
            splitLine: {
                lineStyle: { color: tokens.grid },
            },
        },
        series: [
            {
                name: seriesName,
                type: 'line',
                data,
                smooth: true,
                symbol: 'circle',
                symbolSize: 8,
                lineStyle: {
                    width: 2,
                    color: tokens.series,
                },
                itemStyle: {
                    color: tokens.series,
                    borderColor: tokens.seriesDark,
                    borderWidth: 2,
                },
                areaStyle: {
                    color: tokens.seriesFill,
                },
                emphasis: {
                    scale: 1.2,
                },
            },
        ],
    }
}
