import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => {
    const sendMock = vi.fn()
    const s3ClientConstructor = vi.fn()
    const putMock = vi.fn()
    const createTransportMock = vi.fn()
    const twilioMessagesCreate = vi.fn()
    const twilioFactoryMock = vi.fn()
    return { sendMock, s3ClientConstructor, putMock, createTransportMock, twilioFactoryMock, twilioMessagesCreate }
})


vi.mock('nodemailer', () => ({
    default: { createTransport: mocks.createTransportMock },
}))

vi.mock('@aws-sdk/client-s3', () => ({
    S3Client: class {
        send = mocks.sendMock

        constructor(options: unknown) {
            mocks.s3ClientConstructor(options)
        }
    },
    PutObjectCommand: class {
        constructor(public input: unknown) {}
    },
}))

vi.mock('@vercel/blob', () => ({
    put: mocks.putMock,
}))

vi.mock('twilio', () => ({
    default: (...args: unknown[]) => {
        mocks.twilioFactoryMock(...args)
        return { messages: { create: mocks.twilioMessagesCreate } }
    },
}))

vi.mock('@/utils/shared/env', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@/utils/shared/env')>()
    return {
        ...actual,
        EMAIL_HOST: 'smtp.example.com',
        EMAIL_PORT: 587,
        EMAIL_SECURE: false,
        EMAIL_USER: 'user@example.com',
        EMAIL_PASS: 'pass',
        EMAIL_FROM: 'App <no-reply@example.com>',
        EMAIL_TIMEOUT_MS: 1234,
        SMS_TIMEOUT_MS: 2345,
        STORAGE_TIMEOUT_MS: 3456,
        SPUG_TEMPLATE_ID: 'spug-1',
        PHONE_SENDER_NAME: 'TestApp',
        TWILIO_ACCOUNT_SID: 'AC123',
        TWILIO_AUTH_TOKEN: 'token123',
        TWILIO_PHONE_NUMBER: '+15005550006',
    }
})

import { parsePositiveTimeoutMs } from '@/utils/shared/env'
import { createDefaultMailer } from '@/server/utils/email/factory'
import { SpugSmsProvider } from '@/server/utils/sms/providers/spug'
import { TwilioSmsProvider } from '@/server/utils/sms/providers/twilio'
import { S3Storage } from '@/server/storage/s3'
import { VercelBlobStorage } from '@/server/storage/vercel-blob'
import { createExternalTimeoutError, isExternalTimeoutError } from '@/server/utils/external-timeout'
import { injectEmailDeps, resetEmailDeps, sendEmail } from '@/server/utils/email/index'

function timeoutError(message = 'The operation was aborted due to timeout') {
    const error = new Error(message)
    error.name = 'TimeoutError'
    return error
}

describe('utils/shared/env timeout parsing', () => {
    it('falls back for missing, non-positive and non-numeric values', () => {
        expect(parsePositiveTimeoutMs(undefined, 15_000)).toBe(15_000)
        expect(parsePositiveTimeoutMs('', 15_000)).toBe(15_000)
        expect(parsePositiveTimeoutMs('   ', 15_000)).toBe(15_000)
        expect(parsePositiveTimeoutMs('0', 15_000)).toBe(15_000)
        expect(parsePositiveTimeoutMs('-10', 15_000)).toBe(15_000)
        expect(parsePositiveTimeoutMs('abc', 15_000)).toBe(15_000)
        expect(parsePositiveTimeoutMs('Infinity', 15_000)).toBe(15_000)
        /* 小数取整后不得得到 0（0 会让 nodemailer 回落默认值、让 AbortSignal 立即中止） */
        expect(parsePositiveTimeoutMs('0.5', 15_000)).toBe(15_000)
        expect(parsePositiveTimeoutMs('0.9', 15_000)).toBe(15_000)
        /* 超过 32 位定时器上限回落默认，避免 RangeError / 定时器溢出 */
        expect(parsePositiveTimeoutMs('2147483648', 15_000)).toBe(15_000)
        expect(parsePositiveTimeoutMs('4294967296', 15_000)).toBe(15_000)
    })

    it('parses positive numeric values within timer bounds', () => {
        expect(parsePositiveTimeoutMs('1500', 15_000)).toBe(1500)
        expect(parsePositiveTimeoutMs(' 2500 ', 15_000)).toBe(2500)
        expect(parsePositiveTimeoutMs('12.9', 15_000)).toBe(12)
        expect(parsePositiveTimeoutMs('2147483647', 15_000)).toBe(2_147_483_647)
    })
})

describe('server/utils/external-timeout', () => {
    it('recognizes timeout / abort errors by structured fields and cause chain', () => {
        expect(isExternalTimeoutError(timeoutError())).toBe(true)
        const aborted = new Error('aborted')
        aborted.name = 'AbortError'
        expect(isExternalTimeoutError(aborted)).toBe(true)
        const blobAborted = new Error('aborted')
        blobAborted.name = 'BlobRequestAbortedError'
        expect(isExternalTimeoutError(blobAborted)).toBe(true)
        expect(isExternalTimeoutError(new Error('socket timed out'))).toBe(true)
        expect(isExternalTimeoutError(new Error('timeout of 15000ms exceeded'))).toBe(true)

        /* nodemailer：code=ETIMEDOUT、greeting 文案不含 timeout */
        const greeting = Object.assign(new Error('Greeting never received'), { code: 'ETIMEDOUT', timeoutType: 'greeting' })
        expect(isExternalTimeoutError(greeting)).toBe(true)
        expect(isExternalTimeoutError(Object.assign(new Error('Greeting never received'), { code: 'ETIMEDOUT' }))).toBe(true)
        expect(isExternalTimeoutError(Object.assign(new Error('Connection timeout'), { timeoutType: 'connection' }))).toBe(true)
        expect(isExternalTimeoutError(Object.assign(new Error('connect ETIMEDOUT'), { code: 'ETIMEDOUT' }))).toBe(true)

        /* 有界 cause 链 */
        const wrapped = new Error('wrapper failed', { cause: timeoutError() })
        expect(isExternalTimeoutError(wrapped)).toBe(true)
        let deep: Error = new Error('root')
        Object.assign(deep, { code: 'ETIMEDOUT' })
        for (let i = 0; i < 5; i++) {
            deep = new Error(`layer ${i}`, { cause: deep })
        }
        expect(isExternalTimeoutError(deep)).toBe(false)
    })

    it('does not treat business errors mentioning timeout as timeouts', () => {
        expect(isExternalTimeoutError(new Error('Invalid timeout parameter'))).toBe(false)
        expect(isExternalTimeoutError(new Error('timeout must be positive'))).toBe(false)
        expect(isExternalTimeoutError(new Error('connection refused'))).toBe(false)
        expect(isExternalTimeoutError('TimeoutError')).toBe(false)
    })

    it('keeps the original cause', () => {
        const cause = timeoutError()
        const wrapped = createExternalTimeoutError('S3 upload', 30000, cause)
        expect(wrapped.message).toBe('S3 upload timed out after 30000ms')
        expect(wrapped.cause).toBe(cause)
    })
})

describe('email factory timeouts', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('passes explicit connection / greeting / socket timeouts to nodemailer', () => {
        createDefaultMailer()
        expect(mocks.createTransportMock).toHaveBeenCalledWith(expect.objectContaining({
            host: 'smtp.example.com',
            port: 587,
            connectionTimeout: 1234,
            greetingTimeout: 1234,
            socketTimeout: 1234,
        }))
    })
})

describe('email send timeout mapping', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    afterEach(() => {
        resetEmailDeps()
    })

    it('maps transporter / sendMail timeout errors to an explicit message and keeps the cause', async () => {
        const createMailer = vi.fn(() => ({
            verify: vi.fn().mockResolvedValue(true),
            sendMail: vi.fn().mockRejectedValue(
                Object.assign(new Error('Greeting never received'), { code: 'ETIMEDOUT', timeoutType: 'greeting' }),
            ),
        }))
        const failed = vi.fn()
        injectEmailDeps({
            createMailer: createMailer as never,
            limiter: { increment: vi.fn().mockResolvedValue(1) } as never,
            logger: { email: { rateLimited: vi.fn(), sent: vi.fn(), failed } } as never,
        })
        const promise = sendEmail({ to: 'user@example.com', subject: 'hi', text: 'hello' })
        await expect(promise).rejects.toThrow('Email send timed out after 1234ms')
        await expect(promise).rejects.toMatchObject({ cause: expect.objectContaining({ code: 'ETIMEDOUT' }) })
        expect(failed).toHaveBeenCalledWith(expect.objectContaining({ error: 'Email send timed out after 1234ms' }))
    })

    it('rethrows non-timeout send errors unchanged', async () => {
        const cause = new Error('550 mailbox unavailable')
        injectEmailDeps({
            createMailer: vi.fn(() => ({
                verify: vi.fn().mockResolvedValue(true),
                sendMail: vi.fn().mockRejectedValue(cause),
            })) as never,
            limiter: { increment: vi.fn().mockResolvedValue(1) } as never,
            logger: { email: { rateLimited: vi.fn(), sent: vi.fn(), failed: vi.fn() } } as never,
        })
        await expect(sendEmail({ to: 'user@example.com', subject: 'hi', text: 'hello' })).rejects.toBe(cause)
    })
})

describe('SMS provider timeouts', () => {
    const fetchMock = vi.fn()

    beforeEach(() => {
        vi.clearAllMocks()
        fetchMock.mockReset()
        vi.stubGlobal('fetch', fetchMock)
    })

    afterEach(() => {
        vi.unstubAllGlobals()
    })

    it('Spug fetch passes an AbortSignal timeout and keeps the success path', async () => {
        fetchMock.mockResolvedValueOnce({
            json: () => Promise.resolve({ code: 200, msg: 'OK', request_id: 'req-1' }),
        })
        const provider = new SpugSmsProvider()
        const result = await provider.sendOtp('+8613800138000', '123456', 5)

        expect(result.success).toBe(true)
        expect(fetchMock).toHaveBeenCalledWith(
            'https://push.spug.cc/send/spug-1',
            expect.objectContaining({ signal: expect.any(AbortSignal) }),
        )
    })

    it('Spug maps timeout errors to an explicit message while keeping the cause', async () => {
        const cause = timeoutError()
        fetchMock.mockRejectedValueOnce(cause)
        const provider = new SpugSmsProvider()

        const promise = provider.sendOtp('+8613800138000', '123456', 5)
        await expect(promise).rejects.toThrow('Spug SMS request timed out after 2345ms')
        await expect(promise).rejects.toMatchObject({ cause })
    })

    it('Spug maps a timeout while reading the response body', async () => {
        const cause = timeoutError()
        fetchMock.mockResolvedValueOnce({
            json: () => Promise.reject(cause),
        })
        const provider = new SpugSmsProvider()
        const promise = provider.sendOtp('+8613800138000', '123456', 5)
        await expect(promise).rejects.toThrow('Spug SMS request timed out after 2345ms')
        await expect(promise).rejects.toMatchObject({ cause })
    })

    it('Spug rethrows non-timeout errors unchanged', async () => {
        const cause = new Error('network down')
        fetchMock.mockRejectedValueOnce(cause)
        const provider = new SpugSmsProvider()
        await expect(provider.sendOtp('+8613800138000', '123456', 5)).rejects.toBe(cause)
    })

    it('Twilio client receives the explicit timeout option and maps timeout errors', async () => {
        const provider = new TwilioSmsProvider()
        mocks.twilioMessagesCreate.mockResolvedValueOnce({ sid: 'SM1', status: 'queued' })
        const result = await provider.sendOtp('+15005550006', '123456', 5)
        expect(result.success).toBe(true)
        expect(mocks.twilioFactoryMock).toHaveBeenCalledWith('AC123', 'token123', { timeout: 2345 })

        const cause = new Error('Request timed out')
        mocks.twilioMessagesCreate.mockRejectedValueOnce(cause)
        const promise = provider.sendOtp('+15005550006', '123456', 5)
        await expect(promise).rejects.toThrow('Twilio SMS request timed out after 2345ms')
        await expect(promise).rejects.toMatchObject({ cause })
    })

    it('Twilio notification path also uses the timeout option and maps timeout errors', async () => {
        const provider = new TwilioSmsProvider()
        mocks.twilioMessagesCreate.mockResolvedValueOnce({ sid: 'SM2', status: 'queued' })
        const result = await provider.sendNotification?.('+15005550006', 'hello')
        expect(result?.success).toBe(true)
        expect(mocks.twilioFactoryMock).toHaveBeenCalledWith('AC123', 'token123', { timeout: 2345 })

        const cause = timeoutError()
        mocks.twilioMessagesCreate.mockRejectedValueOnce(cause)
        await expect(provider.sendNotification?.('+15005550006', 'hello'))
            .rejects.toThrow('Twilio SMS request timed out after 2345ms')
    })
})

describe('storage adapter timeouts', () => {
    const s3Env = {
        S3_REGION: 'us-east-1',
        S3_BUCKET_NAME: 'bucket',
        S3_ACCESS_KEY_ID: 'id',
        S3_SECRET_ACCESS_KEY: 'secret',
    }

    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('S3 send passes abortSignal and maps timeout errors', async () => {
        const storage = new S3Storage(s3Env)
        mocks.sendMock.mockResolvedValueOnce({})
        const ok = await storage.upload(Buffer.from('x'), 'uploads/a.png', 'image/png')
        expect(ok.url).toBe('https://bucket.s3.us-east-1.amazonaws.com/uploads/a.png')
        expect(mocks.sendMock).toHaveBeenCalledWith(expect.anything(), { abortSignal: expect.any(AbortSignal) })

        const cause = timeoutError()
        mocks.sendMock.mockRejectedValueOnce(cause)
        const promise = storage.upload(Buffer.from('x'), 'uploads/b.png', 'image/png')
        await expect(promise).rejects.toThrow('S3 upload timed out after 3456ms')
        await expect(promise).rejects.toMatchObject({ cause })
    })

    it('S3 rethrows non-timeout errors unchanged', async () => {
        const storage = new S3Storage(s3Env)
        const cause = new Error('AccessDenied')
        mocks.sendMock.mockRejectedValueOnce(cause)
        await expect(storage.upload(Buffer.from('x'), 'uploads/c.png', 'image/png')).rejects.toBe(cause)
    })

    it('Vercel Blob put passes abortSignal and maps timeout errors', async () => {
        const storage = new VercelBlobStorage({ VERCEL_BLOB_TOKEN: 'blob-token', BLOB_READ_WRITE_TOKEN: '' })
        mocks.putMock.mockResolvedValueOnce({ url: 'https://blob.example.com/a.png' })
        const ok = await storage.upload(Buffer.from('x'), 'a.png', 'image/png')
        expect(ok.url).toBe('https://blob.example.com/a.png')
        expect(mocks.putMock).toHaveBeenCalledWith('a.png', expect.any(Buffer), expect.objectContaining({
            token: 'blob-token',
            abortSignal: expect.any(AbortSignal),
        }))

        const cause = timeoutError()
        mocks.putMock.mockRejectedValueOnce(cause)
        const promise = storage.upload(Buffer.from('x'), 'b.png', 'image/png')
        await expect(promise).rejects.toThrow('Vercel Blob upload timed out after 3456ms')
        await expect(promise).rejects.toMatchObject({ cause })
    })

    it('Vercel Blob rethrows non-timeout errors unchanged', async () => {
        const storage = new VercelBlobStorage({ VERCEL_BLOB_TOKEN: 'blob-token', BLOB_READ_WRITE_TOKEN: '' })
        const cause = new Error('forbidden')
        mocks.putMock.mockRejectedValueOnce(cause)
        await expect(storage.upload(Buffer.from('x'), 'c.png', 'image/png')).rejects.toBe(cause)
    })
})
