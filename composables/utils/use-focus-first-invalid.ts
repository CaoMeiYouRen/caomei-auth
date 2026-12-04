import { nextTick, watch, type Ref } from 'vue'
import { focusFirstInvalidField } from '@/utils/web/focus-first-invalid'

/**
 * 表单错误出现后聚焦首个可见无效字段。
 *
 * 放在 flow 层而不是页面层，保证登录 / 注册 / 找回 / 快速登录 / 改密 / SSO 行为一致。
 */
export function useFocusFirstInvalid(errors: Ref<Record<string, string>>): void {
    watch(errors, async (value) => {
        if (!value || Object.keys(value).length === 0) {
            return
        }
        await nextTick()
        focusFirstInvalidField()
    }, { deep: true })
}
