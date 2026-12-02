import { describe, expect, it } from 'vitest'
import { buildTrendChartOption, type TrendChartTokens } from '@/components/admin/logs/trend-chart-option'

/**
 * 趋势图 option 适配（阶段 26 M2.1）：只验证映射结果，不依赖 ECharts 运行时。
 */
const TOKENS: TrendChartTokens = {
    text: '#111111',
    muted: '#666666',
    grid: '#eeeeee',
    series: '#4285f4',
    seriesDark: '#2563eb',
    seriesFill: 'rgba(66, 133, 244, 0.1)',
}

const messages: Record<string, string> = {
    'admin.logs.trend.series': '登录次数',
    'admin.logs.trend.axisDate': '日期',
    'admin.logs.trend.axisCount': '登录次数',
    'admin.logs.trend.tooltipDate': '日期: {date}',
    'admin.logs.trend.tooltipValue': '登录次数: {count}',
}

const translate = (key: string, params?: Record<string, unknown>) => {
    const template = messages[key] ?? key
    return params
        ? template.replace(/\{(\w+)\}/gu, (_match, name: string) => String(params[name] ?? ''))
        : template
}

interface OptionLike {
    animation: boolean
    animationDuration: number
    color: string[]
    legend: { data: string[] }
    tooltip: { formatter: (params: unknown) => string }
    xAxis: { data: string[], name: string, axisLabel: { color: string } }
    yAxis: {
        name: string
        axisLabel: { formatter: (value: number) => string }
        splitLine: { lineStyle: { color: string } }
    }
    series: Array<{
        data: number[]
        name: string
        type: string
        lineStyle: { color: string }
        itemStyle: { borderColor: string }
        areaStyle: { color: string }
    }>
}

function build(overrides: Partial<Parameters<typeof buildTrendChartOption>[0]> = {}): OptionLike {
    return buildTrendChartOption({
        labels: ['2026-06-01', '2026-06-02'],
        data: [3, 5],
        tokens: TOKENS,
        translate,
        reduceMotion: false,
        ...overrides,
    }) as OptionLike
}

describe('buildTrendChartOption', () => {
    it('映射标签、数据与系列名', () => {
        const option = build()

        expect(option.xAxis.data).toEqual(['2026-06-01', '2026-06-02'])
        expect(option.series[0]!.data).toEqual([3, 5])
        expect(option.series[0]!.name).toBe('登录次数')
        expect(option.series[0]!.type).toBe('line')
    })

    it('轴名与图例文案走 i18n', () => {
        const option = build()

        expect(option.xAxis.name).toBe('日期')
        expect(option.yAxis.name).toBe('登录次数')
        expect(option.legend.data).toEqual(['登录次数'])
    })

    it('y 轴只显示整数刻度', () => {
        const option = build()

        expect(option.yAxis.axisLabel.formatter(3)).toBe('3')
        expect(option.yAxis.axisLabel.formatter(3.5)).toBe('')
    })

    it('tooltip 输出日期与次数', () => {
        const option = build()

        const html = option.tooltip.formatter([{ axisValueLabel: '2026-06-01', value: 3 }])
        expect(html).toContain('日期: 2026-06-01')
        expect(html).toContain('登录次数: 3')
    })

    it('减少动态时关闭动画', () => {
        expect(build().animation).toBe(true)
        const reduced = build({ reduceMotion: true })
        expect(reduced.animation).toBe(false)
        expect(reduced.animationDuration).toBe(0)
    })

    it('颜色取自主题 token', () => {
        const option = build()

        expect(option.color).toEqual([TOKENS.series])
        expect(option.series[0]!.lineStyle.color).toBe(TOKENS.series)
        expect(option.series[0]!.itemStyle.borderColor).toBe(TOKENS.seriesDark)
        expect(option.series[0]!.areaStyle.color).toBe(TOKENS.seriesFill)
        expect(option.xAxis.axisLabel.color).toBe(TOKENS.muted)
        expect(option.yAxis.splitLine.lineStyle.color).toBe(TOKENS.grid)
    })

    it('空数据保留空数组，不注入占位点', () => {
        const option = build({ labels: [], data: [] })

        expect(option.xAxis.data).toEqual([])
        expect(option.series[0]!.data).toEqual([])
    })
})
