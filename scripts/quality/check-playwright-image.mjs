import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import process from 'node:process'

/**
 * Playwright 版本 ↔ CI 镜像联动守卫。
 *
 * 背景：视觉基线是像素级判定，渲染环境固定为 `mcr.microsoft.com/playwright:v<版本>-noble`，
 * 浏览器修订号由 `@playwright/test` 的版本决定。本地入口 `scripts/testing/run-visual.mjs`
 * 从 `package.json` 推导镜像，CI 工作流却硬编码 tag；Dependabot 自动合并 `@playwright/test`
 * 补丁版本后，镜像仍是旧修订号，视觉门禁在 `browserType.launch` 阶段全部失败——409 条基线
 * 一条都没执行，门禁等于空转，而且 PR 阶段视觉任务被跳过，问题只在合入 master 后才暴露。
 *
 * 口径：
 * - `@playwright/test` 必须是精确版本（不允许 `^` / `~`），否则本地与 CI 会各自解析；
 * - 工作流里的 Playwright 镜像 tag 版本必须与 `@playwright/test` 完全一致；
 * - 仓库里至少引用一次该镜像，避免守卫被"删掉引用"绕过；
 * - 脚本里的镜像地址不允许硬编码版本，必须由 `package.json` 推导。
 */

/** 官方镜像地址：只取版本号，发行版后缀不参与比较 */
export const IMAGE_PATTERN = /mcr\.microsoft\.com\/playwright:v(\d+\.\d+\.\d+)/g

/** 精确版本：不允许范围符号 */
export const EXACT_VERSION_PATTERN = /^\d+\.\d+\.\d+$/

/**
 * 读取 `@playwright/test` 的锁定版本。
 *
 * @param {{ devDependencies?: Record<string, string>, dependencies?: Record<string, string> }} pkg
 * @returns {{ version: string, specifier: string } | null}
 */
export function readPinnedPlaywrightVersion(pkg) {
    const specifier = pkg.devDependencies?.['@playwright/test'] ?? pkg.dependencies?.['@playwright/test']
    if (!specifier) {
        return null
    }
    return { version: specifier.replace(/^[^\d]*/, ''), specifier }
}

/**
 * 收集文本中出现过的镜像版本。
 *
 * @param {string} content
 * @returns {string[]}
 */
export function collectImageVersions(content) {
    const versions = new Set()
    for (const match of content.matchAll(IMAGE_PATTERN)) {
        versions.add(match[1])
    }
    return [...versions]
}

/**
 * 判断脚本里是否硬编码了镜像版本（应由 package.json 推导）。
 *
 * @param {string} content
 * @returns {boolean}
 */
export function hasHardcodedImageVersion(content) {
    return collectImageVersions(content).length > 0
}

/**
 * @typedef {{ path: string, content: string }} SourceFile
 */

/**
 * 校验镜像版本与包版本是否一致。
 *
 * @param {{ version: string | null, specifier?: string, workflows: SourceFile[], scripts?: SourceFile[] }} input
 * @returns {string[]} 失败原因；空数组表示通过
 */
export function evaluatePlaywrightImage({ version, specifier, workflows, scripts = [] }) {
    const errors = []

    if (!version || !specifier) {
        errors.push('package.json 缺少 @playwright/test，无法确定视觉渲染环境版本')
        return errors
    }
    if (!EXACT_VERSION_PATTERN.test(specifier)) {
        errors.push(`@playwright/test 必须锁定精确版本（当前 ${specifier}）；范围符号会让本地与 CI 解析出不同浏览器修订号`)
    }

    const referenced = workflows.flatMap((file) =>
        collectImageVersions(file.content).map((imageVersion) => ({ file: file.path, imageVersion })),
    )
    if (referenced.length === 0) {
        errors.push('没有任何工作流引用 mcr.microsoft.com/playwright 镜像；视觉门禁的渲染环境失去约束')
    }
    for (const item of referenced) {
        if (item.imageVersion !== version) {
            errors.push(`${item.file} 的 Playwright 镜像为 v${item.imageVersion}，与 @playwright/test ${version} 不一致；请同批更新镜像并在容器内重采视觉基线`)
        }
    }

    for (const file of scripts) {
        if (hasHardcodedImageVersion(file.content)) {
            errors.push(`${file.path} 硬编码了 Playwright 镜像版本，应由 package.json 的 @playwright/test 推导`)
        }
    }

    return errors
}

/**
 * @param {string} rootDir
 * @returns {SourceFile[]}
 */
function readWorkflows(rootDir) {
    const workflowsDir = resolve(rootDir, '.github/workflows')
    return readdirSync(workflowsDir)
        .filter((name) => name.endsWith('.yml') || name.endsWith('.yaml'))
        .map((name) => {
            const path = join(workflowsDir, name)
            return { path: relative(rootDir, path), content: readFileSync(path, 'utf8') }
        })
}

function main() {
    const rootDir = resolve(import.meta.dirname, '../..')
    const pkg = JSON.parse(readFileSync(resolve(rootDir, 'package.json'), 'utf8'))
    const pinned = readPinnedPlaywrightVersion(pkg)
    const visualRunner = resolve(rootDir, 'scripts/testing/run-visual.mjs')
    const scripts = existsSync(visualRunner)
        ? [{ path: relative(rootDir, visualRunner), content: readFileSync(visualRunner, 'utf8') }]
        : []

    const errors = evaluatePlaywrightImage({
        version: pinned?.version ?? null,
        specifier: pinned?.specifier,
        workflows: readWorkflows(rootDir),
        scripts,
    })

    if (errors.length > 0) {
        console.error('[playwright-image] 门禁未通过：')
        for (const error of errors) {
            console.error(`  - ${error}`)
        }
        process.exit(1)
    }
    console.log(`[playwright-image] @playwright/test ${pinned.version} 与工作流镜像一致`)
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
    main()
}
