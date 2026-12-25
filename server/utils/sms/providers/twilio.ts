import twilio from 'twilio'
import type { SmsProvider, SmsResult } from './types'
import { phoneSchema } from '@/utils/shared/validators'
import { PHONE_SENDER_NAME, SMS_TIMEOUT_MS, TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER } from '@/utils/shared/env'
import { createExternalTimeoutError, isExternalTimeoutError } from '@/server/utils/external-timeout'

export class TwilioSmsProvider implements SmsProvider {
    validatePhoneNumber(phoneNumber: string): boolean {
        return phoneSchema.safeParse(phoneNumber).success
    }

    async sendOtp(phoneNumber: string, code: string, expiresInMinutes: number): Promise<SmsResult> {
        // 验证必要配置
        if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_PHONE_NUMBER) {
            throw new Error('Twilio is not configured: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER')
        }

        const client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, { timeout: SMS_TIMEOUT_MS })

        // 构建短信内容
        const messageBody = `${PHONE_SENDER_NAME}欢迎您，您的验证码为${code}，${expiresInMinutes}分钟内有效，如非本人操作请忽略。`

        // 发送短信
        let message: Awaited<ReturnType<typeof client.messages.create>>
        try {
            message = await client.messages.create({
                body: messageBody,
                from: TWILIO_PHONE_NUMBER,
                to: phoneNumber,
            })
        } catch (error) {
            if (isExternalTimeoutError(error)) {
                throw createExternalTimeoutError('Twilio SMS request', SMS_TIMEOUT_MS, error)
            }
            throw error
        }

        return {
            success: true,
            sid: message.sid,
            message: '短信发送成功',
            // 返回额外的Twilio字段用于日志记录
            status: message.status,
            direction: message.direction,
            numSegments: message.numSegments,
            price: message.price,
            priceUnit: message.priceUnit,
            errorCode: message.errorCode,
            errorMessage: message.errorMessage,
        }
    }

    async sendNotification(phoneNumber: string, message: string): Promise<SmsResult> {
        if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_PHONE_NUMBER) {
            throw new Error('Twilio is not configured: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER')
        }
        const client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, { timeout: SMS_TIMEOUT_MS })
        let sent: Awaited<ReturnType<typeof client.messages.create>>
        try {
            sent = await client.messages.create({
                body: message,
                from: TWILIO_PHONE_NUMBER,
                to: phoneNumber,
            })
        } catch (error) {
            if (isExternalTimeoutError(error)) {
                throw createExternalTimeoutError('Twilio SMS request', SMS_TIMEOUT_MS, error)
            }
            throw error
        }
        return {
            success: true,
            sid: sent.sid,
            message: 'SMS notification sent',
            status: sent.status,
            direction: sent.direction,
            numSegments: sent.numSegments,
            price: sent.price,
            priceUnit: sent.priceUnit,
            errorCode: sent.errorCode,
            errorMessage: sent.errorMessage,
        }
    }
}
