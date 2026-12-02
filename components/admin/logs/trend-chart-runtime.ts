/**
 * 趋势图 ECharts 运行时注册（阶段 26 M2.3）。
 *
 * 按需注册折线图所需模块，避免 `echarts` 整包进入产物；`CaomeiChart` 通过
 * `vue-echarts` 惰性加载内核，注册只需在组件挂载前完成一次。
 */

let registration: Promise<void> | null = null

export function ensureTrendChartRuntime(): Promise<void> {
    if (!registration) {
        registration = registerTrendChartRuntime().catch((error) => {
            /* 失败不缓存：下次挂载可重试，避免一次网络 / chunk 抖动让页面永久空置 */
            registration = null
            throw error
        })
    }
    return registration
}

async function registerTrendChartRuntime(): Promise<void> {
    const [core, charts, components, renderers] = await Promise.all([
        import('echarts/core'),
        import('echarts/charts'),
        import('echarts/components'),
        import('echarts/renderers'),
    ])

    core.use([
        charts.LineChart,
        components.GridComponent,
        components.TooltipComponent,
        components.LegendComponent,
        renderers.CanvasRenderer,
    ])
}
