import { describe, expect, it } from 'vitest'
import {
    collectUses,
    evaluateActionsPinning,
    hasWritePermission,
    inspectPermissions,
} from '../../../scripts/quality/check-actions-pinning.mjs'

/**
 * GitHub Actions 供应链钉定守卫（阶段 23 M5）。
 *
 * 不变量：授予写权限的 workflow 内所有远程 `uses:` 必须钉 40 位 SHA 且保留版本注释；
 * 未声明 `permissions:` 按写权限处理（仓库默认权限不可假设只读）；本地可复用 workflow
 * （`./...`）永不约束；只显式声明只读的 workflow 保持 tag。
 */

const sha = '3d3c42e5aac5ba805825da76410c181273ba90b1'

const writeWorkflow = (usesLine: string) => `name: Release
on:
  push:
    branches: [master]
permissions:
  contents: read
  packages: write
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@${sha}  # v7
      - ${usesLine}
`

const readWorkflow = `name: Test
on: [push]
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
`

describe('inspectPermissions', () => {
    it('块形式写权限', () => {
        expect(inspectPermissions(writeWorkflow('run: echo ok'))).toEqual({ declared: true, write: true })
    })

    it('行注释不影响判定', () => {
        expect(hasWritePermission('permissions: write-all  # 全部\n')).toBe(true)
        expect(hasWritePermission('permissions:   # 写权限\n  contents: write\n')).toBe(true)
        expect(hasWritePermission('permissions:\n  contents: write  # push\n')).toBe(true)
    })

    it('带引号的 write-all', () => {
        expect(hasWritePermission('permissions: "write-all"\n')).toBe(true)
    })

    it('只读声明不算写权限', () => {
        expect(hasWritePermission(readWorkflow)).toBe(false)
    })
})

describe('hasWritePermission', () => {
    it('识别块形式写权限', () => {
        expect(hasWritePermission(writeWorkflow('run: echo ok'))).toBe(true)
    })

    it('未声明 permissions 按写权限处理（fail closed）', () => {
        expect(hasWritePermission('name: x\non: [push]\njobs: {}\n')).toBe(true)
    })

    it('行内映射写权限命中', () => {
        expect(hasWritePermission('permissions: { contents: write }\n')).toBe(true)
    })

    it('行内只读映射不算', () => {
        expect(hasWritePermission('permissions: { contents: read }\n')).toBe(false)
    })

    it('作业级写权限同样命中', () => {
        const jobLevel = `${readWorkflow.split('jobs:')[0]}jobs:\n  release:\n    permissions:\n      issues: write\n`
        expect(hasWritePermission(jobLevel)).toBe(true)
    })
})

describe('collectUses', () => {
    it('解析动作、引用、SHA 与版本注释', () => {
        const entries = collectUses(writeWorkflow('uses: docker/build-push-action@v7'))
        expect(entries).toHaveLength(2)
        expect(entries[0]).toMatchObject({ action: 'actions/checkout', ref: sha, pinned: true, hasVersionComment: true })
        expect(entries[1]).toMatchObject({ action: 'docker/build-push-action', ref: 'v7', pinned: false })
    })

    it('识别带引号的写法', () => {
        const entries = collectUses('      - uses: "actions/checkout@v7"\n')
        expect(entries[0]).toMatchObject({ action: 'actions/checkout', ref: 'v7' })
    })

    it('注释掉的 uses 不计入', () => {
        expect(collectUses('      # - uses: actions/checkout@v7\n')).toEqual([])
    })
})

describe('evaluateActionsPinning', () => {
    it('写权限 + 全部钉 SHA 且带注释时通过', () => {
        expect(evaluateActionsPinning({ path: 'a.yml', content: writeWorkflow(`uses: docker/login-action@${sha}  # v4.8.0`) })).toEqual([])
    })

    it('写权限 + 可变 tag 时失败并点名行号', () => {
        const errors = evaluateActionsPinning({ path: '.github/workflows/release.yml', content: writeWorkflow('uses: docker/build-push-action@v7') })
        expect(errors).toHaveLength(1)
        expect(errors[0]).toContain('.github/workflows/release.yml:')
        expect(errors[0]).toContain('docker/build-push-action@v7')
        expect(errors[0]).toContain('40 位 commit SHA')
    })

    it('write-all 注释写法不能绕过', () => {
        const content = `permissions: write-all  # 全部\njobs:\n  a:\n    steps:\n      - uses: actions/checkout@v7\n`
        const errors = evaluateActionsPinning({ path: 'a.yml', content })
        expect(errors.some((error) => error.includes('actions/checkout@v7'))).toBe(true)
    })

    it('未声明 permissions 时要求显式声明', () => {
        const content = 'jobs:\n  a:\n    steps:\n      - uses: actions/checkout@v7\n'
        const errors = evaluateActionsPinning({ path: 'a.yml', content })
        expect(errors.some((error) => error.includes('未声明 permissions'))).toBe(true)
    })

    it('钉了 SHA 但缺版本注释时失败', () => {
        const errors = evaluateActionsPinning({ path: 'a.yml', content: writeWorkflow(`uses: docker/build-push-action@${sha}`) })
        expect(errors).toHaveLength(1)
        expect(errors[0]).toContain('版本注释')
    })

    it('本地可复用 workflow 不受约束', () => {
        const content = writeWorkflow('uses: ./.github/workflows/docker-build.yml')
        expect(evaluateActionsPinning({ path: 'a.yml', content })).toEqual([])
    })

    it('显式只读 workflow 保持 tag 也通过', () => {
        expect(evaluateActionsPinning({ path: 'test.yml', content: readWorkflow })).toEqual([])
    })
})
