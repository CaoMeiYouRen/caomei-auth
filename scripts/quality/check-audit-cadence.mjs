import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import {
    PROJECT_ROOT,
    checkAuditStrategy,
    getAuditChanges,
    normalizeDate,
    readAuditStrategy,
} from './audit-cadence-lib.mjs'
import { buildReleaseReport, buildWeeklyReport } from './audit-cadence-reports.mjs'

export {
    AUDIT_STATUS_PATH,
    DEFAULT_EVIDENCE_PATH,
    EXPOSURE_VALUES,
    REQUIRED_FIELDS,
    checkAuditStrategy,
    classifyAuditChanges,
    computeExpectedNextAudit,
    getAuditChanges,
    getChangedFilesSince,
    isValidDate,
    normalizeDate,
    parseAuditStrategy,
    readAuditStrategy,
} from './audit-cadence-lib.mjs'
export { buildReleaseReport, buildWeeklyReport } from './audit-cadence-reports.mjs'

export function parseArgs(args) {
    const options = {
        mode: 'check',
        strict: false,
        json: false,
        today: new Date(),
    }

    for (let index = 0; index < args.length; index++) {
        switch (args[index]) {
            case '--':
                break
            case '--weekly':
                options.mode = 'weekly'
                break
            case '--release':
                options.mode = 'release'
                break
            case '--strict':
                options.strict = true
                break
            case '--json':
                options.json = true
                break
            case '--today': {
                const value = args[index + 1]

                if (!value || value.startsWith('--')) {
                    throw new Error('--today 需要 YYYY-MM-DD')
                }

                options.today = value
                index++
                break
            }
            case '--help':
            case '-h':
                options.mode = 'help'
                break
            default:
                throw new Error(`未知参数：${args[index]}`)
        }
    }

    return options
}

function printHelp(log) {
    log(`用法：node scripts/quality/check-audit-cadence.mjs [options]

选项：
  --weekly          输出周审计提醒（含本周变更与清单）
  --release         输出发版审计证据
  --strict          release 模式下将需补审计 / 逾期升级为阻断
  --json            以 JSON 输出
  --today <date>    指定今天（YYYY-MM-DD，用于测试）
  --help, -h        显示帮助`)
}

export function run({ argv = process.argv.slice(2), cwd = PROJECT_ROOT, log = console.log } = {}) {
    const options = parseArgs(argv)

    if (options.mode === 'help') {
        printHelp(log)
        return 0
    }

    const { parsed, error } = readAuditStrategy(cwd)

    if (!parsed) {
        log(error)
        return 1
    }

    const validation = checkAuditStrategy(parsed.fields, { rootDir: cwd, today: options.today })
    const changes = options.mode === 'weekly' || options.mode === 'release'
        ? getAuditChanges(parsed.fields, { cwd })
        : { security: [], ui: [], errors: [] }
    const todayText = normalizeDate(options.today)
    const overdue = Boolean(parsed.fields.nextAudit && parsed.fields.nextAudit < todayText)
    const needsSecurityAudit = changes.security.length > 0 || !['verified', 'closed'].includes(parsed.fields.lastSecurityAuditStatus)
    const needsUiAudit = changes.ui.length > 0 || !['verified', 'closed'].includes(parsed.fields.lastUiAuditStatus)
    const changeCollectionFailed = changes.errors.length > 0

    let report

    if (options.mode === 'weekly') {
        report = buildWeeklyReport({ fields: parsed.fields, validation, changes, today: options.today })
    } else if (options.mode === 'release') {
        report = buildReleaseReport({
            fields: parsed.fields,
            validation,
            changes,
            today: options.today,
            strict: options.strict,
        })
    } else {
        report = `# 审计策略检查（${todayText}）\n\n| 项 | 值 |\n| :--- | :--- |\n| tier | ${parsed.fields.tier ?? '—'} |\n| externalExposure | ${parsed.fields.externalExposure ?? '—'} |\n| lastAudit | ${parsed.fields.lastAudit ?? '—'} |\n| nextAudit | ${parsed.fields.nextAudit ?? '—'} |\n\n## 检查结果\n\n${validation.errors.length === 0 && validation.warnings.length === 0 ? '- 无' : [...validation.errors.map((item) => `- ❌ ${item}`), ...validation.warnings.map((item) => `- ⚠️ ${item}`)].join('\n')}\n`
    }

    let exitCode = 0

    if (validation.errors.length > 0 || changeCollectionFailed) {
        exitCode = 1
    } else if (options.strict && (needsSecurityAudit || needsUiAudit || overdue)) {
        exitCode = 1
    }

    if (options.json) {
        log(JSON.stringify({
            mode: options.mode,
            fields: parsed.fields,
            errors: validation.errors,
            warnings: validation.warnings,
            changes,
            changeCollectionFailed,
            overdue,
            needsSecurityAudit,
            needsUiAudit,
            exitCode,
        }, null, 2))
    } else {
        log(report)
    }

    return exitCode
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (isMain) {
    try {
        process.exitCode = run()
    } catch (error) {
        console.error(error?.message || error)
        process.exitCode = 1
    }
}
