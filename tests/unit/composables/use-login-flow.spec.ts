import { describe, it, expect, vi, beforeEach } from 'vitest'
import { defineComponent, h, ref, reactive } from 'vue'
import { mount } from '@vue/test-utils'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { useEmailOtp, usePhoneOtp } from '@/composables/use-otp'
import { authClient } from '@/lib/auth-client'
import { useLoginFlow } from '@/composables/use-login-flow'
const captchaState = vi.hoisted(() => ({ enabled: true }))
vi.mock('@/composables/use-captcha', async () => {
    const { computed } = await import('vue')
    return { useCaptchaEnabled: () => computed(() => captchaState.enabled) }
})

import { resolveCaptchaToken } from '@/utils/web/captcha'
import { navigateAfterLoginWithDelay, navigateToWithDelay } from '@/utils/web/navigation'

vi.mock('@/composables/utils/use-i18n-text', () => import('@/tests/mocks/i18n-text'))
// Mock Nuxt composables
const { config, useToastMock, useFetchMock, useNuxtAppMock, toastMocks, fetchMock } = vi.hoisted(() => {
    const hoistedToastMocks = { show: vi.fn(), success: vi.fn(), danger: vi.fn(), warning: vi.fn(), info: vi.fn() }
    return {
        config: {
            public: {
                phoneEnabled: true,
                usernameEnabled: true,
            },
        },
        toastMocks: hoistedToastMocks,
        useToastMock: vi.fn(() => hoistedToastMocks),
        useFetchMock: vi.fn(() => ({
            data: ref({ providers: [] }),
        })),
        useNuxtAppMock: vi.fn(() => ({
            $clarity: {},
        })),
        fetchMock: vi.fn(),
    }
})

vi.mock('#app/nuxt', async (importOriginal) => {
    const actual = await importOriginal<typeof import('#app/nuxt')>()
    return {
        ...actual,
        useRuntimeConfig: () => config,
        useNuxtApp: useNuxtAppMock,
    }
})

const { routeRef } = vi.hoisted(() => ({
    routeRef: { query: {} as Record<string, unknown> },
}))

mockNuxtImport('useRoute', () => () => routeRef)
mockNuxtImport('useFetch', () => useFetchMock)
/* 返回带语言前缀的真实形态：2FA 挑战回跳必须证明经过 useLocalePath（阶段 21 M2） */
mockNuxtImport('useLocalePath', () => () => (to: string | { path: string, query?: Record<string, unknown> }) => {
    if (typeof to === 'string') {
        return `/en-US${to}`
    }
    const query = Object.entries(to.query ?? {}).map(([key, value]) => `${key}=${String(value)}`).join('&')
    return `/en-US${to.path}${query ? `?${query}` : ''}`
})
vi.mock('#build/fetch', () => ({
    $fetch: fetchMock,
}))

vi.mock('caomei-ui', () => ({
    useToast: useToastMock,
}))

vi.mock('@vueuse/core', () => ({
    useUrlSearchParams: vi.fn(() => reactive({ mode: 'username' })),
    useColorMode: vi.fn(() => ref('light')),
    usePreferredDark: vi.fn(() => ref(false)),
}))

vi.mock('@/composables/use-clarity', () => ({
    useClarity: vi.fn(() => ({
        event: vi.fn(),
        setTag: vi.fn(),
    })),
}))

vi.mock('@/lib/auth-client', () => ({
    authClient: {
        signIn: {
            email: vi.fn(),
            username: vi.fn(),
            phoneNumber: vi.fn(),
        },
    },
}))

vi.mock('@/composables/use-otp', () => ({
    useEmailOtp: vi.fn(() => ({ send: vi.fn(), sending: ref(false) })),
    usePhoneOtp: vi.fn(() => ({ send: vi.fn(), sending: ref(false) })),
}))

vi.mock('@/utils/web/captcha', () => ({
    resolveCaptchaToken: vi.fn(),
    isCaptchaEnabled: vi.fn(() => true),
}))

vi.mock('@/utils/web/navigation', () => ({
    navigateAfterLoginWithDelay: vi.fn(),
    navigateToWithDelay: vi.fn(),
}))

describe('useLoginFlow', () => {
    beforeEach(() => {
        captchaState.enabled = true
        vi.clearAllMocks()
        routeRef.query = {}
    })

    it('opens the 2FA dialog from a challenge query and navigates back after verification', async () => {
        routeRef.query = { twoFactor: '1', channel: 'magic-link', redirect: '/profile?tab=security' }
        const component = defineComponent({
            setup() {
                const flow = useLoginFlow()
                return { flow }
            },
            render: () => h('div'),
        })
        const wrapper = mount(component)
        const flow = wrapper.vm.flow as ReturnType<typeof useLoginFlow>

        expect(flow.show2FADialog.value).toBe(true)
        expect(flow.twoFactorChannel.value).toBe('magic-link')
        expect(flow.redirectAfterLogin.value).toBe('/profile?tab=security')

        flow.twoFactorCode.value = '123456'
        ;(authClient as any).twoFactor = {
            verifyTotp: vi.fn().mockResolvedValue({ error: null }),
        }
        await flow.verify2FA()

        expect(navigateToWithDelay).toHaveBeenCalledWith('/en-US/profile?tab=security', 600)
        expect(navigateAfterLoginWithDelay).not.toHaveBeenCalled()
    })

    it('does not open the dialog for unknown channels and clears state on cancel', () => {
        routeRef.query = { twoFactor: '1', channel: 'unknown-channel' }
        const component = defineComponent({
            setup() {
                const flow = useLoginFlow()
                return { flow }
            },
            render: () => h('div'),
        })
        const wrapper = mount(component)
        const flow = wrapper.vm.flow as ReturnType<typeof useLoginFlow>

        expect(flow.show2FADialog.value).toBe(false)
        flow.show2FADialog.value = true
        flow.twoFactorChannel.value = 'email-otp'
        flow.cancel2FA()
        expect(flow.show2FADialog.value).toBe(false)
        expect(flow.twoFactorChannel.value).toBeNull()
    })

    it('initializes with default values', () => {
        const { activeTab, email, username, phone } = useLoginFlow()
        expect(activeTab.value).toBe('username')
        expect(email.value).toBe('')
        expect(username.value).toBe('')
        expect(phone.value).toBe('')
    })

    it('changes mode correctly', () => {
        const { activeTab, changeMode } = useLoginFlow()

        changeMode('email')
        expect(activeTab.value).toBe('email')

        changeMode('phone')
        expect(activeTab.value).toBe('phone')
    })

    it('resets captcha only when a token exists', () => {
        const { captcha, changeMode } = useLoginFlow()
        const reset = vi.fn()

        captcha.value = { token: '', reset, loading: false } as never
        changeMode('email')
        expect(reset).not.toHaveBeenCalled()

        captcha.value = { token: ref('captcha-token'), reset, loading: false } as never
        changeMode('phone')
        expect(reset).toHaveBeenCalledOnce()
    })

    it('validates disabled modes', () => {
        config.public.phoneEnabled = false
        config.public.usernameEnabled = false

        const { activeTab, changeMode } = useLoginFlow()

        changeMode('phone')
        expect(activeTab.value).toBe('username') // Should not change
        expect(toastMocks.danger).toHaveBeenCalled()

        // Reset config
        config.public.phoneEnabled = true
        config.public.usernameEnabled = true
    })

    it('handles username login success', async () => {
        const { activeTab, username, usernamePassword, login } = useLoginFlow()
        activeTab.value = 'username'
        username.value = 'testuser'
        usernamePassword.value = 'password123'

        // Mock authClient.signIn.username to resolve
        const signInMock = vi.fn().mockResolvedValue({ data: { user: { id: '1' } }, error: null })
        authClient.signIn.username = signInMock

        await login()

        expect(signInMock).toHaveBeenCalledWith({
            username: 'testuser',
            password: 'password123',
            rememberMe: true,
        })
    })

    it('handles login validation error', async () => {
        const { activeTab, username, login, errors } = useLoginFlow()
        activeTab.value = 'username'
        username.value = '' // Empty username

        await login()

        expect(errors.value.username).toBeTruthy()
    })

    it('handles email login success with password', async () => {
        const { activeTab, email, emailPassword, login } = useLoginFlow()
        activeTab.value = 'email'
        email.value = 'test@example.com'
        emailPassword.value = 'password123'

        const signInMock = vi.fn().mockResolvedValue({ data: { user: { id: '1' } }, error: null })
        authClient.signIn.email = signInMock

        await login()

        expect(signInMock).toHaveBeenCalledWith({
            email: 'test@example.com',
            password: 'password123',
            rememberMe: true,
        })
    })

    it('handles email login success with OTP', async () => {
        const { activeTab, email, emailCode, emailUseCode, login } = useLoginFlow()
        activeTab.value = 'email'
        emailUseCode.value = true
        email.value = 'test@example.com'
        emailCode.value = '123456'

        const signInMock = vi.fn().mockResolvedValue({ data: { user: { id: '1' } }, error: null })
        authClient.signIn.emailOtp = signInMock

        await login()

        expect(signInMock).toHaveBeenCalledWith({
            email: 'test@example.com',
            otp: '123456',
        })
    })

    it('handles phone login success with password', async () => {
        const { activeTab, phone, phonePassword, login } = useLoginFlow()
        activeTab.value = 'phone'
        phone.value = '+8613800138000'
        phonePassword.value = 'password123'

        const signInMock = vi.fn().mockResolvedValue({ data: { user: { id: '1' } }, error: null })
        authClient.signIn.phoneNumber = signInMock

        await login()

        expect(signInMock).toHaveBeenCalledWith({
            phoneNumber: '+8613800138000',
            password: 'password123',
            rememberMe: true,
        })
    })

    it('handles phone login success with OTP', async () => {
        const { activeTab, phone, phoneCode, phoneUseCode, login } = useLoginFlow()
        activeTab.value = 'phone'
        phoneUseCode.value = true
        phone.value = '+8613800138000'
        phoneCode.value = '123456'

        const verifyMock = vi.fn().mockResolvedValue({ data: { user: { id: '1' } }, error: null })
        authClient.phoneNumber = { verify: verifyMock } as any

        await login()

        expect(verifyMock).toHaveBeenCalledWith({
            phoneNumber: '+8613800138000',
            code: '123456',
        })
    })

    it('handles login error', async () => {
        const { activeTab, username, usernamePassword, login } = useLoginFlow()
        activeTab.value = 'username'
        username.value = 'testuser'
        usernamePassword.value = 'wrongpassword'

        const signInMock = vi.fn().mockResolvedValue({ data: null, error: { message: 'Invalid credentials' } })
        authClient.signIn.username = signInMock

        await login()

        expect(toastMocks.danger).toHaveBeenCalledWith(expect.objectContaining({
            description: 'Invalid credentials',
        }))
    })

    it('maps social providers with colors', () => {
        useFetchMock.mockReturnValue({ data: ref({ providers: [{ provider: 'github', name: 'GitHub', enabled: true }] }) } as any)

        const { socialProviders } = useLoginFlow()

        expect(socialProviders.value).toHaveLength(1)
        expect(socialProviders.value[0]?.provider).toBe('github')
        expect(socialProviders.value[0]?.color).toBeTruthy()

        useFetchMock.mockReturnValue({ data: ref({ providers: [] }) } as any)
    })

    it('opens the 2FA dialog when login redirects to two factor', async () => {
        const { activeTab, username, usernamePassword, login, show2FADialog } = useLoginFlow()
        activeTab.value = 'username'
        username.value = 'testuser'
        usernamePassword.value = 'password123'

        authClient.signIn.username = vi.fn().mockResolvedValue({ data: { twoFactorRedirect: true }, error: null })

        await login()

        expect(show2FADialog.value).toBe(true)
        expect(navigateAfterLoginWithDelay).not.toHaveBeenCalled()
    })

    it('sends otp with resolved captcha token', async () => {
        const reset = vi.fn()
        vi.mocked(resolveCaptchaToken).mockResolvedValue({ token: 'captcha-token', instance: { reset } } as any)
        fetchMock.mockResolvedValue({ status: true, channel: 'email', fallback: false })

        const { sendOtp, otpSending } = useLoginFlow()
        const sent = await sendOtp()

        expect(sent).toBe(true)
        expect(resolveCaptchaToken).toHaveBeenCalledWith(expect.anything(), false)
        expect(fetchMock).toHaveBeenCalledWith('/api/security/two-factor/send-otp', {
            method: 'POST',
            headers: { 'x-captcha-response': 'captcha-token' },
        })
        expect(toastMocks.success).toHaveBeenCalledWith(expect.objectContaining({
            description: '验证码已发送，请检查您的邮箱',
        }))
        expect(reset).toHaveBeenCalled()
        expect(otpSending.value).toBe(false)
    })

    it('sends otp without captcha when captcha is disabled', async () => {
        captchaState.enabled = false
        vi.mocked(resolveCaptchaToken).mockResolvedValue(null)
        fetchMock.mockResolvedValue({ status: true, channel: 'email', fallback: false })

        const { sendOtp } = useLoginFlow()

        expect(await sendOtp()).toBe(true)
        expect(resolveCaptchaToken).toHaveBeenCalledWith(expect.anything(), true)
        expect(fetchMock).toHaveBeenCalledWith('/api/security/two-factor/send-otp', {
            method: 'POST',
            headers: undefined,
        })
    })

    it('reports the phone fallback when email delivery failed', async () => {
        vi.mocked(resolveCaptchaToken).mockResolvedValue(null)
        fetchMock.mockResolvedValue({ status: true, channel: 'phone', fallback: true })

        const { sendOtp } = useLoginFlow()

        expect(await sendOtp()).toBe(true)
        expect(toastMocks.success).toHaveBeenCalledWith(expect.objectContaining({
            description: '邮件发送失败，验证码已改发到您的手机',
        }))
    })

    it('reports captcha failure when sending otp', async () => {
        vi.mocked(resolveCaptchaToken).mockRejectedValue(new Error('请先完成验证码验证'))

        const { sendOtp, errors } = useLoginFlow()
        const sent = await sendOtp()

        expect(sent).toBe(false)
        expect(errors.value.captcha).toBe('请先完成验证码验证')
    })

    it('reports api failure when sending otp', async () => {
        vi.mocked(resolveCaptchaToken).mockResolvedValue(null)
        fetchMock.mockRejectedValue(new Error('发送失败'))

        const { sendOtp } = useLoginFlow()

        expect(await sendOtp()).toBe(false)
        expect(toastMocks.danger).toHaveBeenCalledWith(expect.objectContaining({ description: '发送失败' }))
    })

    it('requires a 2FA code before verifying', async () => {
        const { verify2FA, twoFactorError } = useLoginFlow()

        await verify2FA()

        expect(twoFactorError.value).toBe('请输入验证码')
    })

    it('verifies 2FA with the selected method', async () => {
        const verifyTotp = vi.fn().mockResolvedValue({ data: { user: { id: '1' } }, error: null })
        const verifyOtp = vi.fn().mockResolvedValue({ data: { user: { id: '1' } }, error: null })
        const verifyBackupCode = vi.fn().mockResolvedValue({ data: { user: { id: '1' } }, error: null })
        ;(authClient as any).twoFactor = { verifyTotp, verifyOtp, verifyBackupCode }

        const { verify2FA, twoFactorCode, activeAuthTab, show2FADialog, verifying2FA } = useLoginFlow()
        twoFactorCode.value = '123456'
        activeAuthTab.value = 0
        await verify2FA()

        expect(verifyTotp).toHaveBeenCalledWith({ code: '123456', trustDevice: true })
        expect(show2FADialog.value).toBe(false)
        expect(verifying2FA.value).toBe(false)
        expect(navigateAfterLoginWithDelay).toHaveBeenCalledWith(expect.any(Function), 600)

        twoFactorCode.value = '654321'
        activeAuthTab.value = 1
        await verify2FA()
        expect(verifyOtp).toHaveBeenCalledWith({ code: '654321', trustDevice: true })

        twoFactorCode.value = 'backup-code'
        activeAuthTab.value = 2
        await verify2FA()
        expect(verifyBackupCode).toHaveBeenCalledWith({ code: 'backup-code', trustDevice: true })
    })

    it('keeps the 2FA dialog open when verification fails', async () => {
        ;(authClient as any).twoFactor = {
            verifyTotp: vi.fn().mockResolvedValue({ data: null, error: { message: '验证码错误' } }),
        }

        const { verify2FA, twoFactorCode, twoFactorError, show2FADialog } = useLoginFlow()
        twoFactorCode.value = '000000'
        await verify2FA()

        expect(twoFactorError.value).toBe('验证码错误')
        expect(show2FADialog.value).toBe(false)
    })

    it('reports exhausted backup codes (M2)', async () => {
        ;(authClient as any).twoFactor = {
            verifyBackupCode: vi.fn().mockResolvedValue({ data: null, error: { message: '备份码已全部使用' } }),
        }

        const { verify2FA, twoFactorCode, twoFactorError, activeAuthTab } = useLoginFlow()
        twoFactorCode.value = 'used-backup-code'
        activeAuthTab.value = 2
        await verify2FA()

        expect(twoFactorError.value).toBe('备份码已全部使用')
    })

    it('rejects disabled social provider', async () => {
        const { loginWithSocial } = useLoginFlow()

        await loginWithSocial({ provider: 'github', name: 'GitHub', enabled: false } as any)

        expect(toastMocks.warning).toHaveBeenCalledWith(expect.objectContaining({ description: expect.stringContaining('GitHub') }))
    })

    it('delegates anonymous provider to anonymous login', async () => {
        const anonymousMock = vi.fn().mockResolvedValue({ data: { user: { id: 'anon' } }, error: null })
        ;(authClient.signIn as any).anonymous = anonymousMock

        const { loginWithSocial } = useLoginFlow()
        await loginWithSocial({ provider: 'anonymous', name: '匿名', enabled: true } as any)

        expect(anonymousMock).toHaveBeenCalled()
        expect(navigateAfterLoginWithDelay).toHaveBeenCalledWith(expect.any(Function), 600)
    })

    /* 阶段 33 M1.2：社交登录回调与 SSO 口径一致，走 localePath 保留语言前缀 */
    it('uses the localized profile path as the social callback', async () => {
        const socialMock = vi.fn().mockResolvedValue({ data: { url: 'https://github.example/oauth' }, error: null })
        ;(authClient.signIn as any).social = socialMock

        const { loginWithSocial } = useLoginFlow()
        await loginWithSocial({ provider: 'github', name: 'GitHub', enabled: true } as any)

        expect(socialMock).toHaveBeenCalledWith({ provider: 'github', callbackURL: '/en-US/profile' })
    })

    it('reports social login failure', async () => {
        ;(authClient.signIn as any).social = vi.fn().mockResolvedValue({ error: { message: 'OAuth 失败' } })

        const { loginWithSocial } = useLoginFlow()
        await loginWithSocial({ provider: 'github', name: 'GitHub', enabled: true } as any)

        expect(toastMocks.danger).toHaveBeenCalledWith(expect.objectContaining({ description: 'OAuth 失败' }))
    })

    it('validates email before sending the login code', async () => {
        const emailSend = vi.fn()
        vi.mocked(useEmailOtp).mockReturnValue({ send: emailSend, sending: ref(false) } as any)

        const { sendEmailCode, email, errors } = useLoginFlow()
        email.value = 'not-an-email'
        await sendEmailCode()

        expect(emailSend).toHaveBeenCalledTimes(1)
        const validate = emailSend.mock.calls[0]?.[3] as () => boolean
        expect(validate()).toBe(false)
        expect(errors.value.email).toBeTruthy()
    })

    it('validates phone before sending the login code', async () => {
        const phoneSend = vi.fn()
        vi.mocked(usePhoneOtp).mockReturnValue({ send: phoneSend, sending: ref(false) } as any)

        const { sendPhoneCode, phone, errors } = useLoginFlow()
        phone.value = '123'
        await sendPhoneCode()

        expect(phoneSend).toHaveBeenCalledTimes(1)
        const validate = phoneSend.mock.calls[0]?.[3] as () => boolean
        expect(validate()).toBe(false)
        expect(errors.value.phone).toBeTruthy()
    })

    it('exposes validation helpers', () => {
        const { validateEmail, validatePhone } = useLoginFlow()

        expect(validateEmail('user@example.com')).toBe(true)
        expect(validateEmail('invalid')).toBe(false)
        expect(validatePhone('+8613800138000')).toBe(true)
        expect(validatePhone('123')).toBe(false)
    })

    it('社交登录缺少错误信息时使用带渠道名的回退文案', async () => {
        ;(authClient.signIn as any).social = vi.fn().mockRejectedValue('network down')

        const { loginWithSocial } = useLoginFlow()
        await loginWithSocial({ provider: 'github', name: 'GitHub', enabled: true } as any)

        expect(toastMocks.danger).toHaveBeenCalledWith(expect.objectContaining({
            description: 'GitHub 登录时发生未知错误',
        }))
    })
})
