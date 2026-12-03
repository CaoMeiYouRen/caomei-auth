import { betterAuth } from 'better-auth'
import { baseAuthOptions } from './auth/base-options'
import { authHooks, databaseHooks } from './auth/hooks'
import { authPlugins } from './auth/plugins'
import { secondaryStorage } from '@/server/database/storage'

function createAuthInstance() {
    return betterAuth({
        ...baseAuthOptions,
        hooks: authHooks,
        databaseHooks,
        plugins: authPlugins,
        ...secondaryStorage ? { secondaryStorage } : {},
    })
}

type AuthInstance = ReturnType<typeof createAuthInstance>

let authInstance: AuthInstance | null = null

/** 延迟创建 better-auth 实例：首次访问时才读取 `dataSource`，避免 Nitro 产物顶层求值顺序问题 */
export function getAuthInstance(): AuthInstance {
    if (!authInstance) {
        authInstance = createAuthInstance()
    }
    return authInstance
}

/**
 * 延迟初始化的 better-auth 代理。
 *
 * `server/database` 通过顶层 `await` 导出 `dataSource`；Rollup 将模块拼进同一 chunk 后，
 * `betterAuth()` 可能排在 `const dataSource = await ...` 之前求值，直接访问会触发 TDZ。
 * 代理把实例创建推迟到首次调用（请求期），此时数据库已初始化完成。
 */
export const auth = new Proxy({} as AuthInstance, {
    get(_target, property) {
        const instance = getAuthInstance()
        const value = Reflect.get(instance, property)
        return typeof value === 'function' ? value.bind(instance) : value
    },
})
