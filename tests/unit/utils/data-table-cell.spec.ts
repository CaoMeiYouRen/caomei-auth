import { describe, expect, it } from 'vitest'
import { dataTableCellText } from '@/utils/web/data-table-cell'

/**
 * 阶段 27 M4.1：中性 accessor 下复刻 DataTable 默认文本单元格。
 */
describe('dataTableCellText', () => {
    it('绝对列宽启用截断类名与 maxWidth 上限', () => {
        const vnode = dataTableCellText('2026-12-03', '160px') as unknown as { props: { class: string, style: { maxWidth: string } }, children: { default: () => string } }

        expect(vnode.props.class).toBe('caomei-data-table__text caomei-data-table__text--truncate')
        expect(vnode.props.style.maxWidth).toContain('160px')
        expect(vnode.props.style.maxWidth).toContain('var(--caomei-data-table-cell-padding-inline')
        expect(vnode.children.default()).toBe('2026-12-03')
    })

    it('非绝对列宽只保留基础文本类名', () => {
        const vnode = dataTableCellText('2026-12-03', '20%') as unknown as { props: { class: string, style?: unknown } }

        expect(vnode.props.class).toBe('caomei-data-table__text')
        expect(vnode.props.style).toBeUndefined()
    })

    it('未提供列宽时不设置样式', () => {
        const vnode = dataTableCellText('2026-12-03') as unknown as { props: { class: string, style?: unknown } }

        expect(vnode.props.class).toBe('caomei-data-table__text')
        expect(vnode.props.style).toBeUndefined()
    })

    it('空值仍渲染空文本盒', () => {
        const vnode = dataTableCellText('', '180px') as unknown as { children: { default: () => string } }

        expect(vnode.children.default()).toBe('')
    })
})
