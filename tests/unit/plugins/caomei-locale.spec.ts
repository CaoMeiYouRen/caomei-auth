import { beforeEach, describe, expect, it, vi } from 'vitest'

const registerLocale = vi.hoisted(() => vi.fn())

vi.mock('caomei-ui', async (importOriginal) => {
    const actual = await importOriginal<typeof import('caomei-ui')>()
    return {
        ...actual,
        registerLocale: (code: string, messages: unknown) => {
            registerLocale(code, messages)
            actual.registerLocale(code as never, messages as never)
        },
    }
})

import { PRE_REGISTERED_LOCALES } from 'caomei-ui'
import { LOCALE_CODES } from '@/i18n/config/locale-registry'
import { registerCaomeiLocales } from '@/plugins/caomei-locale'

describe('plugins/caomei-locale', () => {
    beforeEach(() => {
        registerLocale.mockClear()
    })

    it('按 Registry 的启用语言注册非预注册文案', async () => {
        await registerCaomeiLocales()
        const codes = registerLocale.mock.calls.map(([code]) => code).sort()
        expect(codes).toEqual(['de-DE', 'es-ES', 'fr-FR', 'id-ID', 'it-IT', 'ja-JP', 'ko-KR', 'nl-NL', 'pl-PL', 'pt-BR', 'ru-RU', 'th-TH', 'tr-TR', 'vi-VN', 'zh-TW'])
    })

    it('只注册非预注册的启用语言', async () => {
        await registerCaomeiLocales([{ code: 'zh-CN' }, { code: 'en-US' }])
        expect(registerLocale).not.toHaveBeenCalled()

        await registerCaomeiLocales([{ code: 'zh-CN' }, { code: 'zh-TW' }, { code: 'ja-JP' }, { code: 'ko-KR' }, { code: 'es-ES' }, { code: 'de-DE' }, { code: 'fr-FR' }, { code: 'ru-RU' }, { code: 'pt-BR' }])
        expect(registerLocale).toHaveBeenCalledWith('zh-TW', expect.objectContaining({ pagination: expect.anything() }))
        expect(registerLocale).toHaveBeenCalledWith('ja-JP', expect.objectContaining({ pagination: expect.anything() }))
        expect(registerLocale).toHaveBeenCalledWith('ko-KR', expect.objectContaining({ pagination: expect.anything() }))
        expect(registerLocale).toHaveBeenCalledWith('es-ES', expect.objectContaining({ pagination: expect.anything() }))
        expect(registerLocale).toHaveBeenCalledWith('de-DE', expect.objectContaining({ pagination: expect.anything() }))
        expect(registerLocale).toHaveBeenCalledWith('fr-FR', expect.objectContaining({ pagination: expect.anything() }))
        expect(registerLocale).toHaveBeenCalledWith('ru-RU', expect.objectContaining({ pagination: expect.anything() }))
        expect(registerLocale).toHaveBeenCalledWith('pt-BR', expect.objectContaining({ pagination: expect.anything() }))
    })

    it('加载器覆盖全部 17 码的非预注册语言', async () => {
        await registerCaomeiLocales(LOCALE_CODES.map((code) => ({ code })))
        const expected = LOCALE_CODES
            .filter((code) => !(PRE_REGISTERED_LOCALES as readonly string[]).includes(code))
            .sort()
        expect(registerLocale.mock.calls.map(([code]) => code).sort()).toEqual(expected)
        for (const code of ['id-ID', 'it-IT', 'nl-NL', 'pl-PL', 'th-TH', 'tr-TR', 'vi-VN']) {
            expect(registerLocale).toHaveBeenCalledWith(code, expect.objectContaining({ pagination: expect.anything() }))
        }
    })
})
