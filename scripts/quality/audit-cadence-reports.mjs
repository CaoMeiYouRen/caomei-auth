import { DEFAULT_EVIDENCE_PATH, normalizeDate } from './audit-cadence-lib.mjs'

function escapeInlineCode(value) {
    return String(value).replaceAll('`', '\'').replaceAll(/\r?\n/gu, ' ')
}

function formatFileList(files, limit = 12) {
    if (files.length === 0) {
        return '- 无'
    }

    const lines = files.slice(0, limit).map((file) => `- \`${escapeInlineCode(file)}\``)

    if (files.length > limit) {
        lines.push(`- …其余 ${files.length - limit} 个文件`)
    }

    return lines.join('\n')
}

function buildSummaryTable(fields) {
    return [
        '| 项 | 值 |',
        '| :--- | :--- |',
        `| tier | ${fields.tier ?? '—'} |`,
        `| externalExposure | ${fields.externalExposure ?? '—'} |`,
        `| securityCadence | ${fields.securityCadence ?? '—'} |`,
        `| uiCadence | ${fields.uiCadence ?? '—'} |`,
        `| lastAudit | ${fields.lastAudit ?? '—'} |`,
        `| lastSecurityAudit | ${fields.lastSecurityAudit ?? '—'}（${fields.lastSecurityAuditStatus ?? '—'}） |`,
        `| lastUiAudit | ${fields.lastUiAudit ?? '—'}（${fields.lastUiAuditStatus ?? '—'}） |`,
        `| nextAudit | ${fields.nextAudit ?? '—'} |`,
        `| evidencePath | ${fields.evidencePath ?? '—'} |`,
    ].join('\n')
}

function buildWarnings(validation) {
    if (validation.errors.length === 0 && validation.warnings.length === 0) {
        return '- 无'
    }

    return [
        ...validation.errors.map((item) => `- ❌ ${item}`),
        ...validation.warnings.map((item) => `- ⚠️ ${item}`),
    ].join('\n')
}

function auditStatusNeedsAttention(status) {
    return !['verified', 'closed'].includes(status)
}

export function buildWeeklyReport({ fields, validation, changes, today = new Date() }) {
    const todayText = normalizeDate(today)
    const changeErrors = changes.errors?.length ? `失败：${changes.errors.join('；')}` : '正常'

    return `# 周审计提醒（${todayText}）

> 由 Weekly Regression 生成。策略事实源：\`docs/design/governance/audit-status.md\`；执行后请把结论回复到本 Issue，并更新审计策略表与审计摘要。

## 当前策略

${buildSummaryTable(fields)}

## 检查结果

${buildWarnings(validation)}

## 本周变更（自各自最近一次审计）

- 安全敏感文件：${changes.security.length}（自 ${fields.lastSecurityAudit ?? '—'}）
- UI 影响文件：${changes.ui.length}（自 ${fields.lastUiAudit ?? '—'}）
- 变更采集：${changeErrors}

### 安全敏感文件

${formatFileList(changes.security)}

### UI 影响文件

${formatFileList(changes.ui)}

## 本周清单

- [ ] 安全：复核本周敏感 diff、Dependabot / Code Scanning / 安全公告与豁免台账；有告警时按 \`security-guardian\` C 类研判 + D 类复验。
- [ ] UI：若本周有页面 / 组件 / 样式 / i18n 变更，按 \`ui-validator\` 做定向审计；无变更则记录“不适用”。
- [ ] 每月首个周五：完成一次 \`deep\` 审计（安全 / UI 至少覆盖一项）。
- [ ] 发版前：按 \`pnpm audit:release\` 生成证据；有 blocker 时先修复并 \`verified\`。
- [ ] 更新 \`docs/design/governance/audit-status.md\` 的 \`lastAudit\` / \`lastSecurityAudit\` / \`lastSecurityAuditStatus\` / \`lastUiAudit\` / \`lastUiAuditStatus\` / \`nextAudit\`，审计摘要提交到 \`${fields.evidencePath ?? DEFAULT_EVIDENCE_PATH}\`。

## 命令

- 结构检查：\`pnpm audit:check\`
- 发版证据：\`pnpm audit:release\`
- 安全告警：\`pnpm security:alerts\`
`
}

export function buildReleaseReport({ fields, validation, changes, today = new Date(), strict = false }) {
    const todayText = normalizeDate(today)
    const hasStructuralErrors = validation.errors.length > 0
    const hasChangeErrors = (changes.errors?.length ?? 0) > 0
    const needsSecurityAudit = changes.security.length > 0 || auditStatusNeedsAttention(fields.lastSecurityAuditStatus)
    const needsUiAudit = changes.ui.length > 0 || auditStatusNeedsAttention(fields.lastUiAuditStatus)
    const overdue = Boolean(fields.nextAudit && fields.nextAudit < todayText)
    const blocking = hasStructuralErrors || hasChangeErrors || (strict && (needsSecurityAudit || needsUiAudit || overdue))

    const actions = []

    if (hasStructuralErrors) {
        actions.push('- ❌ 审计策略或证据不完整，门禁不可判定；先修复 `docs/design/governance/audit-status.md` 或证据文件。')
    }

    if (hasChangeErrors) {
        actions.push(`- ❌ 变更采集失败，不能按“无变更”放行：${changes.errors.join('；')}`)
    }

    if (needsSecurityAudit) {
        actions.push(`- ${strict ? '❌' : '⚠️'} 安全审计状态为 ${fields.lastSecurityAuditStatus ?? '未声明'}，或自 ${fields.lastSecurityAudit ?? '—'} 起存在安全敏感变更；发布前应完成 \`security-guardian\` 专项审计并记录结论。`)
    }

    if (needsUiAudit) {
        actions.push(`- ${strict ? '❌' : '⚠️'} UI 审计状态为 ${fields.lastUiAuditStatus ?? '未声明'}，或自 ${fields.lastUiAudit ?? '—'} 起存在 UI 影响变更；发布前应完成 \`ui-validator\` 审计并记录结论。`)
    }

    if (overdue) {
        actions.push(`- ${strict ? '❌' : '⚠️'} 审计已逾期：nextAudit=${fields.nextAudit}，今天=${todayText}。`)
    }

    if (actions.length === 0) {
        actions.push('- ✅ 未检测到需要补审计的变更。')
    }

    return `# 发版审计证据（${todayText}）

> 当前阶段为“先证据、后硬阻断”：本报告默认不阻断发布；下一阶段将使用 \`--strict\` 作为硬门禁。
> 策略事实源：\`docs/design/governance/audit-status.md\`。

## 当前策略

${buildSummaryTable(fields)}

## 检查结果

${buildWarnings(validation)}

## 发布前动作

${actions.join('\n')}

## 变更明细

### 安全敏感文件

${formatFileList(changes.security)}

### UI 影响文件

${formatFileList(changes.ui)}

## 结论

- 模式：${strict ? 'strict' : 'evidence'}
- 安全审计：${needsSecurityAudit ? '需要补证据' : '无需补证据'}
- UI 审计：${needsUiAudit ? '需要补证据' : '无需补证据'}
- 门禁：${blocking ? '阻断' : '放行（仅记录）'}${hasStructuralErrors ? '（证据不完整）' : ''}
`
}
