import { PassThrough } from 'node:stream'
import mysql from 'mysql2'
import { describe, expect, it } from 'vitest'

function createOfflineConnection(options: { noBackslashEscapes?: boolean } = {}) {
    const connection = mysql.createConnection({
        stream: new PassThrough(),
        user: 'test',
        database: 'test',
        ...options,
    })
    connection.on('error', (error) => {
        void error
    })
    return connection
}

describe('mysql2 SQL 转义（NO_BACKSLASH_ESCAPES）回归', () => {
    it('noBackslashEscapes 模式使用双写单引号', () => {
        const connection = createOfflineConnection({ noBackslashEscapes: true })
        try {
            expect(connection.format('SELECT ?', ['a\'b'])).toBe('SELECT \'a\'\'b\'')
        } finally {
            connection.destroy()
        }
    })

    it('默认模式保持反斜杠转义，不改变既有行为', () => {
        const connection = createOfflineConnection()
        try {
            expect(connection.format('SELECT ?', ['a\'b'])).toBe('SELECT \'a\\\'b\'')
        } finally {
            connection.destroy()
        }
    })

    it('注入载荷在 noBackslashEscapes 模式下不会逃逸字符串字面量', () => {
        const connection = createOfflineConnection({ noBackslashEscapes: true })
        try {
            const escaped = connection.escape('x\\\' OR 1=1 -- ')
            expect(escaped).toContain('\'\' OR 1=1')
        } finally {
            connection.destroy()
        }
    })
})
