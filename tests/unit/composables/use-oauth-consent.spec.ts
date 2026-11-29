import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ref } from 'vue'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { useOAuthConsent } from '@/composables/use-oauth-consent'

// --- Mocks ---

const {
    mockUseToast,
    mockUseFetch,
    mockUseRoute,
    mockUseRuntimeConfig,
    mockNavigateTo,
    mockAuthClient,
} = vi.hoisted(() => ({
    mockUseToast: {
        show: vi.fn(),
        success: vi.fn(),
        danger: vi.fn(),
        warning: vi.fn(),
        info: vi.fn(),
    },
    mockUseFetch: vi.fn(),
    mockUseRoute: vi.fn(),
    mockUseRuntimeConfig: vi.fn(),
    mockNavigateTo: vi.fn(),
    mockAuthClient: {
        $fetch: vi.fn(),
    },
}))

vi.mock('@/composables/utils/use-i18n-text', () => import('@/tests/mocks/i18n-text'))

vi.mock('caomei-ui', () => ({
    useToast: () => mockUseToast,
}))

vi.mock('@/lib/auth-client', () => ({
    authClient: mockAuthClient,
}))

mockNuxtImport('useFetch', () => mockUseFetch)
mockNuxtImport('useRoute', () => mockUseRoute)
vi.mock('#app/nuxt', async (importOriginal) => {
    const actual = await importOriginal<typeof import('#app/nuxt')>()
    return {
        ...actual,
        useRuntimeConfig: () => mockUseRuntimeConfig(),
    }
})
mockNuxtImport('navigateTo', () => mockNavigateTo)
mockNuxtImport('useLocalePath', () => () => (to: unknown) => to)

// Mock window.location
const originalLocation = window.location
delete (window as any).location
window.location = { ...originalLocation, href: '' } as any

describe('useOAuthConsent', () => {
    beforeEach(() => {
        vi.clearAllMocks()

        // Default route mock
        mockUseRoute.mockReturnValue({
            query: {
                client_id: 'client123',
                redirect_uri: 'https://app.com/cb',
                state: 'state123',
                response_type: 'code',
                scope: 'openid profile',
            },
        })

        // Default useFetch mock
        mockUseFetch.mockResolvedValue({
            data: ref({ success: true, data: { name: 'Test App', clientId: 'client123' } }),
            pending: ref(false),
            error: ref(null),
        })

        // Default runtime config
        mockUseRuntimeConfig.mockReturnValue({})

        // Reset window.location.href
        window.location.href = ''
    })

    describe('Initialization', () => {
        it('should parse query parameters', async () => {
            const { oauthParams, parsedScopes } = await useOAuthConsent()

            expect(oauthParams.value).toEqual({
                clientId: 'client123',
                redirectUri: 'https://app.com/cb',
                state: 'state123',
                responseType: 'code',
                scope: 'openid profile',
            })

            expect(parsedScopes.value).toHaveLength(2)
            expect(parsedScopes.value[0]?.scope).toBe('openid')
            expect(parsedScopes.value[1]?.scope).toBe('profile')
        })

        it('describes known scopes and falls back for unknown ones', async () => {
            mockUseRoute.mockReturnValue({ query: { client_id: 'client123', scope: 'openid read:user unknown:scope' } })
            const { parsedScopes } = await useOAuthConsent()

            expect(parsedScopes.value.map((item) => item.description)).toEqual([
                '获取您的基本身份信息',
                '读取用户基本信息（用户名、ID等）',
                '访问 unknown:scope 权限',
            ])
        })

        it('should fetch application info', async () => {
            const { application, applicationName } = await useOAuthConsent()

            expect(mockUseFetch).toHaveBeenCalledWith('/api/oauth/client/client123', expect.objectContaining({
                key: 'oauth-client-client123',
                server: true,
                lazy: false,
            }), expect.anything())
            expect(application.value?.name).toBe('Test App')
            expect(applicationName.value).toBe('Test App')
        })

        it('should handle missing client_id', async () => {
            mockUseRoute.mockReturnValue({ query: {} })

            const { hasError } = await useOAuthConsent()

            // Wait for watch to trigger
            await new Promise((resolve) => setTimeout(resolve, 0))

            expect(hasError.value).toBe(true)
            expect(mockUseToast.danger).toHaveBeenCalledWith(expect.objectContaining({
                description: '缺少必需参数：client_id',
            }))
        })

        it('should handle fetch error (404)', async () => {
            const errorRef = ref(null)
            mockUseFetch.mockResolvedValue({
                data: ref(null),
                pending: ref(false),
                error: errorRef,
            })

            const { hasError } = await useOAuthConsent()

            // Simulate error
            errorRef.value = { statusCode: 404 } as any

            // Wait for watch
            await new Promise((resolve) => setTimeout(resolve, 0))

            expect(hasError.value).toBe(true)
            expect(mockUseToast.danger).toHaveBeenCalledWith(expect.objectContaining({
                description: '应用不存在，请检查授权链接是否正确',
            }))
        })

        it('should handle fetch error (403)', async () => {
            const errorRef = ref(null)
            mockUseFetch.mockResolvedValue({
                data: ref(null),
                pending: ref(false),
                error: errorRef,
            })

            const { hasError } = await useOAuthConsent()

            // Simulate error
            errorRef.value = { statusCode: 403 } as any

            // Wait for watch
            await new Promise((resolve) => setTimeout(resolve, 0))

            expect(hasError.value).toBe(true)
            expect(mockUseToast.danger).toHaveBeenCalledWith(expect.objectContaining({
                description: '该应用已被禁用，无法进行授权',
            }))
        })
    })

    describe('Consent Actions', () => {
        it('should allow consent successfully', async () => {
            const { allowConsent } = await useOAuthConsent()

            mockAuthClient.$fetch.mockResolvedValue({
                data: { redirect: true, url: 'https://app.com/cb?code=123' },
                error: null,
            })

            await allowConsent()

            expect(mockAuthClient.$fetch).toHaveBeenCalledWith('/oauth2/consent', expect.objectContaining({ method: 'POST', body: { accept: true } }))
            expect(mockUseToast.success).toHaveBeenCalled()
            expect(window.location.href).toBe('https://app.com/cb?code=123')
        })

        it('should handle allow consent error', async () => {
            const { allowConsent } = await useOAuthConsent()

            mockAuthClient.$fetch.mockResolvedValue({
                data: null,
                error: { message: 'Consent failed' },
            })

            await allowConsent()

            expect(mockUseToast.danger).toHaveBeenCalledWith(expect.objectContaining({
                description: 'Consent failed',
            }))
        })

        it('should deny consent successfully (redirect)', async () => {
            const { denyConsent } = await useOAuthConsent()

            mockAuthClient.$fetch.mockResolvedValue({
                data: { redirect: true, url: 'https://app.com/cb?error=access_denied' },
                error: null,
            })

            await denyConsent()

            expect(mockAuthClient.$fetch).toHaveBeenCalledWith('/oauth2/consent', expect.objectContaining({ method: 'POST', body: { accept: false } }))
            expect(window.location.href).toBe('https://app.com/cb?error=access_denied')
        })

        it('should deny consent successfully (no redirect)', async () => {
            vi.useFakeTimers()
            const { denyConsent } = await useOAuthConsent()

            mockAuthClient.$fetch.mockResolvedValue({
                data: { redirect: false, url: '' },
                error: null,
            })

            await denyConsent()

            expect(mockUseToast.info).toHaveBeenCalledWith(expect.objectContaining({
                title: '已拒绝授权',
            }))

            vi.runAllTimers()
            expect(mockNavigateTo).toHaveBeenCalledWith('/profile')
            vi.useRealTimers()
        })

        it('should handle deny consent error', async () => {
            const { denyConsent } = await useOAuthConsent()

            mockAuthClient.$fetch.mockResolvedValue({
                data: null,
                error: { message: 'Deny failed' },
            })

            await denyConsent()

            expect(mockUseToast.danger).toHaveBeenCalledWith(expect.objectContaining({
                description: 'Deny failed',
            }))
        })
    })

    describe('Navigation', () => {
        it('should navigate home', async () => {
            const { handleGoHome } = await useOAuthConsent()

            handleGoHome()

            expect(mockNavigateTo).toHaveBeenCalledWith('/profile')
        })
    })
})
