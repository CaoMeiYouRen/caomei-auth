import { describe, it, expect, vi, beforeEach } from 'vitest'
import { getValidatedRouterParams } from 'h3'
import handler from '@/server/api/oauth/client/[id].get'
import { dataSource } from '@/server/database'
import { OAuthClient } from '@/server/entities/oauth-client'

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

describe('server/api/oauth/client/[id].get', () => {
    const mockRepo = {
        findOne: vi.fn(),
    }

    beforeEach(() => {
        vi.clearAllMocks()
        vi.mocked(dataSource.getRepository).mockReturnValue(mockRepo as any)
    })

    it('should return public client info', async () => {
        const clientId = 'client-123'
        const mockApp = {
            id: 'app-1',
            clientId,
            name: 'Test App',
            description: 'Test Description',
            uri: 'https://example.com',
            icon: 'https://example.com/logo.png',
            scopes: ['openid'],
            tos: 'https://example.com/tos',
            policy: 'https://example.com/policy',
            applicationType: 'web',
            clientSecret: 'secret', // Should not be returned
            redirectUris: ['https://callback.com'], // Should not be returned
            disabled: false,
        }
        mockRepo.findOne.mockResolvedValue(mockApp)
        vi.mocked(getValidatedRouterParams).mockResolvedValue({ success: true, data: { id: clientId } } as any)

        const event = { context: { params: { id: clientId } } }
        const result = await handler(event as any)

        expect(dataSource.getRepository).toHaveBeenCalledWith(OAuthClient)
        expect(mockRepo.findOne).toHaveBeenCalledWith({ where: { clientId } })
        expect(result).toEqual({
            status: 200,
            success: true,
            data: {
                id: 'app-1',
                clientId,
                name: 'Test App',
                description: 'Test Description',
                clientUri: 'https://example.com',
                logoUri: 'https://example.com/logo.png',
                scope: 'openid',
                tosUri: 'https://example.com/tos',
                policyUri: 'https://example.com/policy',
                type: 'web',
            },
        })
    })

    it('should return 400 if client ID is missing', async () => {
        vi.mocked(getValidatedRouterParams).mockResolvedValue({
            success: false,
            error: { issues: [{ message: 'ID 不能为空' }] },
        } as any)

        const event = { context: { params: {} } }
        const result = await handler(event as any)

        expect(result).toEqual({
            status: 400,
            success: false,
            message: 'ID 不能为空',
            data: null,
        })
    })

    it('should return 404 if client not found', async () => {
        const clientId = 'client-123'
        mockRepo.findOne.mockResolvedValue(null)
        vi.mocked(getValidatedRouterParams).mockResolvedValue({ success: true, data: { id: clientId } } as any)

        const event = { context: { params: { id: clientId } } }
        const result = await handler(event as any)

        expect(result).toEqual({
            status: 404,
            success: false,
            message: '应用不存在或已被禁用',
            data: null,
        })
    })

    it('should return 404 if client is disabled', async () => {
        const clientId = 'client-123'
        mockRepo.findOne.mockResolvedValue({ disabled: true })
        vi.mocked(getValidatedRouterParams).mockResolvedValue({ success: true, data: { id: clientId } } as any)

        const event = { context: { params: { id: clientId } } }
        const result = await handler(event as any)

        expect(result).toEqual({
            status: 404,
            success: false,
            message: '应用不存在或已被禁用',
            data: null,
        })
    })

    it('should handle database errors', async () => {
        const clientId = 'client-123'
        const error = new Error('Database error')
        mockRepo.findOne.mockRejectedValue(error)
        vi.mocked(getValidatedRouterParams).mockResolvedValue({ success: true, data: { id: clientId } } as any)

        const event = { context: { params: { id: clientId } } }
        const result = await handler(event as any)

        expect(result).toEqual({
            status: 500,
            success: false,
            /* 不再回显内部异常，统一返回本地化提示 */
            message: '获取应用信息失败',
            data: null,
        })
    })
})
