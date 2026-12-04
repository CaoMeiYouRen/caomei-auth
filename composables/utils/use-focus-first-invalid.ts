import { nextTick, watch, type Ref } from 'vue'
import { focusFirstInvalidField } from '@/utils/web/focus-first-invalid'

/**
 * 表单错误出现后聚焦首个可见无效字段。
 *
 * 只在“新增非空错误字段”时触发；仅清空错误、写入空串（如 `errors.captcha = ''`）
 * 或修改同一字段的提示不会重复抢焦点。每次提交失败若需重新聚焦，应由调用方先清空
 * 错误再写入，而不是依赖同一 key 的提示文案变化。
 */
export function useFocusFirstInvalid(errors: Ref<Record<string, string>>): void {
    let previousKeys = new Set<string>()

    watch(errors, async (value) => {
        const currentKeys = new Set(
            Object.entries(value ?? {})
                .filter(([, message]) => Boolean(message))
                .map(([key]) => key),
        )
        const hasNewError = [...currentKeys].some((key) => !previousKeys.has(key))
        previousKeys = currentKeys

        if (!hasNewError) {
            return
        }

        await nextTick()
        focusFirstInvalidField()
    }, { deep: true })
}
