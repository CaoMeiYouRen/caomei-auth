import nodemailer, { type Transporter } from 'nodemailer'
import {
    EMAIL_HOST,
    EMAIL_PORT,
    EMAIL_SECURE,
    EMAIL_USER,
    EMAIL_PASS,
    EMAIL_TIMEOUT_MS,
} from '@/utils/shared/env'

export type MailerFactory = () => Transporter

export function createDefaultMailer(): Transporter {
    return nodemailer.createTransport({
        host: EMAIL_HOST,
        port: EMAIL_PORT || 587,
        secure: EMAIL_SECURE,
        connectionTimeout: EMAIL_TIMEOUT_MS,
        greetingTimeout: EMAIL_TIMEOUT_MS,
        socketTimeout: EMAIL_TIMEOUT_MS,
        auth: {
            user: EMAIL_USER,
            pass: EMAIL_PASS,
        },
    })
}
