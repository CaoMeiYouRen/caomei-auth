import { createRequire } from 'node:module'
import * as parse5 from 'parse5'
import { describe, expect, it } from 'vitest'

const require = createRequire(import.meta.url)
const parse5Cjs = require('parse5') as typeof parse5

describe('parse5 低代理对回归（GHSA-wp8c-jm64-5g84）', () => {
    const implementations: Array<[string, typeof parse5]> = [
        ['esm', parse5],
        ['cjs', parse5Cjs],
    ]

    it.each(implementations)('%s 模式解析连续低代理不抛出 RangeError', (_mode, parser) => {
        const errors: string[] = []
        const document = parser.parse('\uDC00\uDC00', {
            onParseError: (error) => errors.push(error.code),
        })

        expect(document.nodeName).toBe('#document')
        expect(errors.filter((code) => code === 'surrogate-in-input-stream')).toHaveLength(2)
    })

    it.each(implementations)('%s 模式保留合法代理对并标记孤立低代理', (_mode, parser) => {
        const errors: string[] = []
        const fragment = parser.parseFragment('<a\uDC00\uDC00\uD83D\uDE00\uDFFF>', {
            onParseError: (error) => errors.push(error.code),
        })

        expect(fragment.childNodes).toHaveLength(1)
        expect(fragment.childNodes[0]?.nodeName).toBe('a\uDC00\uDC00\uD83D\uDE00\uDFFF')
        expect(errors.filter((code) => code === 'surrogate-in-input-stream')).toHaveLength(3)
    })
})
