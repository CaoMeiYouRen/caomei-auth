import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const PROJECT_ROOT = path.resolve(__dirname, '..', '..')

export const AUDIT_STATUS_PATH = 'docs/design/governance/audit-status.md'
export const DEFAULT_EVIDENCE_PATH = 'docs/design/governance/'

export const REQUIRED_FIELDS = [
    'tier',
    'externalExposure',
    'securityCadence',
    'uiCadence',
    'lastAudit',
    'lastSecurityAudit',
    'lastSecurityAuditStatus',
    'lastSecurityAuditEvidence',
    'lastUiAudit',
    'lastUiAuditStatus',
    'lastUiAuditEvidence',
    'nextAudit',
    'confirmedBy',
    'confirmedAt',
    'evidencePath',
]

export const EXPOSURE_VALUES = new Set([
    'none',
    'internal',
    'partner',
    'public-api',
    'public-web',
    'public-web+api',
])

export const AUDIT_STATUS_VALUES = new Set(['open', 'verified', 'closed'])

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/u
const CADENCE_PATTERN = /^(weekly|monthly)(\s*\+\s*release)?$/u
const PROJECT_TIME_ZONE = 'Asia/Shanghai'
const projectDateFormatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: PROJECT_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
})

const UI_PATH_PATTERNS = [
    /^app\.vue$/u,
    /^error\.vue$/u,
    /^nuxt\.config\.ts$/u,
    /^assets\//u,
    /^components\//u,
    /^composables\//u,
    /^i18n\/config\//u,
    /^i18n\/locales\//u,
    /^layouts\//u,
    /^pages\//u,
    /^plugins\//u,
    /^styles\//u,
]

const SECURITY_PATH_PATTERNS = [
    /^\.github\/workflows\//u,
    /^Dockerfile$/u,
    /^docker-compose/u,
    /^database\//u,
    /^lib\//u,
    /^middleware\//u,
    /^nuxt\.config\.ts$/u,
    /^package\.json$/u,
    /^patches\//u,
    /^pnpm-lock\.yaml$/u,
    /^scripts\/security\//u,
    /^scripts\/setup\//u,
    /^server\//u,
    /^utils\/shared\//u,
]

function toPosixPath(target) {
    return target.replaceAll('\\', '/')
}

/** 项目日期统一按 UTC+8 解释，避免 UTC 凌晨把“今天”算成前一天。 */
export function normalizeDate(value) {
    if (value instanceof Date) {
        return projectDateFormatter.format(value)
    }

    return String(value)
}

function parseDateParts(value) {
    const match = DATE_PATTERN.exec(value)

    if (!match) {
        return null
    }

    const year = Number(match[1])
    const month = Number(match[2])
    const day = Number(match[3])
    const date = new Date(Date.UTC(year, month - 1, day))

    if (
        date.getUTCFullYear() !== year
        || date.getUTCMonth() !== month - 1
        || date.getUTCDate() !== day
    ) {
        return null
    }

    return { year, month, day, date }
}

export function isValidDate(value) {
    return parseDateParts(value) !== null
}

function addDays(dateText, days) {
    const parts = parseDateParts(dateText)

    if (!parts) {
        return null
    }

    const date = new Date(parts.date)
    date.setUTCDate(date.getUTCDate() + days)
    return date.toISOString().slice(0, 10)
}

function addMonths(dateText) {
    const parts = parseDateParts(dateText)

    if (!parts) {
        return null
    }

    const date = new Date(Date.UTC(parts.year, parts.month, 1))
    const lastDay = new Date(Date.UTC(parts.year, parts.month + 1, 0)).getUTCDate()
    date.setUTCDate(Math.min(parts.day, lastDay))
    return date.toISOString().slice(0, 10)
}

/** 根据 cadence 推算下一次审计日期；weekly + release 仍按 weekly 计算。 */
export function computeExpectedNextAudit(lastAudit, cadence) {
    if (!isValidDate(lastAudit) || !CADENCE_PATTERN.test(cadence ?? '')) {
        return null
    }

    return cadence.startsWith('weekly') ? addDays(lastAudit, 7) : addMonths(lastAudit)
}

function stripCodeTicks(value) {
    return value.replaceAll('`', '').trim()
}

/**
 * 从审计状态文档的「审计策略」标题下提取键值表。
 * 只认 Markdown 表格，避免正文里的同名文字被误判。
 */
export function parseAuditStrategy(text) {
    const lines = text.split(/\r?\n/u)
    const headingIndex = lines.findIndex((line) => /^#{2,3}\s+.*审计策略/u.test(line))

    if (headingIndex === -1) {
        return null
    }

    const headingMatch = /^(#+)\s+/u.exec(lines[headingIndex])
    const headingLevel = headingMatch ? headingMatch[1].length : 2
    const sectionLines = []

    for (let index = headingIndex + 1; index < lines.length; index++) {
        const line = lines[index]
        const nextHeading = /^(#+)\s+/u.exec(line)

        if (nextHeading && nextHeading[1].length <= headingLevel) {
            break
        }

        sectionLines.push(line)
    }

    const fields = {}

    for (const line of sectionLines) {
        const trimmed = line.trim()

        if (!trimmed.startsWith('|')) {
            continue
        }

        const cells = trimmed.split('|').slice(1, -1).map((cell) => stripCodeTicks(cell))

        if (cells.length < 2) {
            continue
        }

        const key = cells[0]
        const value = cells[1]

        if (!key || key === '项' || /^:?-+:?$/u.test(key)) {
            continue
        }

        fields[key] = value
    }

    return {
        fields,
        heading: lines[headingIndex].trim(),
        section: sectionLines.join('\n'),
    }
}

function isEvidenceFile(rootDir, evidencePath, date, evidenceTarget) {
    if (!evidenceTarget || !evidenceTarget.startsWith(evidencePath)) {
        return false
    }

    const absolute = path.resolve(rootDir, evidenceTarget)

    if (!existsSync(absolute) || !statSync(absolute).isFile()) {
        return false
    }

    return path.basename(evidenceTarget).startsWith(date)
}

/**
 * 校验审计策略表。结构性错误返回 errors；逾期等运行状态返回 warnings，
 * 由调用方决定是否在 strict 模式下升级为阻断。
 */
export function checkAuditStrategy(fields, { rootDir = PROJECT_ROOT, today = new Date() } = {}) {
    const errors = []
    const warnings = []
    const todayText = normalizeDate(today)

    for (const field of REQUIRED_FIELDS) {
        if (!fields[field]) {
            errors.push(`缺少审计策略字段：${field}`)
        }
    }

    if (fields.tier && !['important', 'normal'].includes(fields.tier)) {
        errors.push(`tier 必须是 important 或 normal，实际为「${fields.tier}」`)
    }

    if (fields.externalExposure && !EXPOSURE_VALUES.has(fields.externalExposure)) {
        errors.push(`externalExposure 取值不合法：「${fields.externalExposure}」`)
    }

    for (const field of ['securityCadence', 'uiCadence']) {
        if (fields[field] && !CADENCE_PATTERN.test(fields[field])) {
            errors.push(`${field} 必须是 weekly / monthly，可选 + release，实际为「${fields[field]}」`)
        }
    }

    for (const field of ['lastAudit', 'lastSecurityAudit', 'lastUiAudit', 'nextAudit', 'confirmedAt']) {
        if (fields[field] && !isValidDate(fields[field])) {
            errors.push(`${field} 必须是合法 YYYY-MM-DD，实际为「${fields[field]}」`)
        }
    }

    for (const field of ['lastSecurityAuditCommit', 'lastUiAuditCommit']) {
        if (!fields[field]) {
            continue
        }
        if (!/^[0-9a-f]{7,40}$/iu.test(fields[field])) {
            errors.push(`${field} 必须是 7–40 位十六进制 commit SHA，实际为「${fields[field]}」`)
            continue
        }
        try {
            execFileSync('git', ['cat-file', '-e', `${fields[field]}^{commit}`], { cwd: rootDir, stdio: 'ignore' })
        } catch {
            errors.push(`${field} 指向的 commit 不存在：${fields[field]}`)
        }
    }

    for (const field of ['lastSecurityAuditStatus', 'lastUiAuditStatus']) {
        if (fields[field] && !AUDIT_STATUS_VALUES.has(fields[field])) {
            errors.push(`${field} 必须是 open / verified / closed，实际为「${fields[field]}」`)
        }

        if (fields[field] === 'open') {
            warnings.push(`${field}=open：审计要求未闭合，发版前需补审计并更新状态`)
        }
    }

    if (fields.tier === 'normal' && fields.externalExposure && fields.externalExposure !== 'none') {
        for (const field of ['downgradeApprovedBy', 'downgradeReason', 'downgradeExpiresAt']) {
            if (!fields[field]) {
                errors.push(`外部暴露项目降为 normal 时缺少字段：${field}`)
            }
        }

        if (fields.downgradeExpiresAt && !isValidDate(fields.downgradeExpiresAt)) {
            errors.push('downgradeExpiresAt 必须是合法 YYYY-MM-DD')
        }
    }

    if (fields.evidencePath) {
        const evidenceDir = path.resolve(rootDir, fields.evidencePath)

        if (!existsSync(evidenceDir) || !statSync(evidenceDir).isDirectory()) {
            errors.push(`evidencePath 不存在或不是目录：${fields.evidencePath}`)
        }

        if (!fields.evidencePath.endsWith('/')) {
            warnings.push('evidencePath 建议以 / 结尾，避免路径拼接歧义')
        }

        for (const [dateField, evidenceField] of [
            ['lastSecurityAudit', 'lastSecurityAuditEvidence'],
            ['lastUiAudit', 'lastUiAuditEvidence'],
        ]) {
            const date = fields[dateField]
            const evidence = fields[evidenceField]

            if (!date || !evidence || !isValidDate(date)) {
                continue
            }

            if (!isEvidenceFile(rootDir, fields.evidencePath, date, evidence)) {
                errors.push(`${evidenceField} 必须是 evidencePath 下、以 ${date} 开头的已存在文件：${evidence}`)
            }
        }
    }

    for (const field of ['lastAudit', 'lastSecurityAudit', 'lastUiAudit']) {
        if (fields[field] && fields[field] > todayText) {
            errors.push(`${field} 不能晚于今天：${fields[field]}`)
        }
    }

    if (fields.confirmedAt && fields.confirmedAt > todayText) {
        errors.push(`confirmedAt 不能晚于今天：${fields.confirmedAt}`)
    }

    if (fields.nextAudit && fields.nextAudit < todayText) {
        warnings.push(`审计已逾期：nextAudit=${fields.nextAudit}，今天=${todayText}`)
    }

    const latestLastAudit = [fields.lastSecurityAudit, fields.lastUiAudit]
        .filter(Boolean)
        .sort()
        .at(-1)

    if (latestLastAudit && fields.nextAudit && fields.nextAudit < latestLastAudit) {
        warnings.push(`nextAudit 早于最近一次审计：${fields.nextAudit} < ${latestLastAudit}`)
    }

    if (latestLastAudit && fields.lastAudit && fields.lastAudit !== latestLastAudit) {
        errors.push(`lastAudit 应等于最近一次审计日期：lastAudit=${fields.lastAudit}，实际最近=${latestLastAudit}`)
    }

    const expectedNextAudit = [
        computeExpectedNextAudit(fields.lastSecurityAudit, fields.securityCadence),
        computeExpectedNextAudit(fields.lastUiAudit, fields.uiCadence),
    ].filter(Boolean).sort()[0]

    if (expectedNextAudit && fields.nextAudit && fields.nextAudit !== expectedNextAudit) {
        warnings.push(`nextAudit 与 cadence 推算不一致：nextAudit=${fields.nextAudit}，按 cadence 应为 ${expectedNextAudit}`)
    }

    if (expectedNextAudit && expectedNextAudit < todayText) {
        warnings.push(`按 cadence 推算的审计已逾期：应于 ${expectedNextAudit} 前完成，今天=${todayText}`)
    }

    return { errors, warnings }
}

export function classifyAuditChanges(files) {
    const normalized = [...new Set(files.map((file) => toPosixPath(file.trim())).filter(Boolean))]

    return {
        ui: normalized.filter((file) => UI_PATH_PATTERNS.some((pattern) => pattern.test(file))),
        security: normalized.filter((file) => SECURITY_PATH_PATTERNS.some((pattern) => pattern.test(file))),
    }
}

export function getChangedFilesSince(date, { cwd = PROJECT_ROOT } = {}) {
    if (!date) {
        return { files: [], error: '缺少起始日期' }
    }

    try {
        const output = execFileSync(
            'git',
            ['log', `--since=${date}`, '--name-only', '--pretty=format:'],
            { cwd, encoding: 'utf8', maxBuffer: 10 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] },
        )

        return { files: output.split(/\r?\n/u).map((line) => line.trim()).filter(Boolean), error: null }
    } catch (error) {
        return { files: [], error: error.message }
    }
}

/** 从指定 commit 之后采集变更文件；用于精确排除审计已覆盖的提交。 */
export function getChangedFilesSinceCommit(commit, { cwd = PROJECT_ROOT } = {}) {
    if (!commit) {
        return { files: [], error: '缺少起始 commit' }
    }

    try {
        const output = execFileSync(
            'git',
            ['diff', '--name-only', `${commit}..HEAD`],
            { cwd, encoding: 'utf8', maxBuffer: 10 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] },
        )
        return { files: output.split(/\r?\n/u).map((line) => line.trim()).filter(Boolean), error: null }
    } catch (error) {
        return { files: [], error: error.message }
    }
}

/** 安全 / UI 分别从各自最近一次审计日期（或 commit 基线）采集，避免把已审变更重复计入。 */
export function getAuditChanges(fields, { cwd = PROJECT_ROOT } = {}) {
    const security = fields.lastSecurityAuditCommit
        ? getChangedFilesSinceCommit(fields.lastSecurityAuditCommit, { cwd })
        : getChangedFilesSince(fields.lastSecurityAudit, { cwd })
    const ui = fields.lastUiAuditCommit
        ? getChangedFilesSinceCommit(fields.lastUiAuditCommit, { cwd })
        : getChangedFilesSince(fields.lastUiAudit, { cwd })
    const securityClassified = classifyAuditChanges(security.files)
    const uiClassified = classifyAuditChanges(ui.files)

    return {
        security: securityClassified.security,
        ui: uiClassified.ui,
        errors: [security.error, ui.error].filter(Boolean),
    }
}

export function readAuditStrategy(rootDir = PROJECT_ROOT) {
    const auditStatusFile = path.resolve(rootDir, AUDIT_STATUS_PATH)

    if (!existsSync(auditStatusFile)) {
        return { parsed: null, error: `未找到 ${AUDIT_STATUS_PATH}` }
    }

    const parsed = parseAuditStrategy(readFileSync(auditStatusFile, 'utf8'))

    if (!parsed) {
        return { parsed: null, error: `未在 ${AUDIT_STATUS_PATH} 找到「审计策略」表` }
    }

    return { parsed, error: null }
}
