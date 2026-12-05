import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { checkGlobalSkillVendoring } from '../../../scripts/ai/check-global-skill-vendoring.mjs'

function createRoot() {
    return mkdtempSync(join(tmpdir(), 'global-skill-vendoring-'))
}

describe('scripts/ai/check-global-skill-vendoring', () => {
    it('passes when both overrides exist and no canonical skill is vendored', () => {
        const root = createRoot()
        mkdirSync(join(root, '.ai', 'overrides', 'skills'), { recursive: true })
        writeFileSync(join(root, '.ai', 'overrides', 'skills', 'security-guardian.md'), '# security\n')
        writeFileSync(join(root, '.ai', 'overrides', 'skills', 'ui-validator.md'), '# ui\n')

        expect(checkGlobalSkillVendoring({ rootDir: root })).toEqual({ ok: true, issues: [] })
    })

    it('reports vendored skills and missing overrides', () => {
        const root = createRoot()
        mkdirSync(join(root, '.github', 'skills', 'security-guardian'), { recursive: true })
        mkdirSync(join(root, '.github', 'skills', 'ui-validator'), { recursive: true })

        const result = checkGlobalSkillVendoring({ rootDir: root })

        expect(result.ok).toBe(false)
        expect(result.issues.filter((issue) => issue.type === 'vendored-global-skill')).toHaveLength(2)
        expect(result.issues.filter((issue) => issue.type === 'missing-skill-override')).toHaveLength(2)
    })
})
