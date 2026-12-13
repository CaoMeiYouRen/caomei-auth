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

import { registerCaomeiLocales } from '@/plugins/caomei-locale'

describe('plugins/caomei-locale', () => {
    beforeEach(() => {
        registerLocale.mockClear()
    })

    it('按 Registry 的启用语言注册非预注册文案', async () => {
        await registerCaomeiLocales()
        const codes = registerLocale.mock.calls.map(([code]) => code).sort()
        expect(codes).toEqual(['de-DE', 'es-ES', 'fr-FR', 'ja-JP', 'ko-KR', 'pt-BR', 'ru-RU', 'zh-TW'])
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
})
