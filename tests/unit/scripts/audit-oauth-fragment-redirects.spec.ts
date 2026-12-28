import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import Database from 'better-sqlite3'
import { afterEach, describe, expect, it } from 'vitest'
import {
    auditOauthFragmentRedirectsWithClient,
    buildMysqlOptions,
    buildPostgresOptions,
    buildSelectSql,
    classifyRedirectUri,
    collectFindings,
    parseArgs,
    parseRedirectUris,
    resolveTableName,
    run,
} from '../../../scripts/maintenance/audit-oauth-fragment-redirects.mjs'

/**
 * OAuth 重定向地址 fragment 盘点脚本（阶段 25 M2.1）。
 * 只读脚本：任何路径都不允许出现写语句。
 */
describe('OAuth fragment 重定向地址盘点脚本', () => {
    const tempDirs: string[] = []

    afterEach(() => {
        for (const dir of tempDirs.splice(0)) {
            rmSync(dir, { recursive: true, force: true })
        }
    })

    it('默认 dry-run，--json 可用，未知参数报错', () => {
        expect(parseArgs([])).toMatchObject({ dryRun: true, json: false })
        expect(parseArgs(['--dry-run', '--json', '--database=/tmp/x.sqlite'])).toMatchObject({
            dryRun: true,
            json: true,
            database: '/tmp/x.sqlite',
        })
        expect(() => parseArgs(['--confirm'])).toThrow('Unknown argument')
    })

    it('表名前缀校验并拼接 oauth_client', () => {
        expect(resolveTableName('caomei_auth_')).toBe('caomei_auth_oauth_client')
        expect(() => resolveTableName('bad;drop')).toThrow('Invalid DATABASE_ENTITY_PREFIX')
        expect(buildSelectSql('caomei_auth_oauth_client')).toContain('FROM caomei_auth_oauth_client')
        expect(() => buildSelectSql('bad table')).toThrow('Invalid table name')
    })

    it('按原始字符串含 # 判定 fragment，尾随 # 与编码内容分别处理', () => {
        expect(classifyRedirectUri('https://a.example/cb#token')).toBe('fragment')
        expect(classifyRedirectUri('https://a.example/cb#')).toBe('fragment')
        expect(classifyRedirectUri('https://a.example/cb?x=1#frag')).toBe('fragment')
        expect(classifyRedirectUri('https://a.example/cb?next=%23hash')).toBe('ok')
        expect(classifyRedirectUri('https://a.example/cb?x=1,2')).toBe('ok')
        expect(classifyRedirectUri('not a url')).toBe('invalid')
    })

    it('兼容 simple-json 的数组与文本两种形态', () => {
        expect(parseRedirectUris(['https://a/cb'])).toEqual(['https://a/cb'])
        expect(parseRedirectUris('["https://a/cb"]')).toEqual(['https://a/cb'])
        expect(parseRedirectUris('not-json')).toEqual([])
        expect(parseRedirectUris(null)).toEqual([])
    })

    it('汇总 fragment 与 invalid，不丢客户端信息', () => {
        const { findings, invalid } = collectFindings([
            { client_id: 'client-1', name: '应用一', redirect_uris: '["https://a.example/cb#x","https://a.example/ok"]' },
            { client_id: 'client-2', name: null, redirect_uris: ['not a url'] },
        ])

        expect(findings).toEqual([
            { clientId: 'client-1', name: '应用一', uri: 'https://a.example/cb#x' },
        ])
        expect(invalid).toEqual([
            { clientId: 'client-2', name: '', uri: 'not a url' },
        ])
    })

    it('只发出 SELECT，不提供写路径', async () => {
        const calls: string[] = []
        const client = {
            all: async (sql: string) => {
                calls.push(sql)
                return []
            },
        }

        const result = await auditOauthFragmentRedirectsWithClient(client, { table: 'caomei_auth_oauth_client' })

        expect(result).toEqual({ findings: [], invalid: [] })
        expect(calls).toHaveLength(1)
        expect(calls[0]).toMatch(/^SELECT /u)
    })

    it('sqlite 实测：--json 输出盘点清单，默认输出摘要', async () => {
        const dir = mkdtempSync(join(tmpdir(), 'oauth-fragment-'))
        tempDirs.push(dir)
        const database = join(dir, 'test.sqlite')
        const db = new Database(database)
        db.exec(`
            CREATE TABLE caomei_auth_oauth_client (
                client_id TEXT PRIMARY KEY,
                name TEXT,
                redirect_uris TEXT NOT NULL
            )
        `)
        db.prepare('INSERT INTO caomei_auth_oauth_client (client_id, name, redirect_uris) VALUES (?, ?, ?)')
            .run('client-1', '应用一', '["https://a.example/cb#x","https://a.example/ok"]')
        db.prepare('INSERT INTO caomei_auth_oauth_client (client_id, name, redirect_uris) VALUES (?, ?, ?)')
            .run('client-2', '应用二', '["https://b.example/cb"]')
        db.close()

        let jsonOutput = ''
        await run(['--json', `--database=${database}`], { DATABASE_TYPE: 'sqlite' }, {
            write: (chunk: string) => {
                jsonOutput += chunk
                return true
            },
        } as unknown as typeof process.stdout)

        const parsed = JSON.parse(jsonOutput)
        expect(parsed.type).toBe('sqlite')
        expect(parsed.findings).toEqual([
            { clientId: 'client-1', name: '应用一', uri: 'https://a.example/cb#x' },
        ])
        expect(parsed.invalid).toEqual([])

        let textOutput = ''
        await run([`--database=${database}`], { DATABASE_TYPE: 'sqlite' }, {
            write: (chunk: string) => {
                textOutput += chunk
                return true
            },
        } as unknown as typeof process.stdout)

        expect(textOutput).toContain('mode=dry-run clients=1 uris=1 invalid=0')
        expect(textOutput).toContain('fragment client=client-1 name=应用一 uri=https://a.example/cb#x')
    })
})

describe('OAuth fragment 盘点脚本数据库 TLS 选项', () => {
    it('与主应用共用兼容默认 / 提供 CA 默认校验 / 显式 opt-out / CA 归一化', () => {
        expect(buildMysqlOptions({})).toEqual({ timezone: 'local', ssl: false })
        expect(buildMysqlOptions({ DATABASE_SSL: 'true' })).toEqual({ timezone: 'local', ssl: { rejectUnauthorized: false } })
        expect(buildPostgresOptions({ DATABASE_SSL: 'true' })).toEqual({ ssl: { rejectUnauthorized: false } })
        expect(buildPostgresOptions({
            DATABASE_SSL: 'true',
            DATABASE_SSL_REJECT_UNAUTHORIZED: 'false',
        })).toEqual({ ssl: { rejectUnauthorized: false } })
        expect(buildMysqlOptions({
            DATABASE_SSL: 'true',
            DATABASE_SSL_CA: 'a\\nb',
        })).toEqual({ timezone: 'local', ssl: { rejectUnauthorized: true, ca: 'a\nb' } })
    })
})
