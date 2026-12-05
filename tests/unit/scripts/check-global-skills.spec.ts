import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { checkGlobalSkills } from '../../../scripts/setup/check-global-skills.mjs'

function createSkillsDir(names: string[]) {
    const root = mkdtempSync(join(tmpdir(), 'global-skills-'))

    for (const name of names) {
        const dir = join(root, name)
        mkdirSync(dir, { recursive: true })
        writeFileSync(join(dir, 'SKILL.md'), `# ${name}\n`)
    }

    return root
}

describe('scripts/setup/check-global-skills', () => {
    it('passes the fallback check when both skills exist', () => {
        const path = createSkillsDir(['security-guardian', 'ui-validator'])
        const result = checkGlobalSkills({
            upstreamRepo: join(tmpdir(), 'missing-upstream'),
            candidateDirs: [{ label: 'test', path }],
        })

        expect(result.mode).toBe('fallback')
        expect(result.ok).toBe(true)
    })

    it('fails the fallback check when a skill is missing', () => {
        const path = createSkillsDir(['security-guardian'])
        const result = checkGlobalSkills({
            upstreamRepo: join(tmpdir(), 'missing-upstream'),
            candidateDirs: [{ label: 'test', path }],
        })

        expect(result.ok).toBe(false)
        expect(result.results.some((item) => item.skill === 'ui-validator' && item.status === 'missing')).toBe(true)
    })
})
