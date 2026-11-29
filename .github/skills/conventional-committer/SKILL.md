---
name: conventional-committer
description: 需要生成 Conventional Commit 提交消息并执行单次提交时使用。适用于 feat、fix、docs、refactor、test、build、ci、chore 等常规提交场景。先检查质量门，再分析 diff，再生成符合 commitlint 预期的消息。

metadata:
  internal: true
---

# Conventional Committer

铁律：不要在不了解本次实际变更范围和质量状态的前提下直接 `git add .` 然后提交。

## 工作流

- [ ] Step 1: 确认是否允许提交 ⚠️ REQUIRED
	- [ ] 1.1 检查用户是否明确要求提交。
	- [ ] 1.2 确认质量检查已经完成，或明确告知仍有风险。
- [ ] Step 2: 审视变更范围 ⚠️ REQUIRED
	- [ ] 2.1 查看 `git status` 与 `git diff`，识别应该提交的文件。
	- [ ] 2.2 排除临时文件、生成物和无关改动。
	- [ ] 2.3 改动面较大时按「多提交交付」拆分暂存范围，一次提交只覆盖一个逻辑变更。
- [ ] Step 3: 生成提交消息
	- [ ] 3.1 先判断 type，再决定是否需要 scope。
	- [ ] 3.2 描述聚焦「为什么」和「本次改了什么」，使用中文或用户使用的语言，保持简洁可读。
	- [ ] 3.3 判定是否为破坏性提交（`!` 头部或 `BREAKING CHANGE:` footer）；是则先取得人工确认，未确认不得进入 Step 4。
	- [ ] 3.4 确认后按「破坏性提交」写入 `Breaking-Review:` 行，置于 `BREAKING CHANGE:` 之前。
- [ ] Step 4: 执行提交 (conditional)
	- [ ] 4.1 只有在用户明确允许时才执行 `git add` / `git commit`。
	- [ ] 4.2 提交后复查消息是否符合 commitlint 习惯。
	- [ ] 4.3 钩子失败必须修复后重试；不得使用 `--no-verify` 跳过 commitlint / lint-staged / commit-msg 检查。若确认是工具链环境问题，报告用户并停止提交。
	- [ ] 4.4 依赖类批量修复统一使用中文格式：`chore(deps): xxx`，让提交消息能跨项目复用。

## 提交消息格式

```text
<type>(<scope>): <subject>
<空行>
- <变更条目 1>
- <变更条目 2>
<空行>
<可选 footer：Breaking-Review: / BREAKING CHANGE: / Closes #123>
```

- 首行必须是 `<type>(<scope>): <subject>`；`scope` 可省略，`subject` 不加句号。
- 正文用 `-` 列表写「本次改了什么、为什么」，一项一行。
- footer 每行独立；关联 issue 用 `Closes #123`。

### 常见 type

- feat
- fix
- docs
- refactor
- test
- build
- ci
- chore
- perf
- revert

## 单次提交与多提交交付

- **默认单次提交**：原子任务优先一次落盘，避免为凑提交数制造空提交。
- **需要拆分时**：改动跨模块、跨阶段或单一 diff 已难以审阅，按「依赖升级 / 功能实现 / 测试 / 文档」等逻辑边界拆分。
- **拆分顺序**：先基础设施（依赖、脚本），再实现，再测试，最后文档；每一步都应是可独立回滚的完整变更。
- **暂存边界**：用 `git add <path>` 精确暂存；不要用 `git add .` 把无关文件带进来。
- **多提交的验证**：拆分后至少保证最终提交树通过全量门禁；中间提交允许只通过相关子集检查。

## 破坏性提交

破坏性提交指消息含 `!` 头部（`<type>(<scope>)!:`）或 `BREAKING CHANGE:` footer 的提交。

- 提交前必须取得人工确认；AI 自查与 Review Gate 不替代。
- 头部不应带 `!`：本仓 changelog parser 不识别 `!` 头部，破坏性只由 `BREAKING CHANGE:` footer 表达。
- 记录格式、确认主体、重确认与合并落库口径见 [Git 规范](../../../docs/standards/git.md) 的「3.2 破坏性提交人工审查」。
- `.husky/commit-msg` 会对缺记录 / 格式错 / 位置错 / `!` 头部 / squash 风险给出 warning；warning 不是通过，必须修正记录后再提交。

## 项目覆盖锚点

- 提交格式与破坏性口径：[Git 规范 §3.1 / §3.2](../../../docs/standards/git.md#31-提交消息格式)。
- 项目提交纪律：[AGENTS.md §7.3](../../../AGENTS.md#73-提交规范-commit-convention)。
- 质量门与审计：[AGENTS.md](../../../AGENTS.md) 的 PDTFC 与 Review Gate。
- 若项目提供 `.ai/overrides/skills/conventional-committer.md`，先加载覆盖文件，冲突以覆盖文件为准；覆盖文件只写差异，不重复本文件条款。

## 反模式

- 不看 diff，直接用模糊消息如「更新文件」。
- 把多类变更混成一个没有 scope 的提交。
- 在质量检查未完成时默认提交。
- 使用 `--no-verify` 跳过 husky 钩子。
- 破坏性提交未经人工确认就落库，或只写 `!` 而不写 `BREAKING CHANGE:` footer。
- 把 `Breaking-Review:` 写在 `BREAKING CHANGE:` 之后（会被并入 note 文本）。

## 交付前检查

- [ ] 已确认本次允许提交。
- [ ] 暂存范围只包含相关变更。
- [ ] 提交消息符合 Conventional Commits 语义。
- [ ] 破坏性提交已取得人工确认，且同时含 `Breaking-Review:` 与 `BREAKING CHANGE:` footer（前者在前）。
- [ ] 已说明任何未完成的质量风险。
