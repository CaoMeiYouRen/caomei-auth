import { beforeEach, describe, expect, it, vi } from 'vitest'

const core = vi.hoisted(() => ({ use: vi.fn() }))

vi.mock('echarts/core', () => core)
vi.mock('echarts/charts', () => ({ LineChart: Symbol('LineChart') }))
vi.mock('echarts/components', () => ({
    GridComponent: Symbol('GridComponent'),
    TooltipComponent: Symbol('TooltipComponent'),
    LegendComponent: Symbol('LegendComponent'),
}))
vi.mock('echarts/renderers', () => ({ CanvasRenderer: Symbol('CanvasRenderer') }))

describe('ensureTrendChartRuntime', () => {
    beforeEach(() => {
        vi.resetModules()
        core.use.mockReset()
    })

    it('并发调用只注册一次模块', async () => {
        const { ensureTrendChartRuntime } = await import('@/components/admin/logs/trend-chart-runtime')

        await Promise.all([ensureTrendChartRuntime(), ensureTrendChartRuntime()])

        expect(core.use).toHaveBeenCalledTimes(1)
    })

    it('注册失败不缓存，下一次调用可重试成功', async () => {
        core.use.mockImplementationOnce(() => {
            throw new Error('boom')
        })
        const { ensureTrendChartRuntime } = await import('@/components/admin/logs/trend-chart-runtime')

        await expect(ensureTrendChartRuntime()).rejects.toThrow('boom')
        await expect(ensureTrendChartRuntime()).resolves.toBeUndefined()
        expect(core.use).toHaveBeenCalledTimes(2)
    })
})
