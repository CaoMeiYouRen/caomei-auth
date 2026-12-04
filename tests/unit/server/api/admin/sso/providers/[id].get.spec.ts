/**
 * @vitest-environment node
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { getValidatedRouterParams } from 'h3'
import handler from '@/server/api/admin/sso/providers/[id].get'
import { dataSource } from '@/server/database'
import { checkAdmin } from '@/server/utils/check-admin'
import logger from '@/server/utils/logger'

// Mock dependencies
vi.mock('h3', async () => {
    const actual = await vi.importActual('h3')
    return {
        ...actual,
        getValidatedRouterParams: vi.fn(),
    }
})

vi.mock('@/server/database', () => ({
    dataSource: {
        getRepository: vi.fn(),
    },
}))

vi.mock('@/server/utils/check-admin', () => ({
    checkAdmin: vi.fn(),
}))

vi.mock('@/server/utils/logger', () => ({
    default: {
        error: vi.fn(),
    },
}))

describe('server/api/admin/sso/providers/[id].get', () => {
    const mockRepo = {
        findOne: vi.fn(),
    }

    beforeEach(() => {
        vi.clearAllMocks()
        vi.mocked(dataSource.getRepository).mockReturnValue(mockRepo as any)
        vi.mocked(checkAdmin).mockResolvedValue({
            success: true,
            message: 'Authorized',
            data: { userId: 'admin-123' },
        } as any)
    })

    it('should return 400 if ID is missing', async () => {
        vi.mocked(getValidatedRouterParams).mockResolvedValue({ success: false, error: { issues: [{ message: 'ID 不能为空' }] } } as any)

        const event = { context: {} }
        await expect(handler(event as any)).rejects.toThrow('ID 不能为空')
    })

    it('should return 404 if provider not found', async () => {
        vi.mocked(getValidatedRouterParams).mockResolvedValue({ success: true, data: { id: 'non-existent' } } as any)
        mockRepo.findOne.mockResolvedValue(null)

        const event = { context: {} }
        await expect(handler(event as any)).rejects.toThrow('SSO 提供商不存在')
    })

    it('should return provider details with sanitized secrets (OIDC)', async () => {
        vi.mocked(getValidatedRouterParams).mockResolvedValue({ success: true, data: { id: 'oidc-1' } } as any)
        const mockProvider = {
            id: 'oidc-1',
            type: 'oidc',
            clientSecret: 'secret-123',
            oidcConfig: JSON.stringify({
                clientId: 'client-id',
                clientSecret: 'secret-456',
            }),
            user: { id: 'u1', email: 'admin@example.com' },
        }
        mockRepo.findOne.mockResolvedValue(mockProvider)

        const event = { context: {} }
        const result = await handler(event as any)

        expect(result.success).toBe(true)
        expect(result.data.id).toBe('oidc-1')
        expect(result.data.clientSecret).toBe('***')

        const parsedConfig = JSON.parse(String(result.data.oidcConfig))
        expect(parsedConfig.clientSecret).toBe('***')
        expect(parsedConfig.clientId).toBe('client-id')

        // 详情同样保留 user 关系，且响应 JSON 不含明文凭据（阶段 28 M1.3）
        expect(result.data.user).toEqual({ id: 'u1', email: 'admin@example.com' })
        const serialized = JSON.stringify(result.data)
        expect(serialized).not.toContain('secret-123')
        expect(serialized).not.toContain('secret-456')
    })

    it('should return provider details with sanitized secrets (SAML)', async () => {
        vi.mocked(getValidatedRouterParams).mockResolvedValue({ success: true, data: { id: 'saml-1' } } as any)
        const mockProvider = {
            id: 'saml-1',
            type: 'saml',
            samlConfig: JSON.stringify({
                entryPoint: 'https://sso',
                signingKey: 'private-key',
            }),
        }
        mockRepo.findOne.mockResolvedValue(mockProvider)

        const event = { context: {} }
        const result = await handler(event as any)

        expect(result.success).toBe(true)
        expect(result.data.id).toBe('saml-1')

        const parsedConfig = JSON.parse(String(result.data.samlConfig))
        expect(parsedConfig.signingKey).toBe('***')
        expect(parsedConfig.entryPoint).toBe('https://sso')
    })

    it('should handle database errors', async () => {
        vi.mocked(getValidatedRouterParams).mockResolvedValue({ success: true, data: { id: 'error-id' } } as any)
        mockRepo.findOne.mockRejectedValue(new Error('Database error'))

        const event = { context: {} }
        await expect(handler(event as any)).rejects.toThrow('服务器内部错误')

        expect(logger.error).toHaveBeenCalledWith('Failed to get SSO provider details', {
            error: 'Database error',
            providerId: 'unknown',
        })
    })
})
