import { describe, expect, it } from 'vitest'
import {
    collectImageVersions,
    evaluatePlaywrightImage,
    hasHardcodedImageVersion,
    readPinnedPlaywrightVersion,
    readPlaywrightCoreSpecifier,
} from '../../../scripts/quality/check-playwright-image.mjs'

/**
 * Playwright 版本 ↔ CI 镜像联动守卫。
 *
 * 事故背景：Dependabot 把 `@playwright/test` 从 1.65.0 升到 1.65.1（chromium 修订号 1254 → 1255），
 * 工作流镜像仍停 `v1.65.0-noble`，master 的视觉门禁 409 条基线全部在 launch 阶段失败。
 * 这里锁定三条不变量：精确版本、镜像与包版本一致、脚本不硬编码版本。
 */

const workflow = (version: string) => ({
    path: '.github/workflows/test.yml',
    content: `    container:\n      image: mcr.microsoft.com/playwright:v${version}-noble\n`,
})

const base = {
    version: '1.65.0',
    specifier: '1.65.0',
    workflows: [workflow('1.65.0')],
    scripts: [{ path: 'scripts/testing/run-visual.mjs', content: 'const image = `mcr.microsoft.com/playwright:v${playwrightVersion}-noble`' }],
}

describe('readPinnedPlaywrightVersion', () => {
    it('读取开发依赖中的精确版本', () => {
        expect(readPinnedPlaywrightVersion({ devDependencies: { '@playwright/test': '1.65.0' } })).toEqual({
            version: '1.65.0',
            specifier: '1.65.0',
        })
    })

    it('缺少依赖时返回 null', () => {
        expect(readPinnedPlaywrightVersion({ devDependencies: {} })).toBeNull()
    })
})

describe('readPlaywrightCoreSpecifier', () => {
    it('读取开发依赖中的 specifier', () => {
        expect(readPlaywrightCoreSpecifier({ devDependencies: { 'playwright-core': '1.65.0' } })).toBe('1.65.0')
    })

    it('读取运行时依赖中的 specifier', () => {
        expect(readPlaywrightCoreSpecifier({ dependencies: { 'playwright-core': '1.65.0' } })).toBe('1.65.0')
    })

    it('未声明时返回 null', () => {
        expect(readPlaywrightCoreSpecifier({ devDependencies: {} })).toBeNull()
    })
})

describe('collectImageVersions', () => {
    it('同一文件出现多个镜像时全部收集', () => {
        const content = 'mcr.microsoft.com/playwright:v1.65.0-noble\nmcr.microsoft.com/playwright:v1.66.0-jammy'
        expect(collectImageVersions(content)).toEqual(['1.65.0', '1.66.0'])
    })

    it('没有镜像时返回空数组', () => {
        expect(collectImageVersions('mcr.microsoft.com/playwright:noble')).toEqual([])
    })
})

describe('hasHardcodedImageVersion', () => {
    it('由变量拼接的镜像地址不算硬编码', () => {
        expect(hasHardcodedImageVersion('mcr.microsoft.com/playwright:v${playwrightVersion}-noble')).toBe(false)
    })

    it('写死版本号视为硬编码', () => {
        expect(hasHardcodedImageVersion('mcr.microsoft.com/playwright:v1.65.0-noble')).toBe(true)
    })
})

describe('evaluatePlaywrightImage', () => {
    it('版本一致时通过', () => {
        expect(evaluatePlaywrightImage(base)).toEqual([])
    })

    it('镜像版本落后于包版本时失败并点名文件', () => {
        const errors = evaluatePlaywrightImage({ ...base, specifier: '1.65.1', version: '1.65.1' })
        expect(errors).toHaveLength(1)
        expect(errors[0]).toContain('.github/workflows/test.yml')
        expect(errors[0]).toContain('v1.65.0')
        expect(errors[0]).toContain('1.65.1')
    })

    it('范围符号被拒绝', () => {
        const errors = evaluatePlaywrightImage({ ...base, specifier: '^1.65.0' })
        expect(errors.some((error) => error.includes('精确版本'))).toBe(true)
    })

    it('缺少 @playwright/test 时直接失败', () => {
        const errors = evaluatePlaywrightImage({ version: null, specifier: undefined, workflows: [workflow('1.65.0')] })
        expect(errors).toEqual(['package.json 缺少 @playwright/test，无法确定视觉渲染环境版本'])
    })

    it('没有任何工作流引用镜像时失败', () => {
        const errors = evaluatePlaywrightImage({ ...base, workflows: [{ path: '.github/workflows/ci.yml', content: 'runs-on: ubuntu-latest' }] })
        expect(errors.some((error) => error.includes('没有任何工作流引用'))).toBe(true)
    })

    it('脚本硬编码版本时失败', () => {
        const errors = evaluatePlaywrightImage({ ...base, scripts: [{ path: 'scripts/testing/run-visual.mjs', content: 'const image = "mcr.microsoft.com/playwright:v1.65.0-noble"' }] })
        expect(errors.some((error) => error.includes('硬编码'))).toBe(true)
    })

    it('playwright-core 与 @playwright/test 同版本时通过', () => {
        expect(evaluatePlaywrightImage({ ...base, coreSpecifier: '1.65.0' })).toEqual([])
    })

    it('playwright-core 使用范围符号时失败', () => {
        const errors = evaluatePlaywrightImage({ ...base, coreSpecifier: '^1.65.1' })
        expect(errors).toHaveLength(1)
        expect(errors[0]).toContain('playwright-core')
        expect(errors[0]).toContain('精确版本')
    })

    it('playwright-core 精确版本与 @playwright/test 不一致时失败', () => {
        const errors = evaluatePlaywrightImage({ ...base, coreSpecifier: '1.65.1' })
        expect(errors).toHaveLength(1)
        expect(errors[0]).toContain('1.65.1')
        expect(errors[0]).toContain('1.65.0')
    })
})
