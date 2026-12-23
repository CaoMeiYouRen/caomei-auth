import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const projectRoot = process.cwd()
const workflowsDir = join(projectRoot, '.github/workflows')

describe('runtime version pinning', () => {
    it('Dockerfile base images pin explicit Node and Alpine tags', () => {
        const dockerfile = readFileSync(join(projectRoot, 'Dockerfile'), 'utf-8')
        const baseImages = dockerfile
            .split(/\r?\n/u)
            .filter((line) => line.startsWith('FROM '))
            .map((line) => line.split(/\s+/u)[1])
            .filter((image) => image?.startsWith('caomeiyouren/alpine-nodejs'))

        expect(baseImages).toEqual([
            'caomeiyouren/alpine-nodejs:26.15.1-alpine3.23',
            'caomeiyouren/alpine-nodejs-minimize:26.15.1-alpine3.23',
        ])
    })

    it('GitHub Actions workflows pin Node 26.15.1 instead of lts/*', () => {
        const workflowFiles = readdirSync(workflowsDir).filter((name) => /\.ya?ml$/u.test(name))
        const versions = workflowFiles.flatMap((name) => {
            const content = readFileSync(join(workflowsDir, name), 'utf-8')
            return [...content.matchAll(/^\s*node-version:\s*["']?([^"'\s#]+)["']?/gmu)]
                .map((match) => ({ name, version: match[1] }))
        })

        expect(versions.length).toBeGreaterThan(0)
        for (const { name, version } of versions) {
            expect(version, name).toBe('26.15.1')
        }
    })
})
