import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * 图表 / 二维码实现归属守卫（阶段 26 M4.1）。
 *
 * 阶段 26 已统一到 caomei-ui 的 `CaomeiChart` / `CaomeiQRCode`：
 * 禁止重新引入 chart.js / qrcode 直接依赖，也禁止在源码里直连对应包。
 */
const SCAN_ROOTS = ['components', 'composables', 'pages', 'layouts', 'plugins', 'middleware', 'server', 'utils', 'lib', 'scripts']
const SCAN_FILES = ['app.vue']
const SOURCE_EXTENSIONS = new Set(['.ts', '.vue', '.mjs', '.js'])
const FORBIDDEN_IMPORTS = [
    /from\s+['"]chart\.js(\/auto)?['"]/u,
    /import\s+['"]chart\.js(\/auto)?['"]/u,
    /import\(\s*['"]chart\.js(\/auto)?['"]\s*\)/u,
    /from\s+['"]qrcode['"]/u,
    /import\(\s*['"]qrcode['"]\s*\)/u,
    /require\(\s*['"]qrcode['"]\s*\)/u,
    /require\(\s*['"]chart\.js(\/auto)?['"]\s*\)/u,
]

function readSource(...segments: string[]) {
    return readFileSync(join(process.cwd(), ...segments), 'utf8')
}

function* walk(directory: string): Generator<string> {
    for (const entry of readdirSync(directory)) {
        const full = join(directory, entry)
        const stats = statSync(full)
        if (stats.isDirectory()) {
            yield* walk(full)
        } else if (SOURCE_EXTENSIONS.has(entry.slice(entry.lastIndexOf('.')))) {
            yield full
        }
    }
}

describe('图表与二维码依赖契约', () => {
    const pkg = JSON.parse(readSource('package.json')) as {
        dependencies: Record<string, string>
        devDependencies: Record<string, string>
    }

    it('不再直接依赖 chart.js / qrcode', () => {
        for (const section of [pkg.dependencies, pkg.devDependencies]) {
            expect(section).not.toHaveProperty('chart.js')
            expect(section).not.toHaveProperty('qrcode')
            expect(section).not.toHaveProperty('@types/qrcode')
        }
    })

    it('确认移除项目内二维码工具函数', () => {
        expect(existsSync(join(process.cwd(), 'utils/shared/qrcode.ts'))).toBe(false)
    })

    it('源码中不直连 chart.js / qrcode', () => {
        const violations: string[] = []
        for (const file of SCAN_FILES) {
            const full = join(process.cwd(), file)
            if (existsSync(full) && FORBIDDEN_IMPORTS.some((pattern) => pattern.test(readSource(file)))) {
                violations.push(file)
            }
        }
        for (const root of SCAN_ROOTS) {
            const directory = join(process.cwd(), root)
            if (!existsSync(directory)) {
                continue
            }
            for (const file of walk(directory)) {
                const source = readFileSync(file, 'utf8')
                if (FORBIDDEN_IMPORTS.some((pattern) => pattern.test(source))) {
                    violations.push(relative(process.cwd(), file))
                }
            }
        }
        expect(violations).toEqual([])
    })

    it('趋势图与 2FA 绑定分别使用 CaomeiChart / CaomeiQRCode', () => {
        expect(readSource('components/admin/logs/trend-chart.vue')).toMatch(/<CaomeiChart/u)
        expect(readSource('components/security/two-factor-panel.vue')).toMatch(/<CaomeiQRCode/u)
    })

    it('趋势图向 CaomeiChart 注入 vue-echarts 内核并引入样式', () => {
        const source = readSource('components/admin/logs/trend-chart.vue')

        /* 1.6.0 起浏览器的运行期说明符无法解析，必须由消费方注入 kernel */
        expect(source).toMatch(/import\s+VChart\s+from\s+['"]vue-echarts['"]/u)
        expect(source).toMatch(/import\s+['"]vue-echarts\/style\.css['"]/u)
        expect(source).toMatch(/:kernel="chartKernel"/u)
        expect(source).toMatch(/const\s+chartKernel\s*:\s*ChartKernel\s*=\s*\{\s*VChart\s*\}/u)
    })

    it('echarts 运行时只按需注册所需模块', () => {
        const source = readSource('components/admin/logs/trend-chart-runtime.ts')

        expect(source).toMatch(/LineChart/u)
        expect(source).toMatch(/CanvasRenderer/u)
        expect(source).not.toMatch(/import 'echarts'/u)
    })
})
