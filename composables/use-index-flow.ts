import { authClient } from '@/lib/auth-client'

export async function useIndexFlow() {
    const localePath = useLocalePath()
    // 使用 SSR 渲染，解决界面刷新时的 UI 重渲染问题
    const { data: session } = await authClient.useSession((url, options) => useFetch(url, {
        ...options,
        headers: {
            ...options?.headers,
            ...useRequestHeaders(['cookie']),
        },
    }))

    function toLogin() {
        navigateTo(localePath('/login'))
    }

    function toQuickLogin() {
        navigateTo(localePath('/quick-login'))
    }

    function toRegister() {
        navigateTo(localePath('/register'))
    }

    function toForgotPassword() {
        navigateTo(localePath('/forgot-password'))
    }

    function toProfile() {
        navigateTo(localePath('/profile'))
    }

    function toAdmin() {
        navigateTo(localePath('/admin/users'))
    }

    return {
        session,
        toLogin,
        toQuickLogin,
        toRegister,
        toForgotPassword,
        toProfile,
        toAdmin,
    }
}
