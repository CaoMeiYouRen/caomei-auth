import process from 'node:process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import Database from 'better-sqlite3'
import { buildDatabaseSslOptionsFromEnv } from '../../utils/shared/database-tls.ts'

/**
 * OAuth 重定向地址 fragment 存量盘点（阶段 25 M2.1 / D114）。
 *
 * 只读脚本：`--dry-run` 仅为兼容旧调用而保留（恒只读、无写分支）。按原始字符串是否含 `#` 判定
 * （与上游一致，含尾随 `#` 的空 fragment）；`%23` 这类编码内容不算。
 * 支持 SQLite / MySQL / PostgreSQL，方言由 `DATABASE_TYPE` 选择，
 * 与 `scripts/maintenance/prune-login-events.mjs` 同一模式。
 *
 * 用法：
 *   node scripts/maintenance/audit-oauth-fragment-redirects.mjs [--dry-run]
 *     [--database=database/caomei-auth.sqlite] [--json]
 *
 * MySQL / PostgreSQL 连接使用 `DATABASE_URL`；`--database` 只对 SQLite 生效。
 */

export const SCRIPT_NAME = 'audit-oauth-fragment-redirects'

export function parseArgs(argv) {
    const args = { dryRun: true, database: undefined, json: false, help: false }
    for (const arg of argv) {
        if (arg === '--dry-run') {
            args.dryRun = true
        } else if (arg === '--json') {
            args.json = true
        } else if (arg === '--help' || arg === '-h') {
            args.help = true
        } else if (arg.startsWith('--database=')) {
            args.database = arg.slice('--database='.length)
        } else {
            throw new Error(`Unknown argument: ${arg}`)
        }
    }
    return args
}

/** 表名受校验，避免 `DATABASE_ENTITY_PREFIX` 注入 */
export function resolveTableName(prefix = process.env.DATABASE_ENTITY_PREFIX || 'caomei_auth_') {
    if (!/^[A-Za-z0-9_]*$/u.test(prefix)) {
        throw new Error(`Invalid DATABASE_ENTITY_PREFIX: ${prefix}`)
    }
    return `${prefix}oauth_client`
}

export function buildSelectSql(table) {
    if (!/^[A-Za-z0-9_]+$/u.test(table)) {
        throw new Error(`Invalid table name: ${table}`)
    }
    return `SELECT client_id, name, redirect_uris FROM ${table} ORDER BY client_id`
}

/** TypeORM `simple-json` 在 SQLite 存文本，MySQL / PostgreSQL 可能已反序列化为数组 */
export function parseRedirectUris(value) {
    if (Array.isArray(value)) {
        return value.filter((item) => typeof item === 'string')
    }
    if (typeof value !== 'string' || value.trim() === '') {
        return []
    }
    try {
        const parsed = JSON.parse(value)
        return Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string') : []
    } catch {
        return []
    }
}

/**
 * 与上游 `validateClientRedirectUri` 同口径：原始字符串含 `#` 即 fragment（含尾随 `#`），
 * `%23` 这类编码不算。非法 URL 单独归入 invalid，不算 fragment 命中。
 */
export function classifyRedirectUri(uri) {
    try {
        new URL(uri)
    } catch {
        return 'invalid'
    }
    return uri.includes('#') ? 'fragment' : 'ok'
}

/**
 * 汇总盘点结果：`fragment` 为待处理清单，`invalid` 只做提示。
 * `client_id` 用作报告主键，name 允许为空。
 */
export function collectFindings(rows) {
    const findings = []
    const invalid = []
    for (const row of rows) {
        const clientId = String(row.client_id ?? '')
        const name = row.name ? String(row.name) : ''
        for (const uri of parseRedirectUris(row.redirect_uris)) {
            const kind = classifyRedirectUri(uri)
            if (kind === 'fragment') {
                findings.push({ clientId, name, uri })
            } else if (kind === 'invalid') {
                invalid.push({ clientId, name, uri })
            }
        }
    }
    return { findings, invalid }
}

function createSqliteClient(db) {
    return {
        all: async (sql) => db.prepare(sql).all(),
    }
}

async function withSqlite(databasePath, run) {
    const db = new Database(databasePath, { readonly: true, fileMustExist: true })
    try {
        return await run(createSqliteClient(db))
    } finally {
        db.close()
    }
}

/** MySQL 连接选项：与 app 共用数据库 TLS 默认策略 */
export function buildMysqlOptions(env = process.env) {
    return {
        timezone: env.DATABASE_TIMEZONE || 'local',
        ssl: buildDatabaseSslOptionsFromEnv(env),
    }
}

/** PostgreSQL 连接选项：与 app 共用数据库 TLS 默认策略 */
export function buildPostgresOptions(env = process.env) {
    return {
        ssl: buildDatabaseSslOptionsFromEnv(env),
    }
}

async function withMysql(url, env, run) {
    if (!url) {
        throw new Error('DATABASE_URL is required for MySQL')
    }
    const mysql = await import('mysql2/promise')
    const connection = await mysql.createConnection({
        uri: url,
        ...buildMysqlOptions(env),
    })
    try {
        return await run({
            all: async (sql) => {
                const [rows] = await connection.execute(sql)
                return rows
            },
        })
    } finally {
        await connection.end()
    }
}

async function withPostgres(url, env, run) {
    if (!url) {
        throw new Error('DATABASE_URL is required for PostgreSQL')
    }
    const { Client } = await import('pg')
    const client = new Client({
        connectionString: url,
        ...buildPostgresOptions(env),
    })
    await client.connect()
    try {
        return await run({
            all: async (sql) => (await client.query(sql)).rows,
        })
    } finally {
        await client.end()
    }
}

export async function withConnection(env, databasePath, run) {
    const type = env.DATABASE_TYPE || 'sqlite'
    if (type === 'sqlite') {
        return withSqlite(databasePath, run)
    }
    if (type === 'mysql') {
        return withMysql(env.DATABASE_URL, env, run)
    }
    if (type === 'postgres') {
        return withPostgres(env.DATABASE_URL, env, run)
    }
    throw new Error(`Unsupported DATABASE_TYPE: ${type}`)
}

/** 通用盘点入口：`client` 只需提供 `all(sql)`，脚本本身不提供写路径 */
export async function auditOauthFragmentRedirectsWithClient(client, options = {}) {
    const table = options.table ?? resolveTableName()
    const rows = await client.all(buildSelectSql(table))
    return collectFindings(rows)
}

function printHelp(output = process.stdout) {
    output.write(`Usage: node scripts/maintenance/${SCRIPT_NAME}.mjs [options]

  --dry-run            Accepted for compatibility; the script is always read-only
  --json               Print findings as JSON
  --database=<path>    SQLite database path (default DATABASE_PATH; SQLite only)

Dialect: DATABASE_TYPE=sqlite|mysql|postgres (MySQL / PostgreSQL use DATABASE_URL)
`)
}

export async function run(argv = process.argv.slice(2), env = process.env, output = process.stdout) {
    const args = parseArgs(argv)
    if (args.help) {
        printHelp(output)
        return 0
    }
    const type = env.DATABASE_TYPE || 'sqlite'
    const databasePath = args.database || env.DATABASE_PATH || 'database/caomei-auth.sqlite'
    const { findings, invalid } = await withConnection(env, databasePath, (client) => auditOauthFragmentRedirectsWithClient(client))

    if (args.json) {
        output.write(`${JSON.stringify({ type, findings, invalid }, null, 2)}\n`)
        return 0
    }

    output.write(`[${SCRIPT_NAME}] type=${type} mode=dry-run clients=${new Set(findings.map((item) => item.clientId)).size} `
        + `uris=${findings.length} invalid=${invalid.length}\n`)
    for (const finding of findings) {
        output.write(`  fragment client=${finding.clientId} name=${finding.name || '-'} uri=${finding.uri}\n`)
    }
    for (const item of invalid) {
        output.write(`  invalid client=${item.clientId} name=${item.name || '-'} uri=${item.uri}\n`)
    }
    if (findings.length === 0 && invalid.length === 0) {
        output.write(`[${SCRIPT_NAME}] no fragment or invalid redirect URIs found\n`)
    }
    return 0
}

const isDirectRun = typeof process.argv[1] === 'string'
    && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (isDirectRun) {
    try {
        process.exitCode = await run()
    } catch (error) {
        process.stderr.write(`[${SCRIPT_NAME}] ${error instanceof Error ? error.message : String(error)}\n`)
        process.exitCode = 1
    }
}
