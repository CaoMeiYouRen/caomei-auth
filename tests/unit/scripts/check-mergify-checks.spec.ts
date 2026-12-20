import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
    CHECK_KEY_PATTERN,
    collectRequiredChecks,
    collectWorkflowJobs,
    evaluateMergifyChecks,
    hasPullRequestTrigger,
} from '../../../scripts/quality/check-mergify-checks.mjs'

/**
 * Mergify 必备 check 名守卫（阶段 24 M6.1）。
 *
 * 不变量：`check-success=<name>` 引用的名字必须能在某个 workflow 的 job id 或 job `name`
 * 里找到——Mergify 不校验这个字符串，job 改名会让自动合并静默停摆或 fail-open。
 */

const testWorkflow = `name: Test
on:
  push:
  pull_request:
jobs:
  test:
    name: Test
    runs-on: ubuntu-latest
    steps:
      - run: echo test
  visual:
    name: Visual Regression
    runs-on: ubuntu-latest
    steps:
      - run: echo visual
`

const mergify = `pull_request_rules:
  - name: automatic merge
    conditions:
      - check-success=Test
      - check-success=Visual Regression
      - label=dependencies
    actions:
      merge:
        method: rebase
`

describe('collectWorkflowJobs', () => {
    it('解析 job id 与显示名，并忽略 steps 内的 name', () => {
        expect(collectWorkflowJobs(testWorkflow)).toEqual([
            { id: 'test', name: 'Test' },
            { id: 'visual', name: 'Visual Regression' },
        ])
    })

    it('没有 name 时回落到 job id', () => {
        const content = 'jobs:\n  unit-test:\n    runs-on: ubuntu-latest\n'
        expect(collectWorkflowJobs(content)).toEqual([{ id: 'unit-test', name: 'unit-test' }])
    })

    it('带引号的显示名去掉引号', () => {
        const content = 'jobs:\n  a:\n    name: "Test (node 24)"\n'
        expect(collectWorkflowJobs(content)[0]!.name).toBe('Test (node 24)')
    })

    it('jobs 段之后的顶层键不当作 job', () => {
        const content = 'jobs:\n  a:\n    runs-on: ubuntu-latest\nenv:\n  b:\n'
        expect(collectWorkflowJobs(content)).toEqual([{ id: 'a', name: 'a' }])
    })

    it('注释掉的 job 不计入', () => {
        const content = 'jobs:\n  # b:\n  a:\n    runs-on: ubuntu-latest\n'
        expect(collectWorkflowJobs(content)).toEqual([{ id: 'a', name: 'a' }])
    })
})

describe('collectRequiredChecks', () => {
    it('收集 = 与 : 两种写法', () => {
        const content = 'conditions:\n  - check-success=Test\n  - check-success: Visual Regression\n'
        expect(collectRequiredChecks(content)).toEqual([
            { line: 2, key: 'check-success', name: 'Test' },
            { line: 3, key: 'check-success', name: 'Visual Regression' },
        ])
    })

    it('支持行内列表', () => {
        const content = 'conditions:\n  - check-success: [Test, Visual Regression]\n'
        expect(collectRequiredChecks(content).map((check) => check.name)).toEqual(['Test', 'Visual Regression'])
    })

    it('正则条件不算具体 check 名', () => {
        const content = 'conditions:\n  - check-success~=^Test\n'
        expect(collectRequiredChecks(content)).toEqual([])
    })

    it('未知键与注释不计入', () => {
        const content = 'conditions:\n  # - check-success=Gone\n  - label=dependencies\n  - -draft\n'
        expect(collectRequiredChecks(content)).toEqual([])
    })

    it('CHECK_KEY_PATTERN 只接受三类 check 键', () => {
        expect(CHECK_KEY_PATTERN.test('check-success')).toBe(true)
        expect(CHECK_KEY_PATTERN.test('check-failure')).toBe(true)
        expect(CHECK_KEY_PATTERN.test('check-neutral')).toBe(true)
        expect(CHECK_KEY_PATTERN.test('check-pending')).toBe(false)
        expect(CHECK_KEY_PATTERN.test('status-success')).toBe(false)
    })
})

describe('evaluateMergifyChecks', () => {
    const workflows = [{ path: '.github/workflows/test.yml', content: testWorkflow }]

    it('check 名与 job 名一致时通过', () => {
        expect(evaluateMergifyChecks({ mergify, workflows })).toEqual([])
    })

    it('job 改名后失败并列出可用 check 名', () => {
        const renamed = [{ path: '.github/workflows/test.yml', content: testWorkflow.replace('    name: Test\n', '    name: Unit Tests\n') }]
        const errors = evaluateMergifyChecks({ mergify, workflows: renamed })

        expect(errors).toHaveLength(1)
        expect(errors[0]).toContain('mergify.yml:4')
        expect(errors[0]).toContain('「Test」')
        expect(errors[0]).toContain('Unit Tests')
    })

    it('没有 check-success 条件时失败（规则存在但门禁为空）', () => {
        const noChecks = 'pull_request_rules:\n  - conditions:\n      - label=dependencies\n'
        const errors = evaluateMergifyChecks({ mergify: noChecks, workflows })

        expect(errors).toHaveLength(1)
        expect(errors[0]).toContain('没有任何具体 check 条件')
    })

    it('只有正则条件时同样失败（不把正则当门禁存在）', () => {
        const regexOnly = 'conditions:\n  - check-success~=Test\n'
        expect(evaluateMergifyChecks({ mergify: regexOnly, workflows })).toHaveLength(1)
    })

    it('解析不到任何 job 时失败（fail closed）', () => {
        const errors = evaluateMergifyChecks({ mergify, workflows: [{ path: 'a.yml', content: 'name: no jobs\non: pull_request\n' }] })

        expect(errors).toHaveLength(1)
        expect(errors[0]).toContain('没有解析到任何 PR 触发的 job')
    })

    it('job 有显示名时只认显示名，不接受 job id（否则 Mergify 等不到该 check）', () => {
        const single = [{ path: 'a.yml', content: 'on: pull_request\njobs:\n  visual:\n    name: Visual Regression\n' }]
        const errors = evaluateMergifyChecks({ mergify: 'conditions:\n  - check-success=visual\n', workflows: single })

        expect(errors).toHaveLength(1)
        expect(errors[0]).toContain('「visual」')
        expect(errors[0]).toContain('Visual Regression')
    })

    it('没有 name 时回落到 job id', () => {
        const single = [{ path: 'a.yml', content: 'on: pull_request\njobs:\n  unit-test:\n    runs-on: ubuntu-latest\n' }]
        expect(evaluateMergifyChecks({ mergify: 'conditions:\n  - check-success=unit-test\n', workflows: single })).toEqual([])
    })

    it('只在非 PR 触发的 workflow 里出现的名字不算门禁，并点明原因', () => {
        const release = { path: '.github/workflows/release.yml', content: 'on:\n  schedule:\n    - cron: "0 0 * * *"\njobs:\n  release:\n    name: Release\n' }
        const errors = evaluateMergifyChecks({ mergify: 'conditions:\n  - check-success=Release\n', workflows: [workflows[0]!, release] })

        expect(errors).toHaveLength(1)
        expect(errors[0]).toContain('非 PR 触发')
        expect(errors[0]).toContain('release.yml')
        expect(errors[0]).toContain('可用值：Test、Visual Regression')
    })

    it('全部 workflow 都不在 PR 上触发时直接失败', () => {
        const release = [{ path: '.github/workflows/release.yml', content: 'on:\n  schedule:\n    - cron: "0 0 * * *"\njobs:\n  release:\n    name: Release\n' }]
        const errors = evaluateMergifyChecks({ mergify: 'conditions:\n  - check-success=Release\n', workflows: release })

        expect(errors).toHaveLength(1)
        expect(errors[0]).toContain('没有解析到任何 PR 触发的 job')
    })
})

describe('hasPullRequestTrigger', () => {
    it('块写法识别 pull_request 与 pull_request_target', () => {
        expect(hasPullRequestTrigger('on:\n  push:\n  pull_request:\n')).toBe(true)
        expect(hasPullRequestTrigger('on:\n  pull_request_target:\n    types: [opened]\n')).toBe(true)
    })

    it('行内写法识别数组与单值', () => {
        expect(hasPullRequestTrigger('on: [push, pull_request]\n')).toBe(true)
        expect(hasPullRequestTrigger('on: pull_request\n')).toBe(true)
        expect(hasPullRequestTrigger('on: [\'pull_request\']\n')).toBe(true)
    })

    it('只有 push / schedule / dispatch 时不算 PR 触发', () => {
        expect(hasPullRequestTrigger('on:\n  push:\n    branches: [master]\n')).toBe(false)
        expect(hasPullRequestTrigger('on:\n  schedule:\n    - cron: "0 0 * * *"\n  workflow_dispatch:\n')).toBe(false)
        expect(hasPullRequestTrigger('on: [push, workflow_dispatch]\n')).toBe(false)
    })

    it('没有 on 段时不算', () => {
        expect(hasPullRequestTrigger('jobs:\n  a:\n    runs-on: ubuntu-latest\n')).toBe(false)
    })

    it('注释掉的 pull_request 不算', () => {
        expect(hasPullRequestTrigger('on:\n  push:\n  # pull_request:\n')).toBe(false)
    })
})

describe('仓库 .github/mergify.yml 的 dependfix 规则', () => {
    const content = readFileSync(join(import.meta.dirname, '..', '..', '..', '.github', 'mergify.yml'), 'utf8')
    const rules = content.split(/^ {2}- name: /mu).slice(1)
    const dependfixRule = rules.find((rule) => rule.startsWith('automatic merge for dependfix pull requests'))
    const dependabotRule = rules.find((rule) => rule.startsWith('automatic merge for dependency bot pull requests'))

    it('保留原有 dependency bot 规则并包含独立的 dependfix 合并规则', () => {
        expect(dependabotRule).toBeTruthy()
        expect(dependfixRule).toBeTruthy()
        expect(dependfixRule).toContain('- base=master')
        expect(dependfixRule).toMatch(/- author~=\^\(\.\+\?\\\+\)\?dependfix\\\[bot\\\]\$/u)
        expect(dependfixRule).toContain('- -draft')
        expect(dependfixRule).toContain('- label!=duplicate')
        expect(dependfixRule).toContain('- check-success=Test')
        expect(dependfixRule).toContain('- check-success=Visual Regression')
        expect(dependfixRule).toContain('method: rebase')
        /* 原有规则不得因新增 dependfix 规则被改动 */
        expect(dependabotRule).toContain('label=dependencies')
        expect(dependabotRule).toContain('check-success=Test')
        expect(dependabotRule).toContain('check-success=Visual Regression')
    })
})
