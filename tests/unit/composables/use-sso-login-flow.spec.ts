import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { useSsoLoginFlow } from '@/composables/use-sso-login-flow'
import { authClient } from '@/lib/auth-client'

// Mock dependencies
vi.mock('@/lib/auth-client', () => ({
    authClient: {
        signIn: {
            sso: vi.fn(),
        },
    },
}))

const toastMocks = { show: vi.fn(), success: vi.fn(), danger: vi.fn(), warning: vi.fn(), info: vi.fn() }
vi.mock('caomei-ui', () => ({
    useToast: () => toastMocks,
}))

vi.mock('@/composables/utils/use-i18n-text', () => import('@/tests/mocks/i18n-text'))

// Mock onMounted to execute immediately
vi.mock('vue', async (importOriginal) => {
    const actual = await importOriginal<typeof import('vue')>()
    return {
        ...actual,
        onMounted: (fn: () => void) => fn(),
    }
})

// Stub globals
const useRouteMock = vi.hoisted(() => vi.fn())
mockNuxtImport('useRoute', () => useRouteMock)
/* 阶段 20 / RG-W7：返回带语言前缀的地址，断言回调真的带上了前缀（而非只锁对象形状） */
mockNuxtImport('useLocalePath', () => () => (to: string | { path: string, query?: Record<string, unknown> }) => {
    if (typeof to === 'string') {
        return `/en-US${to}`
    }
    const query = Object.entries(to.query ?? {}).map(([key, value]) => `${key}=${String(value)}`).join('&')
    return `/en-US${to.path}${query ? `?${query}` : ''}`
})

const fetchMock = vi.hoisted(() => vi.fn())
vi.mock('#build/fetch.mjs', () => ({
    $fetch: fetchMock,
}))

describe('useSsoLoginFlow', () => {
    beforeEach(() => {
        vi.clearAllMocks()
        useRouteMock.mockReturnValue({ query: {} })
        fetchMock.mockResolvedValue({ success: true, data: [] })
    })

    it('should load available providers on mount', async () => {
        const mockProviders = [{ id: 'p1', name: 'Provider 1' }]
        fetchMock.mockResolvedValue({ success: true, data: mockProviders })

        const { availableProviders } = useSsoLoginFlow()

        // Wait for async fetch (triggered by onMounted)
        await new Promise((resolve) => setTimeout(resolve, 0))

        expect(fetchMock).toHaveBeenCalledWith('/api/sso/providers/available', { method: 'GET' })
        expect(availableProviders.value).toEqual(mockProviders)
    })

    it('should handle load providers failure', async () => {
        const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
        fetchMock.mockRejectedValue(new Error('Network error'))

        const { availableProviders } = useSsoLoginFlow()
        await new Promise((resolve) => setTimeout(resolve, 0))

        expect(availableProviders.value).toEqual([])
        expect(consoleSpy).toHaveBeenCalled()
        consoleSpy.mockRestore()
    })

    it('should show error toast if query param exists', () => {
        useRouteMock.mockReturnValue({ query: { error: 'sso_failed' } })
        useSsoLoginFlow()
        expect(toastMocks.danger).toHaveBeenCalledWith(expect.objectContaining({
            title: 'SSO 登录失败',
        }))
    })

    it('should handle email sign in success', async () => {
        const { signInWithEmail, emailForm } = useSsoLoginFlow()

        emailForm.value.email = 'test@example.com'
        vi.mocked(authClient.signIn.sso).mockResolvedValue({ data: {}, error: null } as any)

        const promise = signInWithEmail()
        expect(emailForm.value.loading).toBe(true)
        await promise
        expect(emailForm.value.loading).toBe(false)

        expect(authClient.signIn.sso).toHaveBeenCalledWith({
            email: 'test@example.com',
            /* 阶段 20 / RG-B1：回调地址经 localePath 解析；mock 保留 query，值不变 */
            callbackURL: '/en-US/profile',
            errorCallbackURL: '/en-US/sso-login?error=sso_failed',
        })
    })

    it('should handle email sign in failure', async () => {
        const { signInWithEmail, emailForm } = useSsoLoginFlow()

        emailForm.value.email = 'test@example.com'
        vi.mocked(authClient.signIn.sso).mockResolvedValue({
            data: null,
            error: { message: 'Invalid email' },
        } as any)

        await signInWithEmail()

        expect(toastMocks.danger).toHaveBeenCalledWith(expect.objectContaining({
            description: 'Invalid email',
        }))
        expect(emailForm.value.loading).toBe(false)
    })

    it('should handle domain sign in success', async () => {
        const { signInWithDomain, domainForm } = useSsoLoginFlow()

        domainForm.value.domain = 'example.com'
        vi.mocked(authClient.signIn.sso).mockResolvedValue({ data: {}, error: null } as any)

        await signInWithDomain()

        expect(authClient.signIn.sso).toHaveBeenCalledWith({
            domain: 'example.com',
            callbackURL: '/en-US/profile',
            errorCallbackURL: '/en-US/sso-login?error=sso_failed',
        })
    })

    it('should handle domain sign in failure', async () => {
        const { signInWithDomain, domainForm } = useSsoLoginFlow()

        domainForm.value.domain = 'example.com'
        vi.mocked(authClient.signIn.sso).mockResolvedValue({
            data: null,
            error: { message: 'Invalid domain' },
        } as any)

        await signInWithDomain()

        expect(toastMocks.danger).toHaveBeenCalledWith(expect.objectContaining({
            description: 'Invalid domain',
        }))
    })

    it('should handle organization sign in success', async () => {
        const { signInWithOrganization, orgForm } = useSsoLoginFlow()

        orgForm.value.organizationSlug = 'my-org'
        vi.mocked(authClient.signIn.sso).mockResolvedValue({ data: {}, error: null } as any)

        await signInWithOrganization()

        expect(authClient.signIn.sso).toHaveBeenCalledWith({
            organizationSlug: 'my-org',
            callbackURL: '/en-US/profile',
            errorCallbackURL: '/en-US/sso-login?error=sso_failed',
        })
    })

    it('should handle organization sign in failure', async () => {
        const { signInWithOrganization, orgForm } = useSsoLoginFlow()

        orgForm.value.organizationSlug = 'my-org'
        vi.mocked(authClient.signIn.sso).mockResolvedValue({
            data: null,
            error: { message: 'Invalid org' },
        } as any)

        await signInWithOrganization()

        expect(toastMocks.danger).toHaveBeenCalledWith(expect.objectContaining({
            description: 'Invalid org',
        }))
    })

    it('should handle provider ID sign in success', async () => {
        const { signInWithProvider, providerForm } = useSsoLoginFlow()

        providerForm.value.providerId = 'provider-123'
        vi.mocked(authClient.signIn.sso).mockResolvedValue({ data: {}, error: null } as any)

        await signInWithProvider()

        expect(authClient.signIn.sso).toHaveBeenCalledWith({
            providerId: 'provider-123',
            callbackURL: '/en-US/profile',
            errorCallbackURL: '/en-US/sso-login?error=sso_failed',
        })
    })

    it('should handle provider ID sign in failure', async () => {
        const { signInWithProvider, providerForm } = useSsoLoginFlow()

        providerForm.value.providerId = 'provider-123'
        vi.mocked(authClient.signIn.sso).mockResolvedValue({
            data: null,
            error: { message: 'Invalid provider' },
        } as any)

        await signInWithProvider()

        expect(toastMocks.danger).toHaveBeenCalledWith(expect.objectContaining({
            description: 'Invalid provider',
        }))
    })

    it('should handle specific provider sign in success', async () => {
        const { signInWithSpecificProvider, specificProviderLoading } = useSsoLoginFlow()
        const provider = { providerId: 'p1', name: 'Provider 1' }

        vi.mocked(authClient.signIn.sso).mockResolvedValue({ data: {}, error: null } as any)

        const promise = signInWithSpecificProvider(provider)
        expect(specificProviderLoading.value).toBe('p1')
        await promise
        expect(specificProviderLoading.value).toBe('')

        expect(authClient.signIn.sso).toHaveBeenCalledWith({
            providerId: 'p1',
            callbackURL: '/en-US/profile',
            errorCallbackURL: '/en-US/sso-login?error=sso_failed',
        })
    })

    it('should handle specific provider sign in failure', async () => {
        const { signInWithSpecificProvider } = useSsoLoginFlow()
        const provider = { providerId: 'p1', name: 'Provider 1' }

        vi.mocked(authClient.signIn.sso).mockResolvedValue({
            data: null,
            error: { message: 'Failed' },
        } as any)

        await signInWithSpecificProvider(provider)

        expect(toastMocks.danger).toHaveBeenCalledWith(expect.objectContaining({
            description: 'Failed',
        }))
    })
})
