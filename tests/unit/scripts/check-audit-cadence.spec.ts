import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
    buildReleaseReport,
    buildWeeklyReport,
    checkAuditStrategy,
    classifyAuditChanges,
    computeExpectedNextAudit,
    parseArgs,
    parseAuditStrategy,
    run,
} from '../../../scripts/quality/check-audit-cadence.mjs'

const TODAY = new Date('2026-12-05T00:00:00Z')
const OVERDUE = new Date('2026-12-20T00:00:00Z')

const VALID_FIELDS = {
    tier: 'important',
    externalExposure: 'public-web',
    securityCadence: 'weekly',
    uiCadence: 'weekly + release',
    lastAudit: '2026-12-04',
    lastSecurityAudit: '2026-12-02',
    lastSecurityAuditStatus: 'closed',
    lastSecurityAuditEvidence: 'docs/design/governance/2026-12-02-security.md',
    lastUiAudit: '2026-12-04',
    lastUiAuditStatus: 'verified',
    lastUiAuditEvidence: 'docs/design/governance/2026-12-04-ui.md',
    nextAudit: '2026-12-09',
    confirmedBy: 'owner',
    confirmedAt: '2026-12-05',
    evidencePath: 'docs/design/governance/',
}

function createRoot() {
    const root = mkdtempSync(join(tmpdir(), 'audit-cadence-'))
    const governance = join(root, 'docs', 'design', 'governance')
    mkdirSync(governance, { recursive: true })
    writeFileSync(join(governance, '2026-12-02-security.md'), '# security\n')
    writeFileSync(join(governance, '2026-12-04-ui.md'), '# ui\n')
    return root
}

function toAuditStatusTable(fields: Record<string, string>) {
    return `## 审计策略参数

| 项 | 值 |
| :--- | :--- |
${Object.entries(fields).map(([key, value]) => `| ${key} | \`${value}\` |`).join('\n')}
`
}

describe('scripts/quality/check-audit-cadence', () => {
    it('parses the audit strategy table from audit-status.md', () => {
        const parsed = parseAuditStrategy(`# 项目

## 审计策略参数

| 项 | 值 |
| :--- | :--- |
| tier | \`important\` |
| externalExposure | \`public-web\` |

## 下一节
`)

        expect(parsed?.fields.tier).toBe('important')
        expect(parsed?.fields.externalExposure).toBe('public-web')
        expect(parsed?.fields.tier).not.toContain('`')
    })

    it('accepts a complete strategy with existing evidence', () => {
        const result = checkAuditStrategy(VALID_FIELDS, { rootDir: createRoot(), today: TODAY })

        expect(result.errors).toEqual([])
    })

    it('rejects a missing field and a missing evidence file', () => {
        const result = checkAuditStrategy({
            ...VALID_FIELDS,
            lastUiAuditEvidence: 'docs/design/governance/2026-12-04-missing.md',
            nextAudit: undefined,
        }, { rootDir: createRoot(), today: TODAY })

        expect(result.errors.some((item) => item.includes('nextAudit'))).toBe(true)
        expect(result.errors.some((item) => item.includes('lastUiAuditEvidence'))).toBe(true)
    })

    it('requires downgrade fields for an exposed project at normal tier', () => {
        const result = checkAuditStrategy({
            ...VALID_FIELDS,
            tier: 'normal',
        }, { rootDir: createRoot(), today: TODAY })

        expect(result.errors).toContain('外部暴露项目降为 normal 时缺少字段：downgradeApprovedBy')
        expect(result.errors).toContain('外部暴露项目降为 normal 时缺少字段：downgradeReason')
        expect(result.errors).toContain('外部暴露项目降为 normal 时缺少字段：downgradeExpiresAt')
    })

    it('validates optional audit commit baselines', () => {
        const invalidFormat = checkAuditStrategy({
            ...VALID_FIELDS,
            lastUiAuditCommit: 'not-a-sha',
        }, { rootDir: createRoot(), today: TODAY })
        expect(invalidFormat.errors).toContain('lastUiAuditCommit 必须是 7–40 位十六进制 commit SHA，实际为「not-a-sha」')

        const missingCommit = checkAuditStrategy({
            ...VALID_FIELDS,
            lastSecurityAuditCommit: 'deadbee',
        }, { rootDir: createRoot(), today: TODAY })
        expect(missingCommit.errors).toContain('lastSecurityAuditCommit 指向的 commit 不存在：deadbee')
    })

    it('rejects impossible calendar dates', () => {
        const result = checkAuditStrategy({
            ...VALID_FIELDS,
            nextAudit: '2026-02-31',
        }, { rootDir: createRoot(), today: TODAY })

        expect(result.errors.some((item) => item.includes('nextAudit 必须是合法 YYYY-MM-DD'))).toBe(true)
    })

    it('requires lastAudit to match the latest split audit date', () => {
        const result = checkAuditStrategy({
            ...VALID_FIELDS,
            lastAudit: '2026-12-01',
        }, { rootDir: createRoot(), today: TODAY })

        expect(result.errors.some((item) => item.includes('lastAudit 应等于最近一次审计日期'))).toBe(true)
    })

    it('warns when an audit status is open', () => {
        const result = checkAuditStrategy({
            ...VALID_FIELDS,
            lastSecurityAuditStatus: 'open',
        }, { rootDir: createRoot(), today: TODAY })

        expect(result.warnings.some((item) => item.includes('lastSecurityAuditStatus=open'))).toBe(true)
    })

    it('computes month-end cadence dates', () => {
        expect(computeExpectedNextAudit('2026-01-31', 'monthly')).toBe('2026-02-28')
        expect(computeExpectedNextAudit('2026-12-04', 'weekly')).toBe('2026-12-11')
    })

    it('warns when the next audit is overdue', () => {
        const result = checkAuditStrategy(VALID_FIELDS, { rootDir: createRoot(), today: OVERDUE })

        expect(result.errors).toEqual([])
        expect(result.warnings.some((item) => item.includes('审计已逾期'))).toBe(true)
    })

    it('classifies UI and security changes separately', () => {
        const result = classifyAuditChanges([
            'pages/login.vue',
            'server/api/auth.ts',
            'docs/standards/security.md',
            'layouts/admin.vue',
            'composables/use-app-theme.ts',
            'i18n/config/locale-registry.ts',
            'database/migrations/1.ts',
            'patches/caomei-ui.patch',
            'package.json',
            'pnpm-lock.yaml',
        ])

        expect(result.ui).toEqual([
            'pages/login.vue',
            'layouts/admin.vue',
            'composables/use-app-theme.ts',
            'i18n/config/locale-registry.ts',
        ])
        expect(result.security).toEqual([
            'server/api/auth.ts',
            'database/migrations/1.ts',
            'patches/caomei-ui.patch',
            'package.json',
            'pnpm-lock.yaml',
        ])
    })

    it('builds a weekly reminder with the checklist', () => {
        const report = buildWeeklyReport({
            fields: VALID_FIELDS,
            validation: { errors: [], warnings: [] },
            changes: { security: ['server/api/auth.ts'], ui: ['pages/login.vue'], errors: [] },
            today: TODAY,
        })

        expect(report).toContain('周审计提醒')
        expect(report).toContain('本周清单')
        expect(report).toContain('server/api/auth.ts')
    })

    it('keeps release evidence non-blocking unless strict', () => {
        const args = {
            fields: VALID_FIELDS,
            validation: { errors: [], warnings: [] },
            changes: { security: ['server/api/auth.ts'], ui: ['pages/login.vue'], errors: [] },
            today: TODAY,
        }

        expect(buildReleaseReport({ ...args, strict: false })).toContain('放行（仅记录）')
        expect(buildReleaseReport({ ...args, strict: true })).toContain('阻断')
    })

    it('marks structural errors as blocking and not decidable', () => {
        const report = buildReleaseReport({
            fields: VALID_FIELDS,
            validation: { errors: ['证据文件缺失'], warnings: [] },
            changes: { security: [], ui: [], errors: [] },
            today: TODAY,
            strict: false,
        })

        expect(report).toContain('证据不完整')
        expect(report).toContain('阻断')
    })

    it('requires attention when the last audit status is open', () => {
        const report = buildReleaseReport({
            fields: { ...VALID_FIELDS, lastUiAuditStatus: 'open' },
            validation: { errors: [], warnings: [] },
            changes: { security: [], ui: [], errors: [] },
            today: TODAY,
            strict: true,
        })

        expect(report).toContain('需要补证据')
    })

    it('uses Asia/Shanghai dates for the project day boundary', () => {
        const result = checkAuditStrategy(VALID_FIELDS, {
            rootDir: createRoot(),
            today: new Date('2026-12-04T16:30:00Z'),
        })

        expect(result.errors.filter((item) => item.includes('confirmedAt'))).toEqual([])
    })

    it('warns when nextAudit does not match the cadence-derived date', () => {
        const result = checkAuditStrategy({
            ...VALID_FIELDS,
            nextAudit: '2027-01-01',
        }, { rootDir: createRoot(), today: TODAY })

        expect(result.warnings.some((item) => item.includes('cadence 推算不一致'))).toBe(true)
    })

    it('accepts the -- separator before --strict', () => {
        expect(parseArgs(['--release', '--', '--strict'])).toMatchObject({ mode: 'release', strict: true })
    })

    it('rejects a missing --today value', () => {
        expect(() => parseArgs(['--release', '--today'])).toThrow('--today 需要 YYYY-MM-DD')
    })

    it('fails closed when git history cannot be read', () => {
        const root = createRoot()
        writeFileSync(join(root, 'docs/design/governance/audit-status.md'), toAuditStatusTable(VALID_FIELDS))

        const exitCode = run({
            argv: ['--release', '--today', '2026-12-05'],
            cwd: root,
            log: () => undefined,
        })

        expect(exitCode).toBe(1)
    })
})
