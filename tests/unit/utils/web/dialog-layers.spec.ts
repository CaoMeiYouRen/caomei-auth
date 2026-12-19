import { describe, it, expect } from 'vitest'
import { CONFIRM_DIALOG_Z_INDEX, DIALOG_Z_INDEX_SECONDARY } from '@/utils/web/dialog-layers'

describe('弹窗层级约定', () => {
    it('显式层级值与浮层层级契约一致', () => {
        expect(DIALOG_Z_INDEX_SECONDARY).toBe(1003)
        expect(CONFIRM_DIALOG_Z_INDEX).toBe(1005)
    })

    it('二级弹窗高于组件库基础内容层（1001）', () => {
        expect(DIALOG_Z_INDEX_SECONDARY).toBeGreaterThan(1001)
    })

    it('二级弹窗遮罩仍高于组件库基础内容层（1001）', () => {
        expect(DIALOG_Z_INDEX_SECONDARY - 1).toBeGreaterThan(1001)
    })

    it('确认框高于二级弹窗，且遮罩仍盖住二级弹窗内容', () => {
        expect(CONFIRM_DIALOG_Z_INDEX).toBeGreaterThan(DIALOG_Z_INDEX_SECONDARY)
        /* 遮罩取 zIndex - 1，必须仍高于二级弹窗的内容层 */
        expect(CONFIRM_DIALOG_Z_INDEX - 1).toBeGreaterThan(DIALOG_Z_INDEX_SECONDARY)
    })
})
