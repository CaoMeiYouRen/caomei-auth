import { describe, expect, it } from 'vitest'
import { EMAIL_MESSAGE_LOCALES, getEmailTranslator, resolveEmailLocale } from '@/server/utils/email/i18n'
import { ENABLED_LOCALE_CODES } from '@/i18n/config/locale-registry'

describe('server/utils/email/i18n', () => {
    it('registers email messages for every enabled locale', () => {
        /* 启用语言漏补 import 时邮件会静默回落 zh-CN，必须由门禁拦住 */
        expect([...EMAIL_MESSAGE_LOCALES].sort()).toEqual([...ENABLED_LOCALE_CODES].sort())
    })

    it('translates chrome and message copy in both locales', () => {
        const zh = getEmailTranslator('zh-CN')
        const en = getEmailTranslator('en-US')

        expect(zh('email.chrome.greeting')).toBe('您好！')
        expect(en('email.chrome.greeting')).toBe('Hello!')
        expect(zh('email.verification.buttonText')).toBe('验证邮箱地址')
        expect(en('email.verification.buttonText')).toBe('Verify email address')

        const zhTw = getEmailTranslator('zh-TW')
        expect(zhTw('email.chrome.greeting')).toBe('您好！')
        expect(zhTw('email.verification.buttonText')).toBe('驗證電子郵件地址')

        /* ja-JP 已启用：邮件必须命中日文，防止 EMAIL_MESSAGES 误指向其他语言文件 */
        const ja = getEmailTranslator('ja-JP')
        expect(ja('email.chrome.greeting')).toBe('こんにちは！')
        expect(ja('email.verification.buttonText')).toBe('メールアドレスを確認')

        /* ko-KR 已启用：同样必须命中韩文 */
        const ko = getEmailTranslator('ko-KR')
        expect(ko('email.chrome.greeting')).toBe('안녕하세요!')
        expect(ko('email.verification.buttonText')).toBe('이메일 주소 확인')

        /* es-ES 已启用：邮件必须命中西班牙语，而不是静默回退 zh-CN */
        const es = getEmailTranslator('es-ES')
        expect(es('email.chrome.greeting')).toBe('¡Hola!')
        expect(es('email.verification.buttonText')).toBe('Verificar dirección de correo')
        expect(es('email.verification.subject', { appName: 'Demo' })).toContain('Demo')

        /* de-DE 已启用：邮件必须命中德语 */
        const de = getEmailTranslator('de-DE')
        expect(de('email.chrome.greeting')).toBe('Hallo!')
        expect(de('email.verification.buttonText')).toBe('E-Mail-Adresse bestätigen')

        /* fr-FR 已启用：邮件必须命中法语 */
        const fr = getEmailTranslator('fr-FR')
        expect(fr('email.chrome.greeting')).toBe('Bonjour !')
        expect(fr('email.verification.buttonText')).toBe('Vérifier l\'adresse e-mail')

        /* ru-RU 已启用：邮件必须命中俄语 */
        const ru = getEmailTranslator('ru-RU')
        expect(ru('email.chrome.greeting')).toBe('Здравствуйте!')
        expect(ru('email.verification.buttonText')).toBe('Подтвердить адрес электронной почты')
        expect(ru('email.verification.subject', { appName: 'Demo' })).toContain('Demo')

        /* pt-BR 已启用：邮件必须命中巴西葡萄牙语 */
        const pt = getEmailTranslator('pt-BR')
        expect(pt('email.chrome.greeting')).toBe('Olá!')
        expect(pt('email.verification.buttonText')).toBe('Verificar endereço de e-mail')
        expect(pt('email.verification.subject', { appName: 'Demo' })).toContain('Demo')

        /* id-ID 已启用：邮件必须命中印尼语 */
        const id = getEmailTranslator('id-ID')
        expect(id('email.chrome.greeting')).toBe('Halo!')
        expect(id('email.verification.buttonText')).toBe('Verifikasi alamat email')
        expect(id('email.verification.subject', { appName: 'Demo' })).toContain('Demo')

        /* vi-VN 已启用：邮件必须命中越南语 */
        const vi = getEmailTranslator('vi-VN')
        expect(vi('email.chrome.greeting')).toBe('Xin chào!')
        expect(vi('email.verification.buttonText')).toBe('Xác minh địa chỉ email')
        expect(vi('email.verification.subject', { appName: 'Demo' })).toContain('Demo')

        /* tr-TR 已启用：邮件必须命中土耳其语 */
        const tr = getEmailTranslator('tr-TR')
        expect(tr('email.chrome.greeting')).toBe('Merhaba!')
        expect(tr('email.verification.buttonText')).toBe('E-posta adresini doğrulayın')
        expect(tr('email.verification.subject', { appName: 'Demo' })).toContain('Demo')

        /* it-IT 已启用：邮件必须命中意大利语 */
        const itTranslator = getEmailTranslator('it-IT')
        expect(itTranslator('email.chrome.greeting')).toBe('Ciao!')
        expect(itTranslator('email.verification.buttonText')).toBe('Verifica indirizzo email')
        expect(itTranslator('email.verification.subject', { appName: 'Demo' })).toContain('Demo')

        /* nl-NL 已启用：邮件必须命中荷兰语 */
        const nlTranslator = getEmailTranslator('nl-NL')
        expect(nlTranslator('email.chrome.greeting')).toBe('Hallo!')
        expect(nlTranslator('email.verification.buttonText')).toBe('E-mailadres verifiëren')
        expect(nlTranslator('email.verification.subject', { appName: 'Demo' })).toContain('Demo')

        /* pl-PL 已启用：邮件必须命中波兰语 */
        const plTranslator = getEmailTranslator('pl-PL')
        expect(plTranslator('email.chrome.greeting')).toBe('Cześć!')
        expect(plTranslator('email.verification.buttonText')).toBe('Zweryfikuj adres e-mail')
        expect(plTranslator('email.verification.subject', { appName: 'Demo' })).toContain('Demo')

        /* th-TH 已启用：邮件必须命中泰语 */
        const thTranslator = getEmailTranslator('th-TH')
        expect(thTranslator('email.chrome.greeting')).toBe('สวัสดี!')
        expect(thTranslator('email.verification.buttonText')).toBe('ยืนยันที่อยู่อีเมล')
        expect(thTranslator('email.verification.subject', { appName: 'Demo' })).toContain('Demo')
    })

    it('interpolates named parameters and leaves unknown ones intact', () => {
        const t = getEmailTranslator('en-US')

        expect(t('email.verification.subject', { appName: 'Demo' })).toBe('Verify your Demo email address')
        expect(t('email.loginOtp.preheader', { code: '123456' })).toBe('Your sign-in code is 123456')
        expect(t('email.verification.subject')).toContain('{appName}')
    })

    it('falls back to zh-CN for unknown locales, then to the key', () => {
        const t = getEmailTranslator('xx-XX')

        expect(t('email.chrome.greeting')).toBe('您好！')
        expect(t('email.missing.key')).toBe('email.missing.key')
    })

    it('prefers request locale, then user locale, then the default', () => {
        const request = new Request('https://example.com/api', { headers: { 'accept-language': 'en-US' } })

        expect(resolveEmailLocale({ request, userLocale: 'zh-CN' })).toBe('en-US')
        expect(resolveEmailLocale({ userLocale: 'en-US' })).toBe('en-US')
        expect(resolveEmailLocale({})).toBe('zh-CN')
    })
})
