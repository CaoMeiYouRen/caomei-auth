import { readFileSync } from 'node:fs'
import Database from 'better-sqlite3'
import { describe, expect, it } from 'vitest'
import { CHANNEL_CHANGE_EXPIRES_IN_MS } from '../../../server/utils/channel-change'
import {
    seedVisualDatabase,
    VISUAL_ADMIN_EMAIL,
    VISUAL_CHANNEL_CHANGE_REQUEST_ID,
} from '../../../scripts/testing/visual-fixtures.mjs'

/**
 * 视觉夹具的隐式契约守卫（阶段 24 M5.3；契约说明见 tests/visual/helpers/session.ts）。
 *
 * 夹具里有三处「改名不出错、但会让基线悄悄漂移」的隐式耦合：
 * ① 管理员会话 token 必须属于管理员账号（否则 Admin 基线会渲染成未登录）；
 * ② 普通夹具会话 token 必须属于改绑请求的同一个人（否则 `/channel-change` 的语义与
 *    「不污染 `/security` 改绑卡片」的前提失效）；
 * ③ 改绑请求必须在视觉锚点的验证码窗口内，否则页面渲染「已过期」分支。
 */

const anchor = new Date('2026-06-15T12:00:00+08:00')
/* 与实现共用同一个常量：改窗口时测试与夹具契约一起跟随 */
const WINDOW_MS = CHANNEL_CHANGE_EXPIRES_IN_MS

function seed() {
    const db = new Database(':memory:')
    db.exec(readFileSync('database/sqlite/create.sql', 'utf8'))
    seedVisualDatabase(db, { anchor })
    return db
}

describe('视觉夹具契约', () => {
    it('管理员会话 token 属于管理员账号', () => {
        const db = seed()
        try {
            const row = db.prepare(`
                SELECT user.email AS email
                FROM caomei_auth_session AS session
                JOIN caomei_auth_user AS user ON user.id = session.user_id
                WHERE session.token = ?
            `).get('visual-admin-session-token') as { email: string } | undefined

            expect(row?.email).toBe(VISUAL_ADMIN_EMAIL)
        } finally {
            db.close()
        }
    })

    it('visual-session-token-11 属于 visual-user-11（改绑请求的所有者）', () => {
        const db = seed()
        try {
            const session = db.prepare('SELECT user_id AS userId FROM caomei_auth_session WHERE token = ?')
                .get('visual-session-token-11') as { userId: string } | undefined
            const request = db.prepare('SELECT user_id AS userId FROM caomei_auth_channel_change_request WHERE id = ?')
                .get(VISUAL_CHANNEL_CHANGE_REQUEST_ID) as { userId: string } | undefined

            expect(session?.userId).toBe('visual-user-11')
            expect(request?.userId).toBe(session?.userId)
        } finally {
            db.close()
        }
    })

    it('改绑请求在锚点的验证码窗口内，且 expiresAt 与线上请求同构', () => {
        const db = seed()
        try {
            const row = db.prepare(`
                SELECT created_at AS createdAt, expires_at AS expiresAt, status, source
                FROM caomei_auth_channel_change_request WHERE id = ?
            `).get(VISUAL_CHANNEL_CHANGE_REQUEST_ID) as { createdAt: string, expiresAt: string, status: string, source: string }

            const createdAt = new Date(`${row.createdAt.replace(' ', 'T')}Z`)
            const expiresAt = new Date(`${row.expiresAt.replace(' ', 'T')}Z`)

            expect(row.status).toBe('pending')
            expect(row.source).toBe('admin')
            /* 页面按 createdAt + 10min 判定 pending：锚点时仍要在窗口内 */
            expect(anchor.getTime() - createdAt.getTime()).toBeLessThan(WINDOW_MS)
            expect(expiresAt.getTime() - createdAt.getTime()).toBe(WINDOW_MS)
        } finally {
            db.close()
        }
    })
})
