# 开发规范 (Development Specifications)

本文档规定了项目的开发标准，旨在确保代码库的质量、可维护性和类型安全性。

## 1. 核心原则

-   **类型安全**: 强制使用 TypeScript 进行开发。
    -   严禁使用 `any` 类型。
    -   优先使用 `unknown` 或具体的类型定义。
    -   使用类型收窄函数（Type Guards）确保运行时安全。
-   **函数设计**:
    -   尽可能使用 `return` 提前结束函数执行，减少嵌套层级。
    -   维持逻辑的平坦性，提高可读性。
-   **变更管理**: 改动代码时应遵循最小变更原则，避免引入不必要的复杂性或副作用。

## 2. 命名与格式

-   **文件命名**: 优先使用全小写字母和连字符（kebab-case），如 `my-component.vue`。
-   **目录结构**:
    -   `components/`: Vue 组件。遵循 kebab-case 命名。
    -   `pages/`: Nuxt 页面。路径即路由。
    -   `server/`: 后端逻辑，包含 API、数据库实体、中间件等。
    -   `utils/`: 通用工具函数（前后端共享或前端专用）。
    -   `server/utils/`: 后端专用工具函数。
-   **代码风格**:
    -   遵循 `ESLint` 和 `Stylelint` 规则。
    -   使用项目预设的 `eslint-config-cmyr` 和 `stylelint-config-cmyr`。
    -   提交代码前必须通过 `pnpm lint` 检查。
-   **导入规范**:
    -   同一模块同时需要值和类型时，统一写 `import { fn, type T }` 合并导入。
    -   禁止用 `import type { ... }` 整行替换原本含值导入的行：`typecheck` 可能仍绿，但生产构建会丢失值绑定并在 hydration 时直接报错。

## 3. 技术栈约束

-   **核心框架**: Nuxt 3 (Vue 3 + Nitro)。
-   **样式方案**: SCSS。
    -   优先使用 `styles/` 目录中的变量和混合宏（mixins）。
    -   图标库统一使用 `@mdi/font`。
-   **核心依赖使用指南**:
    -   常用工具: `lodash-es`
    -   时间日期: `dayjs`
    -   文件系统: `fs-extra`
    -   电话校验: `google-libphonenumber`
    -   日志记录: 内部 `logger` 模块
-   **组件库**: caomei-ui。图表统一用 `CaomeiChart`（ECharts 内核），二维码统一用 `CaomeiQRCode`；禁止重新引入 `chart.js` / `qrcode` 直接依赖或直连对应包（阶段 26，守卫见 `tests/unit/scripts/chart-dependencies-contract.spec.ts`）。
    - **DataTable**: 分页与排序均已提供（含受控 / `lazy` 服务端分页）。服务端排序必须受控 `sortField` / `sortOrder`，在 `@sort` 后由父级重取；组件没有 `manualSorting` 开关，不得在页面内做客户端二次排序。可排序列的 `accessor` 必须使用 `controlledSortAccessor`（常量）让客户端排序成为 no-op，展示内容交给 `#cell-*` 插槽或列的 `cell`；`lazy` 配 `totalRecords`；首 / 末页按钮需显式开启 `showEdges`。
        - **`manualSorting` 裁定（阶段 28 M3.2）**：caomei-ui 未透传 `manualSorting`，本项目维持「中性 accessor + `cell` / `#cell-*`」方案，不做页面内绕过、不 fork 组件；上游透传仅作为候选留在 [backlog §3.2](../plan/backlog.md#32-质量与测试)，提 issue 前需用户确认。
        - **守卫**：`tests/unit/pages/admin/admin-sort-contract.spec.ts` 静态校验每个 `sortable: true` 列都提供 `cell` 或同名 `#cell-*` 插槽，新增排序页必须通过该契约。
    - **FormItem**: `required` 只渲染视觉必填标记，不注入 `required` / `aria-required`；label 走 `aria-labelledby`，点击标签不聚焦输入框。消费方需按字段绑定 `required` / `aria-required`，需要点击聚焦时用 `FloatLabel` 或自绘 `<label :for>`；校验仍归 `useForm` + Zod。
    - **上游候选**: `manualSorting` 透传、FormItem 必填 / label 增强等上游能力诉求，先登记 backlog 并由用户裁定后再提 issue，不在项目内做临时绕过（见 [backlog §3.2](../plan/backlog.md#32-质量与测试)）。
-   **数据库**: TypeORM。支持多种数据库（PostgreSQL, MySQL, SQLite）。
-   **校验框架**: **Zod**。
    -   统一使用 Zod 进行 Schema 驱动开发。
    -   Schema 定义应存放于 `utils/shared/validators.ts` 或 `utils/shared/schemas.ts` 以便前后端复用。

## 4. 核心模式与实践

### 4.1 校验模式 (Validation)

项目采用 **单一事实来源 (Single Source of Truth)** 的校验模式：

1. **定义**: 在共享目录定义 `Zod Schema`。
2. **前端**: 使用 `useForm` 并传入 `zodSchema` 进行实时校验。
3. **后端**: API Handler 中使用 `schema.parse(body)` 进行运行时数据验证。
4. **类型**: 通过 `z.infer<typeof schema>` 自动推导 TypeScript 类型。

### 4.2 API 与 数据交互

-   **页面导航**: 优先使用 `navigateTo`，避免直接操作 `router`。
-   **数据预取**: 在 SSR 场景下优先使用 `useFetch` 或 `useAsyncData`。
-   **请求方法**: 优先使用项目封装的 `fetch` 逻辑，确保统一的错误处理和日志记录。

### 4.3 文件规模门禁

-   **阈值**: 单个源文件（`.ts` / `.tsx` / `.vue` / `.mjs` / `.js` / `.cjs`）不得超过 600 行，与 ESLint `max-lines` 同口径（按 `wc -l` 计行）。
-   **新增超限**: 新文件超限直接失败，不得通过加入基线绕过；必须拆分。
-   **基线文件**: `scripts/quality/file-size-baseline.json` 只登记存量超限文件，条目必须写明 `owner` 与拆分计划；行数只允许缩减，增长即失败。
-   **命令**: `pnpm quality:file-size` 校验；拆分完成后执行 `pnpm quality:file-size:update` 收紧基线（只更新行数与移除条目，不新增）。
-   **新增条目防线**: PR 场景由 CI 传入 `--compare-ref=<base sha>`，出现基线新增条目即失败；确需登记存量超限文件时必须人工评审并显式加 `--allow-new-baseline`。

## 5. 版本控制与提交

-   **分支管理**:
    -   主分支: `master`
    -   功能开发: `feature/<功能描述>`
-   **提交规范**: 符合 [Conventional Commits](https://www.conventionalcommits.org/) 规范。
    -   使用 `pnpm commit` (Commitizen) 引导提交。
    -   提交信息应清晰描述改动目的。
