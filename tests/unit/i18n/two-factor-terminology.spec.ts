import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ENABLED_LOCALE_CODES } from '@/i18n/config/locale-registry'

/**
 * 2FA 备份码 / 独立恢复码命名口径（见 docs/design/governance/2026-12-15-phase38-registration.md）。
 *
 * 2FA 功能统一使用「备份码 / backup codes」口径；独立邮箱恢复功能保留
 * 「恢复码 / recovery codes」口径，防止后续翻译再次混用两套名字。
 */
type Messages = Record<string, unknown>

interface LocaleTermRule {
    backup: RegExp
    recovery: RegExp
}

const LOCALE_RULES: Record<string, LocaleTermRule> = {
    'zh-CN': { backup: /备份码/u, recovery: /恢复码/u },
    'zh-TW': { backup: /備份碼/u, recovery: /恢復碼/u },
    'en-US': { backup: /backup codes?/iu, recovery: /recovery codes?/iu },
    'ja-JP': { backup: /バックアップコード/u, recovery: /復旧コード/u },
    'ko-KR': { backup: /백업 코드/u, recovery: /복구 코드/u },
    'es-ES': { backup: /códigos? de respaldo/iu, recovery: /códigos? de recuperación/iu },
    'fr-FR': { backup: /codes? de secours/iu, recovery: /codes? de récupération/iu },
    'de-DE': { backup: /Sicherungscodes?/iu, recovery: /Wiederherstellungscodes?/iu },
    'ru-RU': { backup: /резервн[а-яё]*\s+код/iu, recovery: /код[а-яё]*\s+восстановления/iu },
    'pt-BR': { backup: /códigos? de backup/iu, recovery: /códigos? de recuperação/iu },
    'id-ID': { backup: /kode cadangan/iu, recovery: /kode pemulihan/iu },
    'vi-VN': { backup: /mã dự phòng/iu, recovery: /mã khôi phục/iu },
    'tr-TR': { backup: /yedek kod/iu, recovery: /kurtarma kod/iu },
    'it-IT': { backup: /codic[ei] di backup/iu, recovery: /codic[ei] di recupero/iu },
    'nl-NL': { backup: /back-upcodes?/iu, recovery: /herstelcodes?/iu },
    'pl-PL': { backup: /kod(ów|em|y|u)? zapasow/iu, recovery: /kod(ów|em|y|u)? odzyskiwani/iu },
    'th-TH': { backup: /รหัสสำรอง/u, recovery: /รหัสกู้คืน/u },
}

const SECURITY_TWO_FACTOR_BACKUP_KEYS = [
    'backupTitle',
    'backupDesc',
    'copy',
    'download',
    'backupRegenerate',
    'backupRegenerateTip',
    'backupRegenerateSuccess',
    'backupRegenerateFailed',
    'backupRegenerateFailedDetail',
    'backupRegenerateTitle',
    'backupRegenerateHint',
    'lostAccessNotice',
] as const

const SECURITY_FLOW_BACKUP_KEYS = [
    'enabledSuccess',
    'codesCopied',
    'codesDownloaded',
] as const

const AUTH_TWO_FACTOR_BACKUP_KEYS = [
    'tabBackup',
    'backupHint',
    'backupLabel',
    'backupTip',
    'backupPlaceholder',
] as const

function readModule(locale: string, moduleName: string): Messages {
    const file = join(import.meta.dirname, '..', '..', '..', 'i18n', 'locales', locale, `${moduleName}.json`)
    return JSON.parse(readFileSync(file, 'utf8')) as Messages
}

function lookup(messages: Messages, path: string): string {
    let current: unknown = messages
    for (const segment of path.split('.')) {
        if (typeof current !== 'object' || current === null || Array.isArray(current)) {
            return ''
        }
        current = (current as Messages)[segment]
    }
    return typeof current === 'string' ? current : ''
}

function expectBackupTerm(locale: string, rule: LocaleTermRule, key: string, value: string): void {
    expect(value, `${locale} ${key} 缺失`).not.toBe('')
    expect(rule.recovery.test(value), `${locale} ${key} 混入恢复码用语：${value}`).toBe(false)
    expect(rule.backup.test(value), `${locale} ${key} 未使用备份码用语：${value}`).toBe(true)
}

describe('2FA 备份码 / 恢复码命名口径', () => {
    it.each(ENABLED_LOCALE_CODES)('%s 的 2FA 备份码文案只使用备份码口径', (locale) => {
        const rule = LOCALE_RULES[locale]
        expect(rule, locale).toBeTruthy()
        if (!rule) {
            return
        }
        const security = readModule(locale, 'security')
        const auth = readModule(locale, 'auth')

        for (const key of SECURITY_TWO_FACTOR_BACKUP_KEYS) {
            const value = lookup(security, `security.twoFactor.${key}`)
            expectBackupTerm(locale, rule, `security.twoFactor.${key}`, value)
        }
        for (const key of SECURITY_FLOW_BACKUP_KEYS) {
            const value = lookup(security, `security.flow.${key}`)
            expectBackupTerm(locale, rule, `security.flow.${key}`, value)
        }
        for (const key of AUTH_TWO_FACTOR_BACKUP_KEYS) {
            const value = lookup(auth, `auth.login.twoFactor.${key}`)
            expectBackupTerm(locale, rule, `auth.login.twoFactor.${key}`, value)
        }
    })

    it.each(ENABLED_LOCALE_CODES)('%s 的独立恢复码功能保持恢复码口径', (locale) => {
        const rule = LOCALE_RULES[locale]
        expect(rule, locale).toBeTruthy()
        if (!rule) {
            return
        }
        const security = readModule(locale, 'security')
        const recoveryTitle = lookup(security, 'security.recoveryCodes.title')
        expect(rule.recovery.test(recoveryTitle), `${locale} recoveryCodes.title 未使用恢复码用语：${recoveryTitle}`).toBe(true)
        expect(rule.backup.test(recoveryTitle), `${locale} recoveryCodes.title 混入备份码用语：${recoveryTitle}`).toBe(false)

        const factorRecovery = lookup(security, 'security.channelChange.factorRecoveryCode')
        expect(rule.recovery.test(factorRecovery), `${locale} factorRecoveryCode 未使用恢复码用语：${factorRecovery}`).toBe(true)
        expect(rule.backup.test(factorRecovery), `${locale} factorRecoveryCode 混入备份码用语：${factorRecovery}`).toBe(false)

        const factorBackup = lookup(security, 'security.recoveryCodes.factorBackup')
        expectBackupTerm(locale, rule, 'security.recoveryCodes.factorBackup', factorBackup)
    })
})
