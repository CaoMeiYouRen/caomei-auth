import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { extname, relative, resolve } from 'node:path'
import process from 'node:process'

/**
 * 站内绝对路径门禁（阶段 20 D73）。
 *
 * 背景：Nuxt i18n 的 `strategy: prefix_except_default` 下，站内跳转必须经
 * `localePath()` 才会带上语言前缀；直接写 `/login` 一类绝对路径会丢掉前缀，
 * 非默认语言用户被弹回默认语言。阶段 14 D36 只收敛了登录页与页脚，其余
 * 18 文件 / 44 处仍是字面路径（backlog §3.2）。
 *
 * 口径（与 backlog 一致）：
 * - `to="/…"` 静态字面路径；
 * - `:to="'/…'"` / `` :to="`/…`" `` 绑定字面路径；
 * - `navigateTo('/…')` / `navigateTo({ path: '/…' })`；
 * - `window.location.href = '/…'`；
 * - `router.push('/…')`；
 * - 项目延迟跳转封装器的字面调用（`navigateToWithDelay('/…')`）；
 * - 第三方回调字段（`callbackURL` / `errorCallbackURL` / `redirectTo` / `returnTo`）的字面
 *   路径与模板字面量静态片段（`` `${origin}/profile` `` → `/profile`）。
 *
 * 排除：外部 URL / 协议相对地址、已包在 `localePath(` 里的调用、纯锚点 `#…`、
 * 以变量或 `import.meta` 开头的表达式、以及 `/api` 前缀（服务端接口不是页面路由）。
 *
 * 模式与 `i18n/hardcoded-text-allowlist.json` 一致：基线记录「文件 → 数量」，
 * 新增文件或数量增加即失败；迁移后运行 `--update` 收紧基线。
 */

export const SCAN_ROOTS = [
    'pages',
    'components',
    'layouts',
    'composables',
    'middleware',
    'utils',
    /* 根级错误页也含站内跳转（RG-B1） */
    'error.vue',
]

/**
 * 已知的「跳转入口」：不是 `navigateTo` 本体，但语义等价。
 *
 * RG-B1 的教训：只按 `navigateTo` 字面匹配会漏掉项目封装器与第三方回调字段。
 * 这里显式枚举，新增入口时必须同时补单测。
 */
export const JUMP_ALIASES = ['navigateHandler']

/** 语义等价于跳转目标的字段名（第三方 SDK 的回调参数），只认这些键避免误报 */
export const JUMP_FIELDS = ['callbackURL', 'errorCallbackURL', 'redirectTo', 'returnTo']

/** 允许保留字面路径的文件（如纯服务端跳转、第三方 SDK 配置） */
export const IGNORED_FILES = new Set()

/**
 * 项目内的「延迟跳转」封装器：首个参数语义与 `navigateTo` 相同，传字面路径同样会丢语言前缀。
 * 变量 / `localePath()` 包装的调用由静态扫描放行；字面调用与本文件新增的别名必须同步补单测。
 */
export const NAVIGATION_WRAPPERS = ['navigateToWithDelay']

const WRAPPER_PATTERN = new RegExp(`\\b(?:${NAVIGATION_WRAPPERS.join('|')})\\(\\s*['\`"](\\/[^'\`"]*)['\`"]`, 'gu')

/** 由 `JUMP_FIELDS` 生成正则，避免新增字段时两条规则漂移 */
const JUMP_FIELD_PATTERN = JUMP_FIELDS.join('|')

/** 由 `JUMP_ALIASES` 生成正则，新增跳转别名时只改常量 */
const JUMP_ALIAS_PATTERN = JUMP_ALIASES.join('|')

const PATTERNS = [
    /* to="/login" */
    { name: 'static-to', regex: /\sto="(\/[^"]*)"/gu },
    /* :to="'/login'" 或 :to="`/login`" */
    { name: 'bound-to', regex: /:to="\s*['`](\/[^'`]*)['`]\s*"/gu },
    /* navigateTo('/login') / navigateTo(`/login`) */
    { name: 'navigate-to', regex: /navigateTo\(\s*['`](\/[^'`]*)['`]/gu },
    /* navigateTo({ path: '/login' }) */
    { name: 'navigate-to-path', regex: /navigateTo\(\s*\{[^}]*\bpath:\s*['`](\/[^'`]*)['`]/gu },
    /* window.location.href = '/login' */
    { name: 'location-href', regex: /window\.location\.href\s*=\s*['`](\/[^'`]*)['`]/gu },
    /* router.push('/login') */
    { name: 'router-push', regex: /router\.push\(\s*['`](\/[^'`]*)['`]/gu },
    /* 项目内的跳转别名：navigateHandler('/login') */
    { name: 'jump-alias', regex: new RegExp(`\\b(?:${JUMP_ALIAS_PATTERN})\\(\\s*['\`"](\\/[^'\`"]*)['\`"]`, 'gu') },
    /* 延迟跳转封装器：navigateToWithDelay('/profile', 600)。
     * 注释 / 文档字符串里的示例调用也会命中；需要保留示例时请写成变量或 localePath 形式。 */
    { name: 'wrapper-literal', regex: WRAPPER_PATTERN },
    /* 第三方回调字段：callbackURL: '/login'（只认已知跳转语义的键，避免图片等误报） */
    { name: 'jump-field', regex: new RegExp(`\\b(?:${JUMP_FIELD_PATTERN})\\s*:\\s*['"](\\/[^'"]*)['"]`, 'gu') },
    /* 第三方回调字段的模板字面量：callbackURL: `${origin}/profile`（阶段 33 M2.1）。
     * 表达式片段由 normalizeTemplateLiteral 按 `${…}` 括号深度剥离，只校验静态部分是否为站内绝对路径。
     * 外部 base 变量拼接（`` `${SSO_ISSUER}/login` ``）同样会被判为站内路径：这是有意保守，
     * 确属外部地址时请改写为变量或登记基线，不要随手放宽规则。 */
    { name: 'jump-field-template', template: true, regex: new RegExp(`\\b(?:${JUMP_FIELD_PATTERN})\\s*:\\s*\`([^\`]*)\``, 'gu') },
]

/**
 * 模板字面量只保留静态片段：`` `${window.location.origin}/profile` `` → `/profile`。
 * 按 `${…}` 括号深度扫描，支持 `${{ a: 1 }}` 这类嵌套对象；纯表达式（如三元）静态片段为空，不视为站内路径。
 * 已知边界：表达式内含字符串字面量花括号（如 `${fn('}')}`）或嵌套模板字面量时无法精确剥离，按「不保证覆盖」处理。
 */
export function normalizeTemplateLiteral(raw) {
    let staticText = ''
    let depth = 0
    for (let index = 0; index < raw.length; index += 1) {
        if (depth === 0 && raw.startsWith('${', index)) {
            depth = 1
            index += 1
            continue
        }
        if (depth > 0) {
            if (raw[index] === '{') {
                depth += 1
            } else if (raw[index] === '}') {
                depth -= 1
            }
            continue
        }
        staticText += raw[index]
    }
    return staticText
}

export function isIgnoredTarget(path) {
    if (!path.startsWith('/')) {
        return true
    }
    if (path.startsWith('//')) {
        return true
    }
    /* 服务端接口与静态资源不是页面路由 */
    if (path.startsWith('/api/') || path.startsWith('/_')) {
        return true
    }
    return false
}

/** 提取单个文件里的字面站内路径 */
export function findLiteralPaths(content) {
    const hits = []
    for (const pattern of PATTERNS) {
        pattern.regex.lastIndex = 0
        let match
        while ((match = pattern.regex.exec(content)) !== null) {
            const target = pattern.template ? normalizeTemplateLiteral(match[1]) : match[1]
            if (isIgnoredTarget(target)) {
                continue
            }
            hits.push({ pattern: pattern.name, target })
        }
    }
    return hits
}

function collectFiles(rootDir, entries = SCAN_ROOTS) {
    const files = []
    const walk = (absolute) => {
        if (!existsSync(absolute)) {
            return
        }
        if (statSync(absolute).isDirectory()) {
            for (const child of readdirSync(absolute)) {
                if (child === 'node_modules' || child.startsWith('.')) {
                    continue
                }
                walk(resolve(absolute, child))
            }
            return
        }
        if (['.vue', '.ts'].includes(extname(absolute))) {
            files.push(absolute)
        }
    }
    for (const entry of entries) {
        walk(resolve(rootDir, entry))
    }
    return files
}

export function scan(rootDir, entries = SCAN_ROOTS) {
    const counts = {}
    const details = []
    const files = collectFiles(rootDir, entries)
    for (const file of files) {
        const rel = relative(rootDir, file).replaceAll('\\', '/')
        if (IGNORED_FILES.has(rel)) {
            continue
        }
        const hits = findLiteralPaths(readFileSync(file, 'utf8'))
        if (hits.length === 0) {
            continue
        }
        counts[rel] = hits.length
        for (const hit of hits) {
            details.push({ file: rel, ...hit })
        }
    }
    return { counts, details, filesScanned: files.length }
}

/**
 * 与基线比较：新增文件或数量增加即失败（迁移后数量减少不算失败）。
 *
 * @returns {{file: string, expected: number, actual: number}[]}
 */
export function compareWithBaseline(counts, baseline) {
    const regressions = []
    for (const [file, actual] of Object.entries(counts)) {
        const expected = baseline.files?.[file] ?? 0
        if (actual > expected) {
            regressions.push({ file, expected, actual })
        }
    }
    return regressions
}

const BASELINE_PATH = 'scripts/quality/locale-paths-baseline.json'

/** 扫描文件数下限：目录改名 / 迁移会让扫描结果归零，门禁不能把「没扫到」当成「没问题」（RG-W8） */
export const MIN_FILES_SCANNED = 100

function main() {
    const rootDir = resolve(import.meta.dirname, '../..')
    const baselineFile = resolve(rootDir, BASELINE_PATH)

    const missingRoots = SCAN_ROOTS.filter((entry) => !existsSync(resolve(rootDir, entry)))
    if (missingRoots.length > 0) {
        console.error(`[locale-paths] 扫描根缺失：${missingRoots.join('、')}（目录改名或迁移后必须同步更新 SCAN_ROOTS）`)
        process.exit(1)
    }

    const { counts, details, filesScanned } = scan(rootDir)
    if (filesScanned < MIN_FILES_SCANNED) {
        console.error(`[locale-paths] 只扫描到 ${filesScanned} 个文件（下限 ${MIN_FILES_SCANNED}），疑似扫描根失效，按未通过处理`)
        process.exit(1)
    }
    const total = Object.values(counts).reduce((sum, value) => sum + value, 0)
    const isUpdate = process.argv.includes('--update')

    if (isUpdate) {
        const baseline = {
            version: 1,
            description: '站内绝对路径基线（阶段 20 D73）：文件 → 数量。新增或增加即失败；迁移后用 --update 收紧。',
            updatedAt: new Date().toISOString().slice(0, 10),
            files: Object.fromEntries(Object.entries(counts).sort(([a], [b]) => a.localeCompare(b))),
        }
        writeFileSync(baselineFile, `${JSON.stringify(baseline, null, 4)}\n`, 'utf8')
        console.log(`[locale-paths] 已更新基线：${Object.keys(counts).length} 个文件 / ${total} 处`)
        return
    }

    const baseline = existsSync(baselineFile)
        ? JSON.parse(readFileSync(baselineFile, 'utf8'))
        : { files: {} }
    const regressions = compareWithBaseline(counts, baseline)

    if (regressions.length > 0) {
        console.error(`[locale-paths] 检测到基线外新增的字面站内路径（共 ${regressions.length} 个文件）：`)
        for (const item of regressions) {
            console.error(`  - ${item.file}: 基线 ${item.expected} → 现在 ${item.actual}`)
        }
        for (const detail of details) {
            const regression = regressions.find((item) => item.file === detail.file)
            if (regression) {
                console.error(`      ${detail.target}（${detail.pattern}）`)
            }
        }
        console.error('[locale-paths] 站内跳转请改用 localePath()/useLocalePath()；确需保留请登记基线。')
        process.exit(1)
    }

    const files = Object.keys(counts).length
    const baselineTotal = Object.values(baseline.files ?? {}).reduce((sum, value) => sum + value, 0)
    console.log(`[locale-paths] 门禁通过：当前 ${total} 处（基线 ${baselineTotal} 处 / ${files} 个问题文件），扫描 ${filesScanned} 个文件`)
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
    main()
}
