/**
 * 聚焦首个可见的无效字段。
 *
 * 只处理 `aria-invalid="true"` 的原生控件；隐藏 Tab（v-show）与禁用控件会被跳过。
 * 返回是否找到可聚焦目标，便于调用方决定是否补错误摘要。
 */
export function focusFirstInvalidField(root: ParentNode = document): boolean {
    const candidates = root.querySelectorAll<HTMLElement>('[aria-invalid="true"]')

    for (const element of candidates) {
        if (element.hasAttribute('disabled') || element.getAttribute('aria-hidden') === 'true') {
            continue
        }
        /* v-show 隐藏的字段没有布局盒，不能抢焦点 */
        if (element.getClientRects().length === 0) {
            continue
        }
        element.focus()
        return true
    }

    return false
}
