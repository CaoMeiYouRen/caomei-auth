/**
 * @vitest-environment node
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { readBody, getRouterParam } from 'h3'
import handler from '@/server/api/admin/sso/providers/[id].put'
import { dataSource } from '@/server/database'
import { checkAdmin } from '@/server/utils/check-admin'
import logger from '@/server/utils/logger'

// Mock dependencies
vi.mock('h3', async () => {
    const actual = await vi.importActual('h3')
    return {
        ...actual,
        readBody: vi.fn(),
        getRouterParam: vi.fn(),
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

describe('server/api/admin/sso/providers/[id].put', () => {
    const mockRepo = {
        findOne: vi.fn(),
        save: vi.fn(),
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

    it('should update provider successfully', async () => {
        const providerId = 'p1'
        const updateData = {
            name: 'Updated Provider',
            type: 'oidc', // Required field in schema
            clientId: 'new-client-id',
            clientSecret: 'new-secret',
            oidcConfig: {
                clientId: 'oidc-client-id',
                clientSecret: 'oidc-client-secret',
            },
        }
        const existingProvider = {
            id: providerId,
            name: 'Old Provider',
            type: 'oidc',
            clientId: 'old-client-id',
        }
        const savedProvider = {
            ...existingProvider,
            ...updateData,
            oidcConfig: JSON.stringify(updateData.oidcConfig),
        }

        vi.mocked(getRouterParam).mockReturnValue(providerId)
        vi.mocked(readBody).mockResolvedValue(updateData)
        mockRepo.findOne.mockResolvedValue(existingProvider)
        mockRepo.save.mockResolvedValue(savedProvider)

        const event = { context: {} }
        const result = await handler(event as any)

        expect(mockRepo.findOne).toHaveBeenCalledWith({ where: { id: providerId } })
        expect(mockRepo.save).toHaveBeenCalledWith(expect.objectContaining({
            name: 'Updated Provider',
            clientId: 'new-client-id',
            oidcConfig: JSON.stringify({
                clientId: 'oidc-client-id',
                clientSecret: 'oidc-client-secret',
            }),
        }))
        expect(result.success).toBe(true)
        expect(result.message).toBe('SSO 提供商更新成功')

        // 更新响应同样打码，不再回显明文凭据（阶段 28 M1.2 / M1.3）
        expect(result.data).toMatchObject({
            id: providerId,
            name: 'Updated Provider',
            clientSecret: '***',
        })
        expect(JSON.parse(String(result.data.oidcConfig)).clientSecret).toBe('***')

        const serialized = JSON.stringify(result.data)
        expect(serialized).not.toContain('new-secret')
        expect(serialized).not.toContain('oidc-client-secret')
    })

    it('keeps masked clientSecret and merges JSON config without dropping existing fields', async () => {
        vi.mocked(getRouterParam).mockReturnValue('p1')
        const existingProvider = {
            id: 'p1',
            type: 'oidc',
            clientSecret: 'real-secret',
            oidcConfig: JSON.stringify({
                clientId: 'client',
                clientSecret: 'real-oidc-secret',
                scopes: ['openid'],
                pkce: true,
            }),
        }
        mockRepo.findOne.mockResolvedValue(existingProvider)
        mockRepo.save.mockImplementation((provider) => Promise.resolve(provider))
        vi.mocked(readBody).mockResolvedValue({
            type: 'oidc',
            clientSecret: '***',
            oidcConfig: {
                clientSecret: '***',
                discoveryEndpoint: 'https://idp.example.com/.well-known/openid-configuration',
            },
        })

        const result = await handler({ context: {} } as any)

        const saved = mockRepo.save.mock.calls[0]![0] as any
        expect(saved.clientSecret).toBe('real-secret')
        expect(JSON.parse(saved.oidcConfig)).toEqual({
            clientId: 'client',
            clientSecret: 'real-oidc-secret',
            scopes: ['openid'],
            pkce: true,
            discoveryEndpoint: 'https://idp.example.com/.well-known/openid-configuration',
        })
        expect(result.success).toBe(true)
    })

    it('keeps the existing secret when an empty string is submitted', async () => {
        vi.mocked(getRouterParam).mockReturnValue('p1')
        mockRepo.findOne.mockResolvedValue({
            id: 'p1',
            type: 'oidc',
            clientSecret: 'real-secret',
            oidcConfig: JSON.stringify({ clientId: 'client', clientSecret: 'real-oidc-secret' }),
        })
        mockRepo.save.mockImplementation((provider) => Promise.resolve(provider))
        vi.mocked(readBody).mockResolvedValue({
            type: 'oidc',
            clientSecret: '',
            oidcConfig: { clientSecret: '' },
        })

        await handler({ context: {} } as any)

        const saved = mockRepo.save.mock.calls[0]![0] as any
        expect(saved.clientSecret).toBe('real-secret')
        expect(JSON.parse(saved.oidcConfig).clientSecret).toBe('real-oidc-secret')
    })

    it('clears both client secret representations when either is listed', async () => {
        vi.mocked(getRouterParam).mockReturnValue('p1')
        mockRepo.findOne.mockResolvedValue({
            id: 'p1',
            type: 'oidc',
            clientSecret: 'real-secret',
            oidcConfig: JSON.stringify({ clientId: 'client', clientSecret: 'real-oidc-secret' }),
        })
        mockRepo.save.mockImplementation((provider) => Promise.resolve(provider))
        vi.mocked(readBody).mockResolvedValue({
            type: 'oidc',
            clearSecrets: ['oidcConfig.clientSecret'],
        })

        await handler({ context: {} } as any)

        const saved = mockRepo.save.mock.calls[0]![0] as any
        /* 顶层与 oidcConfig 是同一份凭据，清除任一形态都要同时清空 */
        expect(saved.clientSecret).toBe('')
        const config = JSON.parse(saved.oidcConfig)
        expect(config.clientId).toBe('client')
        expect(config.clientSecret).toBe('')
    })

    it('keeps a masked saml signingKey and mirrors certificate to cert', async () => {
        vi.mocked(getRouterParam).mockReturnValue('p1')
        mockRepo.findOne.mockResolvedValue({
            id: 'p1',
            type: 'saml',
            samlConfig: JSON.stringify({ entryPoint: 'https://idp.example.com/sso', signingKey: 'real-key' }),
        })
        mockRepo.save.mockImplementation((provider) => Promise.resolve(provider))
        vi.mocked(readBody).mockResolvedValue({
            type: 'saml',
            samlConfig: {
                signingKey: '***',
                certificate: '-----BEGIN CERTIFICATE-----cert-----END CERTIFICATE-----',
            },
        })

        await handler({ context: {} } as any)

        const saved = mockRepo.save.mock.calls[0]![0] as any
        const config = JSON.parse(saved.samlConfig)
        expect(config.signingKey).toBe('real-key')
        expect(config.cert).toBe('-----BEGIN CERTIFICATE-----cert-----END CERTIFICATE-----')
    })

    it('keeps a masked oidc privateKey and clears it when requested', async () => {
        vi.mocked(getRouterParam).mockReturnValue('p1')
        mockRepo.findOne.mockResolvedValue({
            id: 'p1',
            type: 'oidc',
            oidcConfig: JSON.stringify({ clientId: 'client', privateKey: 'real-private-key' }),
        })
        mockRepo.save.mockImplementation((provider) => Promise.resolve(provider))
        vi.mocked(readBody).mockResolvedValue({
            type: 'oidc',
            oidcConfig: { privateKey: '***' },
        })

        await handler({ context: {} } as any)
        expect(JSON.parse((mockRepo.save.mock.calls[0]![0] as any).oidcConfig).privateKey).toBe('real-private-key')

        vi.mocked(readBody).mockResolvedValue({
            type: 'oidc',
            clearSecrets: ['oidcConfig.privateKey'],
        })
        await handler({ context: {} } as any)
        expect(JSON.parse((mockRepo.save.mock.calls[1]![0] as any).oidcConfig).privateKey).toBe('')
    })

    it('does not overwrite an explicitly submitted cert with the stored certificate', async () => {
        vi.mocked(getRouterParam).mockReturnValue('p1')
        mockRepo.findOne.mockResolvedValue({
            id: 'p1',
            type: 'saml',
            samlConfig: JSON.stringify({
                entryPoint: 'https://idp.example.com/sso',
                certificate: 'old-cert',
                cert: 'old-cert',
            }),
        })
        mockRepo.save.mockImplementation((provider) => Promise.resolve(provider))
        vi.mocked(readBody).mockResolvedValue({
            type: 'saml',
            samlConfig: { cert: 'new-cert' },
        })

        await handler({ context: {} } as any)

        const config = JSON.parse((mockRepo.save.mock.calls[0]![0] as any).samlConfig)
        expect(config.cert).toBe('new-cert')
        expect(config.certificate).toBe('old-cert')
    })

    it('clears a saml signingKey explicitly', async () => {
        vi.mocked(getRouterParam).mockReturnValue('p1')
        mockRepo.findOne.mockResolvedValue({
            id: 'p1',
            type: 'saml',
            samlConfig: JSON.stringify({ entryPoint: 'https://idp.example.com/sso', signingKey: 'real-key' }),
        })
        mockRepo.save.mockImplementation((provider) => Promise.resolve(provider))
        vi.mocked(readBody).mockResolvedValue({ type: 'saml', clearSecrets: ['samlConfig.signingKey'] })

        await handler({ context: {} } as any)

        const config = JSON.parse((mockRepo.save.mock.calls[0]![0] as any).samlConfig)
        expect(config.signingKey).toBe('')
        expect(config.entryPoint).toBe('https://idp.example.com/sso')
    })

    it('should throw 400 if provider ID is missing', async () => {
        vi.mocked(getRouterParam).mockReturnValue(undefined)

        const event = { context: {} }
        await expect(handler(event as any)).rejects.toThrow('缺少提供商 ID')
    })

    it('should throw 404 if provider not found', async () => {
        vi.mocked(getRouterParam).mockReturnValue('p1')
        mockRepo.findOne.mockResolvedValue(null)

        const event = { context: {} }
        await expect(handler(event as any)).rejects.toThrow('SSO 提供商不存在')
    })

    it('should throw 400 if validation fails', async () => {
        vi.mocked(getRouterParam).mockReturnValue('p1')
        mockRepo.findOne.mockResolvedValue({ id: 'p1' })
        vi.mocked(readBody).mockResolvedValue({
            name: 123, // Invalid type
        })

        const event = { context: {} }
        await expect(handler(event as any)).rejects.toThrow()
    })

    it('should handle database errors', async () => {
        vi.mocked(getRouterParam).mockReturnValue('p1')
        mockRepo.findOne.mockResolvedValue({ id: 'p1' })
        vi.mocked(readBody).mockResolvedValue({
            name: 'Updated Provider',
            type: 'oidc',
            clientId: 'id',
            clientSecret: 'secret',
            oidcConfig: {
                issuer: 'https://new-issuer.com',
                clientId: 'oidc-client-id',
                clientSecret: 'oidc-client-secret',
            },
        })
        const error = new Error('Database error')
        mockRepo.save.mockRejectedValue(error)

        const event = { context: {} }
        await expect(handler(event as any)).rejects.toThrow('服务器内部错误')
        expect(logger.error).toHaveBeenCalled()
    })
})
