import { describe, it, expect } from 'vitest'
import { isLoopbackRedirectUrl, isSafeRedirectUrl, sanitizeHttpUrl, splitRedirectUriInput, validateEmail, validatePhone, validateUrl, validateUsername, usernameValidator, nicknameValidator } from '@/utils/shared/validate'

describe('utils/validate', () => {
    describe('validateEmail', () => {
        it('accepts email with UTF-8 local part', () => {
            expect(validateEmail('测试@example.com')).toBe(true)
        })

        it('rejects email without TLD', () => {
            expect(validateEmail('user@example')).toBe(false)
        })

        it('rejects email containing underscore in domain', () => {
            expect(validateEmail('user@exa_mple.com')).toBe(false)
        })

        it('rejects email that uses IP address domain', () => {
            expect(validateEmail('user@192.168.0.1')).toBe(false)
        })
    })

    describe('validatePhone', () => {
        it('validates international numbers by default', () => {
            expect(validatePhone('+8613812345678')).toBe(true)
        })

        it('supports locale specific validation', () => {
            expect(validatePhone('+12025550123', 'en-US')).toBe(true)
        })

        it('rejects number missing plus prefix', () => {
            expect(validatePhone('13812345678')).toBe(false)
        })

        it('rejects malformed phone number', () => {
            expect(validatePhone('+123')).toBe(false)
        })

        it('accepts numbers when locale array includes matching region', () => {
            expect(validatePhone('+447911123456', ['en-GB', 'zh-CN'])).toBe(true)
        })
    })

    describe('validateUrl', () => {
        it('accepts http/https URLs with custom hostnames', () => {
            expect(validateUrl('https://internal-service')).toBe(true)
        })

        it('accepts URLs that use IP addresses', () => {
            expect(validateUrl('http://192.168.0.1')).toBe(true)
        })

        it('rejects URLs ending with a trailing dot', () => {
            expect(validateUrl('https://example.com.')).toBe(false)
        })

        it('rejects URLs without protocol prefix', () => {
            expect(validateUrl('example.com')).toBe(false)
        })

        it('rejects URLs using unsupported protocols', () => {
            expect(validateUrl('ftp://example.com')).toBe(false)
        })
    })

    describe('sanitizeHttpUrl', () => {
        it('keeps http(s) and same-origin relative paths', () => {
            expect(sanitizeHttpUrl('https://example.com/logo.png')).toBe('https://example.com/logo.png')
            expect(sanitizeHttpUrl('/uploads/logo.png')).toBe('/uploads/logo.png')
        })

        it('drops protocol-relative and executable URLs', () => {
            expect(sanitizeHttpUrl('//evil.example/logo.png')).toBeUndefined()
            expect(sanitizeHttpUrl('javascript:alert(1)')).toBeUndefined()
            expect(sanitizeHttpUrl('data:image/svg+xml,<svg/>')).toBeUndefined()
        })
    })

    describe('isLoopbackRedirectUrl', () => {
        it('只放行 http 回环主机', () => {
            expect(isLoopbackRedirectUrl(new URL('http://localhost:3000/cb'))).toBe(true)
            expect(isLoopbackRedirectUrl(new URL('http://127.0.0.1:3000/cb'))).toBe(true)
            expect(isLoopbackRedirectUrl(new URL('http://[::1]:3000/cb'))).toBe(true)
        })

        it('拒绝非回环主机、https 与带凭据的地址', () => {
            expect(isLoopbackRedirectUrl(new URL('http://192.168.1.50:8000/cb'))).toBe(false)
            expect(isLoopbackRedirectUrl(new URL('https://localhost:3000/cb'))).toBe(false)
            expect(isLoopbackRedirectUrl(new URL('http://user:pass@localhost:3000/cb'))).toBe(false)
        })
    })

    describe('splitRedirectUriInput', () => {
        it('保留 query 内的合法逗号', () => {
            expect(splitRedirectUriInput('https://a.example/cb?ids=1,2')).toEqual(['https://a.example/cb?ids=1,2'])
            expect(splitRedirectUriInput('https://a.example/cb?ids=1,2 https://b.example/cb')).toEqual([
                'https://a.example/cb?ids=1,2',
                'https://b.example/cb',
            ])
        })

        it('按逗号 / 换行拆分多个地址', () => {
            expect(splitRedirectUriInput('https://a.example/cb,https://b.example/cb')).toEqual([
                'https://a.example/cb',
                'https://b.example/cb',
            ])
            expect(splitRedirectUriInput('https://a.example/cb, https://b.example/cb')).toEqual([
                'https://a.example/cb',
                'https://b.example/cb',
            ])
            expect(splitRedirectUriInput('https://a.example/cb\nhttps://b.example/cb')).toEqual([
                'https://a.example/cb',
                'https://b.example/cb',
            ])
        })

        it('逗号后跟空白但非 scheme 时不拆断 query', () => {
            expect(splitRedirectUriInput('https://a.example/cb?ids=1, 2')).toEqual(['https://a.example/cb?ids=1, 2'])
        })

        it('分隔符位置只影响切分，不静默改写地址本体', () => {
            expect(splitRedirectUriInput('https://a.example/cb,')).toEqual(['https://a.example/cb,'])
            expect(splitRedirectUriInput(',https://a.example/cb')).toEqual(['https://a.example/cb'])
        })

        it('空串与纯分隔符得到空列表', () => {
            expect(splitRedirectUriInput('')).toEqual([])
            expect(splitRedirectUriInput(' , ,\n')).toEqual([])
        })
    })

    describe('isSafeRedirectUrl', () => {
        it('accepts http(s) and native app schemes', () => {
            expect(isSafeRedirectUrl('https://example.com/callback')).toBe(true)
            expect(isSafeRedirectUrl('http://127.0.0.1:3000/callback')).toBe(true)
            expect(isSafeRedirectUrl('com.example.app:/callback')).toBe(true)
        })

        it('rejects executable protocols and malformed values', () => {
            expect(isSafeRedirectUrl('javascript:alert(1)')).toBe(false)
            expect(isSafeRedirectUrl('data:text/html,<script>alert(1)</script>')).toBe(false)
            expect(isSafeRedirectUrl('file:///etc/passwd')).toBe(false)
            expect(isSafeRedirectUrl('not-a-url')).toBe(false)
        })

        it('rejects redirect URIs containing a fragment', () => {
            expect(isSafeRedirectUrl('https://example.com/callback#token')).toBe(false)
            expect(isSafeRedirectUrl('com.example.app:/callback#token')).toBe(false)
            // 空 fragment（只有 `#`）同样属于 fragment 组件，`new URL().hash` 会返回空串
            expect(isSafeRedirectUrl('https://example.com/callback#')).toBe(false)
        })

        it('still accepts query components and encoded hash characters', () => {
            expect(isSafeRedirectUrl('https://example.com/callback?state=abc&scope=openid%20profile')).toBe(true)
            expect(isSafeRedirectUrl('https://example.com/callback%23section')).toBe(true)
        })
    })

    describe('validateUsername & usernameValidator', () => {
        it('accepts usernames with dash and underscore', () => {
            expect(validateUsername('user_name-123')).toBe(true)
        })

        it('rejects usernames that are too short or contain spaces', () => {
            expect(validateUsername('u')).toBe(false)
            expect(validateUsername('user name')).toBe(false)
        })

        it('enforces maximum length boundary', () => {
            const maxLengthName = 'a'.repeat(36)
            const overflowName = 'a'.repeat(37)

            expect(validateUsername(maxLengthName)).toBe(true)
            expect(validateUsername(overflowName)).toBe(false)
        })

        it('blocks usernames that look like email addresses', () => {
            expect(usernameValidator('user@example.com')).toBe(false)
        })

        it('blocks usernames that look like phone numbers', () => {
            expect(usernameValidator('13812345678')).toBe(false)
        })

        it('allows compliant usernames', () => {
            expect(usernameValidator('valid_user')).toBe(true)
        })
    })

    describe('nicknameValidator', () => {
        it('accepts nicknames in valid range', () => {
            expect(nicknameValidator('昵称')).toBe(true)
        })

        it('accepts Latin accented letters', () => {
            expect(nicknameValidator('João')).toBe(true)
            expect(nicknameValidator('Conceição')).toBe(true)
            expect(nicknameValidator('Müller')).toBe(true)
            expect(nicknameValidator('Ñoño')).toBe(true)
        })

        it('rejects nicknames that are too short', () => {
            expect(nicknameValidator('a')).toBe(false)
        })

        it('rejects nicknames containing control characters or spaces', () => {
            const withControlCharacter = `a${String.fromCharCode(0x0008)}b`

            expect(nicknameValidator(withControlCharacter)).toBe(false)
            expect(nicknameValidator('包含 空格')).toBe(false)
            expect(nicknameValidator(`不含\u00A0断行`)).toBe(false)
        })

        it('rejects non-letter characters in the Latin-1 symbol range', () => {
            expect(nicknameValidator('a\u00D7b')).toBe(false)
            expect(nicknameValidator('a\u00F7b')).toBe(false)
            expect(nicknameValidator('a\u00BFb')).toBe(false)
        })

        it('validates upper length boundary correctly', () => {
            const maxLengthNickname = '好'.repeat(36)
            const overflowNickname = '好'.repeat(37)

            expect(nicknameValidator(maxLengthNickname)).toBe(true)
            expect(nicknameValidator(overflowNickname)).toBe(false)
        })
    })
})
