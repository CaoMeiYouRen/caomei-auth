import { authClient } from '@/lib/auth-client'
import { hasAdminRole } from '@/utils/shared/roles'
import { navigateTo, useFetch } from '#imports'

type NavigateHandler = typeof navigateTo
type UseFetchHandler = typeof useFetch

/**
 * 站内路径解析器：默认恒等，入口（composable）传入 `useLocalePath()` 的结果，
 * 保证非默认语言下跳转带语言前缀（RG-B1）。
 */
export type PathResolver = (to: string) => string

/* 单测与工具函数需要一个显式恒等解析器；生产入口必须传 useLocalePath()，默认值会让「忘传」静默丢前缀 */
export const identityPathResolver: PathResolver = (to) => to

let navigateHandler: NavigateHandler = navigateTo
let useFetchHandler: UseFetchHandler = useFetch

export function injectNavigationDeps(deps: {
    navigate?: NavigateHandler
    useFetch?: UseFetchHandler
} = {}) {
    if (deps.navigate) {
        navigateHandler = deps.navigate
    }

    if (deps.useFetch) {
        useFetchHandler = deps.useFetch
    }
}

export function resetNavigationDeps() {
    navigateHandler = navigateTo
    useFetchHandler = useFetch
}

/**
 * 登录后的统一跳转逻辑
 * 如果是管理员，跳转到管理后台；否则跳转到个人中心
 */
export async function navigateAfterLogin(resolvePath: PathResolver) {
    try {
        // 获取当前用户会话
        const { data: session } = await authClient.useSession(useFetchHandler)

        // 检查用户是否为管理员
        if (hasAdminRole(session.value?.user?.role)) {
            // 管理员跳转到用户管理页
            navigateHandler(resolvePath('/admin/users'))
        } else {
            // 普通用户跳转到个人中心
            navigateHandler(resolvePath('/profile'))
        }
    } catch (error) {
        // 如果获取会话失败，默认跳转到个人中心
        console.warn('获取用户会话失败，使用默认跳转:', error)
        navigateHandler(resolvePath('/profile'))
    }
}

/**
 * 带延迟的登录后跳转
 * @param delay 延迟时间（毫秒），默认 1200ms
 */
export function navigateAfterLoginWithDelay(resolvePath: PathResolver, delay: number = 1200) {
    setTimeout(() => {
        void navigateAfterLogin(resolvePath)
    }, delay)
}

/**
 * 跳转到指定站内路径（2FA 挑战完成后回到原始目标）
 * @param path 站内路径
 * @param delay 延迟时间（毫秒），默认 1200ms
 */
export function navigateToWithDelay(path: string, delay: number = 1200) {
    setTimeout(() => {
        navigateHandler(path)
    }, delay)
}
