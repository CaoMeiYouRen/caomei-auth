# caomei-auth

# [1.24.0](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.23.0...v1.24.0) (2027-01-02)


### ✨ 新功能

* **security:** 为邮件 / 短信 / 存储外部调用增加显式超时 ([5fdbd6a](https://github.com/CaoMeiYouRen/caomei-auth/commit/5fdbd6a))
* **security:** 增加 CSP 低风险指令并记录 SF-11 评估 ([648f761](https://github.com/CaoMeiYouRen/caomei-auth/commit/648f761))
* **security:** 增加 SF-04 trustEmailVerified 前提守卫 ([1aa21f3](https://github.com/CaoMeiYouRen/caomei-auth/commit/1aa21f3))
* **security:** 按 SF-03 契约默认关闭 SSO 属性直授管理员 ([99ba2e7](https://github.com/CaoMeiYouRen/caomei-auth/commit/99ba2e7))
* **security:** 按 SF-06 契约默认校验证书链并统一脚本 TLS 口径 ([5baa41f](https://github.com/CaoMeiYouRen/caomei-auth/commit/5baa41f))
* **security:** 按 SF-10 建议最小化 API 指纹暴露 ([9a4b1ad](https://github.com/CaoMeiYouRen/caomei-auth/commit/9a4b1ad))


### 🐛 Bug 修复

* **deps:** 修复 js-yaml 与 ws HIGH 告警 ([6cc5852](https://github.com/CaoMeiYouRen/caomei-auth/commit/6cc5852))
* **deps:** 修复 node-forge HIGH 告警并升级至 1.5.0 ([200c598](https://github.com/CaoMeiYouRen/caomei-auth/commit/200c598))
* **deps:** 修复 pnpm-lock.yaml 重复的 lru-cache 键 ([cf745b9](https://github.com/CaoMeiYouRen/caomei-auth/commit/cf745b9))
* **security:** 回滚 SF-06 数据库 TLS 默认收紧 ([61433e2](https://github.com/CaoMeiYouRen/caomei-auth/commit/61433e2))

# [1.23.0](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.22.0...v1.23.0) (2026-12-26)


### ✨ 新功能

* **deps:** 升级 caomei-ui 至 1.9.0 并修复 Select 必填语义 ([7271b20](https://github.com/CaoMeiYouRen/caomei-auth/commit/7271b20))
* **i18n:** 增加 seo-ready 单语试点只读预检脚本 ([16b7983](https://github.com/CaoMeiYouRen/caomei-auth/commit/16b7983))
* **ui:** 升级 caomei-ui 至 1.8.0 并修复表单错误提示间距 ([889973d](https://github.com/CaoMeiYouRen/caomei-auth/commit/889973d))


### 🐛 Bug 修复

* **a11y:** 清理冗余 FormItem 聚焦插件并接线必填语义 ([c97263a](https://github.com/CaoMeiYouRen/caomei-auth/commit/c97263a))
* **admin:** 服务端排序启用 manual-sorting 并处理空排序 ([c9a3e6c](https://github.com/CaoMeiYouRen/caomei-auth/commit/c9a3e6c))
* **admin:** 空排序不再发送孤立 sortOrder ([b78028b](https://github.com/CaoMeiYouRen/caomei-auth/commit/b78028b))
* **ci:** 忽略 seo-ready 预检测试的 TODO 误报 ([9594c9d](https://github.com/CaoMeiYouRen/caomei-auth/commit/9594c9d)), closes [#787](https://github.com/CaoMeiYouRen/caomei-auth/issues/787)
* **deps:** 修复 TODO 误报忽略并强制 css-what 8.1.0 ([2944b8b](https://github.com/CaoMeiYouRen/caomei-auth/commit/2944b8b)), closes [#784](https://github.com/CaoMeiYouRen/caomei-auth/issues/784)
* **deps:** 升级 mysql2 并修补 parse5 解析健壮性 ([87c6bef](https://github.com/CaoMeiYouRen/caomei-auth/commit/87c6bef))
* **deps:** 回滚 css-what 8.1.0 override 修复生产 500 ([8b7b1a4](https://github.com/CaoMeiYouRen/caomei-auth/commit/8b7b1a4))
* **docs:** 文档链接门禁校验站点可服务范围并泛化中文导航 ([7cc60d1](https://github.com/CaoMeiYouRen/caomei-auth/commit/7cc60d1))
* **i18n:** seo-ready 预检脚本支持帮助并先校验语言登记 ([5ffa62e](https://github.com/CaoMeiYouRen/caomei-auth/commit/5ffa62e))
* **upload:** 上传文件名随机段改用 crypto.randomUUID ([3e8bdb6](https://github.com/CaoMeiYouRen/caomei-auth/commit/3e8bdb6))

# [1.22.0](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.21.0...v1.22.0) (2026-12-19)


### ✨ 新功能

* **ci:** 周审计追踪按需创建并自动关闭 ([18d25c4](https://github.com/CaoMeiYouRen/caomei-auth/commit/18d25c4))
* **i18n:** 交付 de-DE business 六个模块翻译 ([9257a7f](https://github.com/CaoMeiYouRen/caomei-auth/commit/9257a7f))
* **i18n:** 交付 de-DE core 六个模块翻译 ([e25ee49](https://github.com/CaoMeiYouRen/caomei-auth/commit/e25ee49))
* **i18n:** 交付 fr-FR business 六个模块翻译 ([1b07d15](https://github.com/CaoMeiYouRen/caomei-auth/commit/1b07d15))
* **i18n:** 交付 fr-FR core 六个模块翻译 ([d5c43dc](https://github.com/CaoMeiYouRen/caomei-auth/commit/d5c43dc))
* **i18n:** 交付 id-ID business 六个模块翻译 ([fb61a33](https://github.com/CaoMeiYouRen/caomei-auth/commit/fb61a33))
* **i18n:** 交付 id-ID core 六个模块翻译 ([e05ad34](https://github.com/CaoMeiYouRen/caomei-auth/commit/e05ad34))
* **i18n:** 交付 it-IT business 六个模块翻译 ([34db7c9](https://github.com/CaoMeiYouRen/caomei-auth/commit/34db7c9))
* **i18n:** 交付 it-IT core 六个模块翻译 ([22fbaf5](https://github.com/CaoMeiYouRen/caomei-auth/commit/22fbaf5))
* **i18n:** 交付 nl-NL business 六个模块翻译 ([fee2609](https://github.com/CaoMeiYouRen/caomei-auth/commit/fee2609))
* **i18n:** 交付 nl-NL core 六个模块翻译 ([f805120](https://github.com/CaoMeiYouRen/caomei-auth/commit/f805120))
* **i18n:** 交付 pl-PL business 六个模块翻译 ([407bdbe](https://github.com/CaoMeiYouRen/caomei-auth/commit/407bdbe))
* **i18n:** 交付 pl-PL core 六个模块翻译 ([8360b2c](https://github.com/CaoMeiYouRen/caomei-auth/commit/8360b2c))
* **i18n:** 交付 pt-BR business 六个模块翻译 ([4e85f6a](https://github.com/CaoMeiYouRen/caomei-auth/commit/4e85f6a))
* **i18n:** 交付 pt-BR core 六个模块翻译 ([23ae6a7](https://github.com/CaoMeiYouRen/caomei-auth/commit/23ae6a7))
* **i18n:** 交付 ru-RU business 六个模块翻译 ([8880f27](https://github.com/CaoMeiYouRen/caomei-auth/commit/8880f27))
* **i18n:** 交付 ru-RU core 六个模块翻译 ([0d03934](https://github.com/CaoMeiYouRen/caomei-auth/commit/0d03934))
* **i18n:** 交付 th-TH business 六个模块翻译 ([a2ba3e1](https://github.com/CaoMeiYouRen/caomei-auth/commit/a2ba3e1))
* **i18n:** 交付 th-TH core 六个模块翻译 ([482a9d2](https://github.com/CaoMeiYouRen/caomei-auth/commit/482a9d2))
* **i18n:** 交付 tr-TR business 六个模块翻译 ([0e53068](https://github.com/CaoMeiYouRen/caomei-auth/commit/0e53068))
* **i18n:** 交付 tr-TR core 六个模块翻译 ([eb6753a](https://github.com/CaoMeiYouRen/caomei-auth/commit/eb6753a))
* **i18n:** 交付 vi-VN business 六个模块翻译 ([7af4b03](https://github.com/CaoMeiYouRen/caomei-auth/commit/7af4b03))
* **i18n:** 交付 vi-VN core 六个模块翻译 ([bda46d3](https://github.com/CaoMeiYouRen/caomei-auth/commit/bda46d3))
* **i18n:** 启用 de-DE 并交付 admin 六个模块翻译 ([1db0192](https://github.com/CaoMeiYouRen/caomei-auth/commit/1db0192))
* **i18n:** 启用 fr-FR 并交付 admin 六个模块翻译 ([b48143e](https://github.com/CaoMeiYouRen/caomei-auth/commit/b48143e))
* **i18n:** 启用 id-ID 并交付 admin 六个模块翻译 ([8f932ea](https://github.com/CaoMeiYouRen/caomei-auth/commit/8f932ea))
* **i18n:** 启用 it-IT 并交付 admin 六个模块翻译 ([f560a4e](https://github.com/CaoMeiYouRen/caomei-auth/commit/f560a4e))
* **i18n:** 启用 nl-NL 并交付 admin 六个模块翻译 ([e7182a1](https://github.com/CaoMeiYouRen/caomei-auth/commit/e7182a1))
* **i18n:** 启用 pl-PL 并交付 admin 六个模块翻译 ([891b8d0](https://github.com/CaoMeiYouRen/caomei-auth/commit/891b8d0))
* **i18n:** 启用 pt-BR 并交付 admin 六个模块翻译 ([4d9e7e3](https://github.com/CaoMeiYouRen/caomei-auth/commit/4d9e7e3))
* **i18n:** 启用 ru-RU 并交付 admin 六个模块翻译 ([151038a](https://github.com/CaoMeiYouRen/caomei-auth/commit/151038a))
* **i18n:** 启用 th-TH 并交付 admin 六个模块翻译 ([5933dee](https://github.com/CaoMeiYouRen/caomei-auth/commit/5933dee))
* **i18n:** 启用 tr-TR 并交付 admin 六个模块翻译 ([3292e2c](https://github.com/CaoMeiYouRen/caomei-auth/commit/3292e2c))
* **i18n:** 启用 vi-VN 并交付 admin 六个模块翻译 ([3c68509](https://github.com/CaoMeiYouRen/caomei-auth/commit/3c68509))
* **i18n:** 登记 17 码语言面基座与 7 语占位骨架 ([45fb76e](https://github.com/CaoMeiYouRen/caomei-auth/commit/45fb76e))
* **validation:** 昵称允许拉丁重音字母并统一四语提示 ([f0c9b80](https://github.com/CaoMeiYouRen/caomei-auth/commit/f0c9b80))


### 🐛 Bug 修复

* **docs:** 同步 en-US 前缀的映射、门禁与测试 ([96ce1c9](https://github.com/CaoMeiYouRen/caomei-auth/commit/96ce1c9))
* **i18n:** 统一 2FA 备份码与独立恢复码术语 ([cc55417](https://github.com/CaoMeiYouRen/caomei-auth/commit/cc55417))
* **quality:** 文件规模门禁忽略本地与生成目录 ([677da9a](https://github.com/CaoMeiYouRen/caomei-auth/commit/677da9a))
* **ui:** 修复长语言登录方式 Tab 桌面横向溢出 ([2cfe3d8](https://github.com/CaoMeiYouRen/caomei-auth/commit/2cfe3d8))
* **ui:** 登录方式 Tab 仅换行不改变短语言宽度 ([34bd9fc](https://github.com/CaoMeiYouRen/caomei-auth/commit/34bd9fc))
* **ui:** 长语言登录 Tab 换行仅作用于 es/fr/de ([d18aa2d](https://github.com/CaoMeiYouRen/caomei-auth/commit/d18aa2d))

# [1.21.0](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.20.0...v1.21.0) (2026-12-12)


### ✨ 新功能

* **admin:** 注册控制页新增规则改为对话框并补充列表筛选 ([1d3197a](https://github.com/CaoMeiYouRen/caomei-auth/commit/1d3197a))
* **chart:** 注入 vue-echarts 内核并补齐 Chart 契约 ([86a4219](https://github.com/CaoMeiYouRen/caomei-auth/commit/86a4219))
* **docs:** 文档站语言切换按页映射 ([7d3f28f](https://github.com/CaoMeiYouRen/caomei-auth/commit/7d3f28f))
* **i18n:** 交付 es-ES business 六个模块翻译 ([cadccb0](https://github.com/CaoMeiYouRen/caomei-auth/commit/cadccb0))
* **i18n:** 交付 es-ES core 六个模块翻译 ([3b1a3f0](https://github.com/CaoMeiYouRen/caomei-auth/commit/3b1a3f0))
* **i18n:** 启用 es-ES 并交付 admin 六个模块翻译 ([3aadee7](https://github.com/CaoMeiYouRen/caomei-auth/commit/3aadee7))
* **i18n:** 建立 10 语翻译批次与 ui-ready 启用口径 ([19f3c8a](https://github.com/CaoMeiYouRen/caomei-auth/commit/19f3c8a))
* **i18n:** 补充 SSO 密钥清除与已配置提示文案 ([fd900bd](https://github.com/CaoMeiYouRen/caomei-auth/commit/fd900bd))
* **profile:** 个人资料头部导航组与隐私开关拆分 ([059f9a8](https://github.com/CaoMeiYouRen/caomei-auth/commit/059f9a8))
* **ui:** 升级 caomei-ui 至 1.7.0 并修复嵌套弹窗层级 ([c9aac3d](https://github.com/CaoMeiYouRen/caomei-auth/commit/c9aac3d))
* **ui:** 回收按钮行高 workaround 并记录 1.6.0 升级验证 ([37a8a83](https://github.com/CaoMeiYouRen/caomei-auth/commit/37a8a83))


### 🐛 Bug 修复

* **admin:** SSO 编辑留空保留密钥并支持显式清除 ([455e923](https://github.com/CaoMeiYouRen/caomei-auth/commit/455e923))
* **ci:** demo 部署改用 Docker Hub 镜像 ([06d5623](https://github.com/CaoMeiYouRen/caomei-auth/commit/06d5623))
* **i18n:** 社交登录与绑定回调改用 localePath ([6dc27f6](https://github.com/CaoMeiYouRen/caomei-auth/commit/6dc27f6))
* **i18n:** 补齐翻译批次覆盖与就绪度校验口径 ([108b2e5](https://github.com/CaoMeiYouRen/caomei-auth/commit/108b2e5))
* **quality:** 文档死链门禁覆盖中文域并收紧解析口径 ([59dce6d](https://github.com/CaoMeiYouRen/caomei-auth/commit/59dce6d))
* **quality:** 语言前缀门禁覆盖回调模板字面量 ([54b0a9e](https://github.com/CaoMeiYouRen/caomei-auth/commit/54b0a9e))
* **security:** 修复 SSO 凭据打码值回写覆盖 ([e4be9e7](https://github.com/CaoMeiYouRen/caomei-auth/commit/e4be9e7))
* **two-factor:** 挑战重定向保留请求语言 ([c221cf4](https://github.com/CaoMeiYouRen/caomei-auth/commit/c221cf4))
* **ui:** 修正 S07 字体覆盖特异性并同步引号断言 ([31a081d](https://github.com/CaoMeiYouRen/caomei-auth/commit/31a081d))
* **ui:** 页脚底部链接允许换行 ([a97f2c6](https://github.com/CaoMeiYouRen/caomei-auth/commit/a97f2c6))


### 📦 代码重构

* **i18n:** Request 级 locale 解析上移到共享工具 ([9d7693b](https://github.com/CaoMeiYouRen/caomei-auth/commit/9d7693b))
* **quality:** 拆分文档路由与页面映射门禁 ([859645c](https://github.com/CaoMeiYouRen/caomei-auth/commit/859645c))

# [1.20.0](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.19.0...v1.20.0) (2026-12-05)


### ✨ 新功能

* **admin:** OAuth 回调 fragment 存量可盘点、可警示、可迁移 ([83966fa](https://github.com/CaoMeiYouRen/caomei-auth/commit/83966fa))
* **admin:** 会话弹窗提示截断并链接日志页 ([02a65f9](https://github.com/CaoMeiYouRen/caomei-auth/commit/02a65f9))
* **admin:** 会话弹窗禁用当前登录会话的撤销按钮 ([4ad962d](https://github.com/CaoMeiYouRen/caomei-auth/commit/4ad962d))
* **admin:** 会话截断提示跳转按用户过滤日志 ([44d46bf](https://github.com/CaoMeiYouRen/caomei-auth/commit/44d46bf))
* **admin:** 增加趋势图 ECharts option 适配层 ([896a24b](https://github.com/CaoMeiYouRen/caomei-auth/commit/896a24b))
* **admin:** 导航补可访问名称并把移动端收起改为 CSS-first ([b4ee252](https://github.com/CaoMeiYouRen/caomei-auth/commit/b4ee252))
* **admin:** 应用对话框支持配置 PKCE ([0427a2f](https://github.com/CaoMeiYouRen/caomei-auth/commit/0427a2f))
* **admin:** 管理端会话凭据收敛为按会话 ID 撤销 ([634ede4](https://github.com/CaoMeiYouRen/caomei-auth/commit/634ede4))
* **admin:** 趋势图改用 CaomeiChart 并接入 ECharts 运行时 ([5b6786e](https://github.com/CaoMeiYouRen/caomei-auth/commit/5b6786e))
* **auth:** 平板断点扩到 1024 并补齐认证页右侧廊道 ([91a2bee](https://github.com/CaoMeiYouRen/caomei-auth/commit/91a2bee))
* **i18n:** 为 5 个未启用语言补齐占位骨架 ([614366c](https://github.com/CaoMeiYouRen/caomei-auth/commit/614366c))
* **i18n:** 为译文台账补字段存在性与格式断言 ([738dea0](https://github.com/CaoMeiYouRen/caomei-auth/commit/738dea0))
* **oauth:** 暴露 requirePKCE 并让新建客户端默认开启 ([80976d6](https://github.com/CaoMeiYouRen/caomei-auth/commit/80976d6))
* **quality:** 新增破坏性提交 commit-msg 机检 ([fe6b9fb](https://github.com/CaoMeiYouRen/caomei-auth/commit/fe6b9fb))
* **quality:** 新增站内字面路径扫描脚本与基线 ([eff01d5](https://github.com/CaoMeiYouRen/caomei-auth/commit/eff01d5))
* **quality:** 站内字面路径接入门禁 ([316df23](https://github.com/CaoMeiYouRen/caomei-auth/commit/316df23))
* **quality:** 覆盖率模块下限与全局非回归接入门禁 ([2bffc33](https://github.com/CaoMeiYouRen/caomei-auth/commit/2bffc33))
* **security:** 2FA 绑定二维码改用 CaomeiQRCode ([1062bc5](https://github.com/CaoMeiYouRen/caomei-auth/commit/1062bc5))
* **security:** 自定义包装端点补服务端验证码校验 ([67976cd](https://github.com/CaoMeiYouRen/caomei-auth/commit/67976cd))
* **sso:** SSO 登录页接入暗色主题 ([7a598bf](https://github.com/CaoMeiYouRen/caomei-auth/commit/7a598bf)), closes [#f8fafc](https://github.com/CaoMeiYouRen/caomei-auth/issues/f8fafc) [#e2e8f0](https://github.com/CaoMeiYouRen/caomei-auth/issues/e2e8f0)


### 🐛 Bug 修复

* **admin:** 修复趋势图轴标题裁切并恢复无障碍语义 ([a1cb09d](https://github.com/CaoMeiYouRen/caomei-auth/commit/a1cb09d))
* **admin:** 修正会话截断文案数量口径与用户字段面 ([184d60d](https://github.com/CaoMeiYouRen/caomei-auth/commit/184d60d))
* **admin:** 卡片描述字号提升到 14px ([73abb80](https://github.com/CaoMeiYouRen/caomei-auth/commit/73abb80))
* **admin:** 受控排序列改用中性 accessor 避免二次排序 ([a6d9867](https://github.com/CaoMeiYouRen/caomei-auth/commit/a6d9867))
* **admin:** 复刻默认单元格渲染并重采 2FA 错误态基线 ([92d094a](https://github.com/CaoMeiYouRen/caomei-auth/commit/92d094a))
* **admin:** 应用表单选择类控件铺满弹窗宽度 ([4101491](https://github.com/CaoMeiYouRen/caomei-auth/commit/4101491))
* **admin:** 撤销自身会话改为返回 409 冲突 ([f509858](https://github.com/CaoMeiYouRen/caomei-auth/commit/f509858))
* **admin:** 撤销自身全部会话返回 409 并禁用入口 ([1376151](https://github.com/CaoMeiYouRen/caomei-auth/commit/1376151))
* **admin:** 注册规则空匹配值给出可见校验 ([721f59c](https://github.com/CaoMeiYouRen/caomei-auth/commit/721f59c))
* **admin:** 用户详情区块标题与字段间距对齐 ([e0bbf23](https://github.com/CaoMeiYouRen/caomei-auth/commit/e0bbf23))
* **admin:** 用户详情标题间距改用网格上边距压缩文件行数 ([9f22872](https://github.com/CaoMeiYouRen/caomei-auth/commit/9f22872))
* **admin:** 重定向地址表单校验与服务端同源 ([6d33f07](https://github.com/CaoMeiYouRen/caomei-auth/commit/6d33f07))
* **auth:** 恢复拆分配置的类型约束与安全值契约 ([4e55663](https://github.com/CaoMeiYouRen/caomei-auth/commit/4e55663))
* **auth:** 社交登录 scope 迁移到单数写法 ([2b2331f](https://github.com/CaoMeiYouRen/caomei-auth/commit/2b2331f))
* **auth:** 验证码插件改按服务端配置可用性挂载 ([dbffc7d](https://github.com/CaoMeiYouRen/caomei-auth/commit/dbffc7d))
* **base:** 手机号国码与号码合并为 InputGroup ([671420d](https://github.com/CaoMeiYouRen/caomei-auth/commit/671420d))
* **ci:** 回退 Playwright 到 1.65.0 恢复视觉门禁 ([d6bf0d2](https://github.com/CaoMeiYouRen/caomei-auth/commit/d6bf0d2))
* **ci:** 忽略 TODO 工作流守卫测试避免再次误开单 ([4d5a8a6](https://github.com/CaoMeiYouRen/caomei-auth/commit/4d5a8a6)), closes [#751](https://github.com/CaoMeiYouRen/caomei-auth/issues/751) [#751](https://github.com/CaoMeiYouRen/caomei-auth/issues/751)
* **coverage:** 基线留出随机夹具的 ±1 余量 ([a29c44c](https://github.com/CaoMeiYouRen/caomei-auth/commit/a29c44c))
* **deps:** minimatch 覆写下限提升到 11.0.10 ([bf554af](https://github.com/CaoMeiYouRen/caomei-auth/commit/bf554af))
* **deps:** 升级 cross-spawn 到 7.1.2 修复命令注入告警 ([8db28a2](https://github.com/CaoMeiYouRen/caomei-auth/commit/8db28a2))
* **deps:** 升级 ws 到 8.23.1 修复内存耗尽告警 ([543f1a2](https://github.com/CaoMeiYouRen/caomei-auth/commit/543f1a2))
* **deps:** 覆写 [@intlify](https://github.com/intlify) 11.4.18 到 11.4.24 ([d8d4054](https://github.com/CaoMeiYouRen/caomei-auth/commit/d8d4054))
* **docs:** 站点锚点对齐 GitHub slug 并补校验门禁 ([61e8ce5](https://github.com/CaoMeiYouRen/caomei-auth/commit/61e8ce5))
* **form:** 补齐必填语义、输入属性与聚焦反馈 ([b5710f3](https://github.com/CaoMeiYouRen/caomei-auth/commit/b5710f3))
* **i18n:** 占位断言补类型断言，修复 typecheck ([388932a](https://github.com/CaoMeiYouRen/caomei-auth/commit/388932a))
* **i18n:** 将延迟跳转封装器纳入站内路径门禁 ([91b1f1d](https://github.com/CaoMeiYouRen/caomei-auth/commit/91b1f1d))
* **i18n:** 按复审 RG-B2 修正规范口径并收紧解析器契约 ([39e048a](https://github.com/CaoMeiYouRen/caomei-auth/commit/39e048a))
* **i18n:** 根路径语言协商识别港澳繁体 ([3278971](https://github.com/CaoMeiYouRen/caomei-auth/commit/3278971))
* **i18n:** 补 cannotRevokeOwnSessions 的 zh 回退文案 ([beffbc0](https://github.com/CaoMeiYouRen/caomei-auth/commit/beffbc0))
* **i18n:** 补齐 register 页登录切换链接的 localePath ([263837e](https://github.com/CaoMeiYouRen/caomei-auth/commit/263837e))
* **oauth:** fragment 计数兼容历史字符串并停止剥离尾逗号 ([e31d042](https://github.com/CaoMeiYouRen/caomei-auth/commit/e31d042))
* **oauth:** 修正重定向地址逗号拆分并补回环开发开关与微博验证语义 ([161d791](https://github.com/CaoMeiYouRen/caomei-auth/commit/161d791))
* **oauth:** 拒绝含 fragment 的重定向地址 ([f8e2d42](https://github.com/CaoMeiYouRen/caomei-auth/commit/f8e2d42))
* **oauth:** 统一重定向地址解析并修正回环策略文件规模 ([555fed6](https://github.com/CaoMeiYouRen/caomei-auth/commit/555fed6))
* **observability:** 来源 IP 落库前统一归一化 ([5ce97e2](https://github.com/CaoMeiYouRen/caomei-auth/commit/5ce97e2))
* **phase28:** 收口 R1 复审问题 ([c82d79d](https://github.com/CaoMeiYouRen/caomei-auth/commit/c82d79d))
* **profile:** 个人资料头部改回按钮组并修正区块间距与文字裁切 ([cbbad80](https://github.com/CaoMeiYouRen/caomei-auth/commit/cbbad80))
* **quality:** Mergify 守卫只认 PR workflow 的 job 显示名 ([c95c33f](https://github.com/CaoMeiYouRen/caomei-auth/commit/c95c33f))
* **quality:** 把 playwright-core 锁定到与 @playwright/test 同版本 ([0acefe2](https://github.com/CaoMeiYouRen/caomei-auth/commit/0acefe2))
* **quality:** 按独立复审意见收紧门禁口径 ([8b56f8a](https://github.com/CaoMeiYouRen/caomei-auth/commit/8b56f8a))
* **quality:** 补齐 localePath 门禁漏报并迁移 15 处残留 ([e27c2e0](https://github.com/CaoMeiYouRen/caomei-auth/commit/e27c2e0))
* **register:** 隐藏 Tab 不再渲染共享字段错误 ([fb77b8b](https://github.com/CaoMeiYouRen/caomei-auth/commit/fb77b8b))
* **security:** 修复 2FA 二维码卡片溢出并补 DPR=2 验证 ([f16d058](https://github.com/CaoMeiYouRen/caomei-auth/commit/f16d058))
* **security:** 修复审计阻断项与限流覆盖 ([7aa008f](https://github.com/CaoMeiYouRen/caomei-auth/commit/7aa008f))
* **security:** 加固 2FA 密码校验与投递隔离 ([872d71f](https://github.com/CaoMeiYouRen/caomei-auth/commit/872d71f))
* **security:** 加固文件上传与全站响应头 ([b3a4343](https://github.com/CaoMeiYouRen/caomei-auth/commit/b3a4343))
* **security:** 恢复码与更换邮箱按钮收敛到动作区宽度 ([15d42f7](https://github.com/CaoMeiYouRen/caomei-auth/commit/15d42f7))
* **security:** 收紧 OAuth/SSO 外链协议与错误回显 ([c138b17](https://github.com/CaoMeiYouRen/caomei-auth/commit/c138b17))
* **security:** 收紧来源 IP 信任与准入限流 ([8addaad](https://github.com/CaoMeiYouRen/caomei-auth/commit/8addaad))
* **security:** 数据库 TLS 仅在提供 CA 时校验证书 ([0d0a6ba](https://github.com/CaoMeiYouRen/caomei-auth/commit/0d0a6ba))
* **security:** 校验数据库证书并守卫生产配置 ([dccd672](https://github.com/CaoMeiYouRen/caomei-auth/commit/dccd672))
* **security:** 配置守卫改为默认告警避免启动失败 ([2e4fc44](https://github.com/CaoMeiYouRen/caomei-auth/commit/2e4fc44))
* **sso:** 创建 / 更新 SSO 提供商响应不再回显明文凭据 ([3160d6c](https://github.com/CaoMeiYouRen/caomei-auth/commit/3160d6c))
* **theme:** 修复显式主题混搭并声明 color-scheme ([2a54076](https://github.com/CaoMeiYouRen/caomei-auth/commit/2a54076))
* **theme:** 修正对比度 token 与文字承载面 ([b1e70a6](https://github.com/CaoMeiYouRen/caomei-auth/commit/b1e70a6)), closes [#d12f3a](https://github.com/CaoMeiYouRen/caomei-auth/issues/d12f3a) [#ffccd3](https://github.com/CaoMeiYouRen/caomei-auth/issues/ffccd3) [#6b7280](https://github.com/CaoMeiYouRen/caomei-auth/issues/6b7280)
* **theme:** 收敛正文节奏与协议提示字号 ([7c9a9d5](https://github.com/CaoMeiYouRen/caomei-auth/commit/7c9a9d5))
* **theme:** 收敛社交图标与暗色主题细节 ([5084402](https://github.com/CaoMeiYouRen/caomei-auth/commit/5084402))
* **ui:** 修复 Review Gate 暗色对比度与表单收尾 ([c3e0adb](https://github.com/CaoMeiYouRen/caomei-auth/commit/c3e0adb))
* **ui:** 收口复审 warning ([fb4f705](https://github.com/CaoMeiYouRen/caomei-auth/commit/fb4f705))
* **ui:** 收口阶段29 长文案、字号与可达性 ([1c957c2](https://github.com/CaoMeiYouRen/caomei-auth/commit/1c957c2))
* **web:** API 错误优先取服务端内层本地化文案 ([61540d0](https://github.com/CaoMeiYouRen/caomei-auth/commit/61540d0))


### 📦 代码重构

* **admin:** SSO 页排序复用共享换算并补单元格单测 ([73390ab](https://github.com/CaoMeiYouRen/caomei-auth/commit/73390ab))
* **admin:** 会话列表改用共享序列化并返回截断字段 ([8254470](https://github.com/CaoMeiYouRen/caomei-auth/commit/8254470))
* **admin:** 抽出数据表选择合并逻辑并补交互深度测试 ([694c58d](https://github.com/CaoMeiYouRen/caomei-auth/commit/694c58d))
* **auth:** 拆分认证内核为底座、钩子与插件模块 ([837d47e](https://github.com/CaoMeiYouRen/caomei-auth/commit/837d47e))
* **auth:** 统一前后端管理员角色判定 ([fb0d317](https://github.com/CaoMeiYouRen/caomei-auth/commit/fb0d317))
* **i18n:** composable 批次站内跳转改经 localePath ([b751d38](https://github.com/CaoMeiYouRen/caomei-auth/commit/b751d38))
* **i18n:** 后台导航与日志面板跳转改经 localePath ([4b877ff](https://github.com/CaoMeiYouRen/caomei-auth/commit/4b877ff))
* **i18n:** 页面批次站内跳转改经 localePath ([1f622c6](https://github.com/CaoMeiYouRen/caomei-auth/commit/1f622c6))
* **sso:** 抽出统一 SSO 提供商脱敏视图 ([c14923d](https://github.com/CaoMeiYouRen/caomei-auth/commit/c14923d))
* **styles:** 删除 security 页未命中的 .security-actions 死规则 ([806d510](https://github.com/CaoMeiYouRen/caomei-auth/commit/806d510))
* **styles:** 收敛社交按钮覆盖并删除认证页等值死规则 ([d9dbf3b](https://github.com/CaoMeiYouRen/caomei-auth/commit/d9dbf3b))
* **ui:** 回收 caomei-ui 1.5.0 Button 根节点规避 ([0945c30](https://github.com/CaoMeiYouRen/caomei-auth/commit/0945c30))

# [1.19.0](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.18.0...v1.19.0) (2026-11-28)


### ⚡ 性能优化

* **admin:** 登录事件每日趋势改为数据库侧 UTC 聚合 ([62aa4ef](https://github.com/CaoMeiYouRen/caomei-auth/commit/62aa4ef))
* **admin:** 登录事件热力图改为数据库侧类型 × 桶聚合 ([dd7ab6c](https://github.com/CaoMeiYouRen/caomei-auth/commit/dd7ab6c))


### ✨ 新功能

* **admin:** 支持用户可信设备与会话治理 ([8e1e0dd](https://github.com/CaoMeiYouRen/caomei-auth/commit/8e1e0dd))
* **admin:** 新增登录事件查询 API ([53d32b2](https://github.com/CaoMeiYouRen/caomei-auth/commit/53d32b2))
* **admin:** 新增登录事件热力图组件 ([7582887](https://github.com/CaoMeiYouRen/caomei-auth/commit/7582887))
* **admin:** 新增登录事件热力图聚合接口 ([4bcc0f5](https://github.com/CaoMeiYouRen/caomei-auth/commit/4bcc0f5))
* **admin:** 新增登录事件视图与用户直达 ([6dbb318](https://github.com/CaoMeiYouRen/caomei-auth/commit/6dbb318))
* **admin:** 新增登录事件统计 API ([2cf1606](https://github.com/CaoMeiYouRen/caomei-auth/commit/2cf1606))
* **admin:** 移动端侧栏默认收起 ([e0c63cf](https://github.com/CaoMeiYouRen/caomei-auth/commit/e0c63cf))
* **auth:** 为无密码登录通道接入 2FA 挑战 ([f746fda](https://github.com/CaoMeiYouRen/caomei-auth/commit/f746fda))
* **auth:** 接入登录事件写入与 Demo 数据 ([8150c84](https://github.com/CaoMeiYouRen/caomei-auth/commit/8150c84))
* **auth:** 改密码与登出校验失败响应 ([5937a4e](https://github.com/CaoMeiYouRen/caomei-auth/commit/5937a4e))
* **auth:** 新增登录事件保留期与惰性清理 ([f03edb4](https://github.com/CaoMeiYouRen/caomei-auth/commit/f03edb4))
* **auth:** 新增登录事件实体与仓储基座 ([a2a1d84](https://github.com/CaoMeiYouRen/caomei-auth/commit/a2a1d84))
* **auth:** 采集 2FA 可信设备 ([da88703](https://github.com/CaoMeiYouRen/caomei-auth/commit/da88703))
* **auth:** 锁定登录事件契约矩阵 ([a8117e8](https://github.com/CaoMeiYouRen/caomei-auth/commit/a8117e8))
* **db:** 登录事件 IP 列改 varchar(45) 并补复合索引 ([7264e25](https://github.com/CaoMeiYouRen/caomei-auth/commit/7264e25))
* **i18n:** 未启用语言目录纳入同构门禁 ([35c03b2](https://github.com/CaoMeiYouRen/caomei-auth/commit/35c03b2))
* **i18n:** 登录页与页脚站内链接保持当前语言 ([e6dda59](https://github.com/CaoMeiYouRen/caomei-auth/commit/e6dda59))
* **i18n:** 译文台账接入门禁 ([b18323e](https://github.com/CaoMeiYouRen/caomei-auth/commit/b18323e))
* **i18n:** 语言包产物按启用语言过滤 ([b418af7](https://github.com/CaoMeiYouRen/caomei-auth/commit/b418af7))
* **maintenance:** 登录事件清理脚本支持三方言 ([398d45e](https://github.com/CaoMeiYouRen/caomei-auth/commit/398d45e))
* **oauth:** 授权入口按语言 cookie 补前缀 ([288bb3c](https://github.com/CaoMeiYouRen/caomei-auth/commit/288bb3c))
* **security:** 新增加可信设备列表与吊销 ([ab71c81](https://github.com/CaoMeiYouRen/caomei-auth/commit/ab71c81))
* **security:** 移动端会话表改为卡片式 ([47e12c6](https://github.com/CaoMeiYouRen/caomei-auth/commit/47e12c6))


### 🐛 Bug 修复

* **admin:** 收敛日志页 1440 横向溢出 ([5b6d690](https://github.com/CaoMeiYouRen/caomei-auth/commit/5b6d690))
* **admin:** 移动端表单控件字号提升到 16px ([c795f39](https://github.com/CaoMeiYouRen/caomei-auth/commit/c795f39))
* **auth:** SSO 移动端顶部让出语言切换器安全区 ([ea014c6](https://github.com/CaoMeiYouRen/caomei-auth/commit/ea014c6))
* **auth:** 登录方式 Tab 窄屏改三列自适应 ([7494ed1](https://github.com/CaoMeiYouRen/caomei-auth/commit/7494ed1))
* **auth:** 补齐批量撤销会话审计动作 ([1d34506](https://github.com/CaoMeiYouRen/caomei-auth/commit/1d34506))
* **auth:** 认证页改右侧安全廊道避开悬浮按钮 ([ea4a738](https://github.com/CaoMeiYouRen/caomei-auth/commit/ea4a738))
* **auth:** 验证码未启用时不再拦截注册与换邮箱 ([2debcf2](https://github.com/CaoMeiYouRen/caomei-auth/commit/2debcf2))
* **auth:** 验证码行窄屏收缩输入而非溢出 ([9d2acd7](https://github.com/CaoMeiYouRen/caomei-auth/commit/9d2acd7))
* **profile:** 个人中心操作行窄屏换行 ([4af44da](https://github.com/CaoMeiYouRen/caomei-auth/commit/4af44da))
* **visual:** 1440 热力图基线改为可视框 + 断言口径 ([9928c29](https://github.com/CaoMeiYouRen/caomei-auth/commit/9928c29))
* **visual:** 1440 热力图改用视口截图并保留类型轴 ([7fdfaa2](https://github.com/CaoMeiYouRen/caomei-auth/commit/7fdfaa2))
* **visual:** 可信设备基线改为对话框局部截图并绑定过期行 ([b893123](https://github.com/CaoMeiYouRen/caomei-auth/commit/b893123))


### 📦 代码重构

* **admin:** 用户列表收紧具体行类型 ([0d12400](https://github.com/CaoMeiYouRen/caomei-auth/commit/0d12400))

# [1.18.0](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.17.0...v1.18.0) (2026-11-21)


### ⚡ 性能优化

* **db:** 会话热点查询基准与索引补齐 ([735eb30](https://github.com/CaoMeiYouRen/caomei-auth/commit/735eb30))
* 增加会话性能回归阈值与缓存策略说明 ([bbbacab](https://github.com/CaoMeiYouRen/caomei-auth/commit/bbbacab))


### ✨ 新功能

* **admin:** 日志支持 IP 精确筛选与统计联动 ([7afe3bf](https://github.com/CaoMeiYouRen/caomei-auth/commit/7afe3bf))
* **admin:** 注册控制管理端与审计日志 ([0b1920d](https://github.com/CaoMeiYouRen/caomei-auth/commit/0b1920d))
* **auth:** 修复账号恢复假通道与 2FA OTP 回落 ([80c7c45](https://github.com/CaoMeiYouRen/caomei-auth/commit/80c7c45))
* **auth:** 增加账号恢复审计与 5 语文案基座 ([887a930](https://github.com/CaoMeiYouRen/caomei-auth/commit/887a930))
* **auth:** 实现冷静期到期生效事务 ([0fb0ef2](https://github.com/CaoMeiYouRen/caomei-auth/commit/0fb0ef2))
* **auth:** 实现自助恢复证明校验与消费 ([15c821d](https://github.com/CaoMeiYouRen/caomei-auth/commit/15c821d))
* **auth:** 扩展改绑请求模型与来源门禁 ([5ed0573](https://github.com/CaoMeiYouRen/caomei-auth/commit/5ed0573))
* **auth:** 新增受控自助设置密码端点 ([42cf4d3](https://github.com/CaoMeiYouRen/caomei-auth/commit/42cf4d3))
* **auth:** 新增恢复码实体与签发端点 ([6e43905](https://github.com/CaoMeiYouRen/caomei-auth/commit/6e43905))
* **auth:** 新增换邮箱撤销、状态查询与生命周期通知 ([f8e579d](https://github.com/CaoMeiYouRen/caomei-auth/commit/f8e579d))
* **auth:** 新增新邮箱归属验证与冷静期配置 ([b6106aa](https://github.com/CaoMeiYouRen/caomei-auth/commit/b6106aa))
* **auth:** 新增自助改邮箱与受控证明 OTP 端点 ([19383fc](https://github.com/CaoMeiYouRen/caomei-auth/commit/19383fc))
* **auth:** 注册控制规则与注册入口校验 ([65f6d75](https://github.com/CaoMeiYouRen/caomei-auth/commit/65f6d75))
* **auth:** 管理员协助改绑与强制重置密码 ([71c2817](https://github.com/CaoMeiYouRen/caomei-auth/commit/71c2817))
* **auth:** 补齐恢复码列表、删除与轮换校验 ([9669e89](https://github.com/CaoMeiYouRen/caomei-auth/commit/9669e89))
* **demo:** Demo 会话数据支持种子与真实分布 ([026a858](https://github.com/CaoMeiYouRen/caomei-auth/commit/026a858))
* **email:** 验证码邮件按收件人时区显示有效期 ([f7bfb33](https://github.com/CaoMeiYouRen/caomei-auth/commit/f7bfb33))
* **i18n:** Admin OAuth 域文案双语化（M12） ([d6c7422](https://github.com/CaoMeiYouRen/caomei-auth/commit/d6c7422))
* **i18n:** Admin SSO 域文案双语化（M13） ([f7b06b6](https://github.com/CaoMeiYouRen/caomei-auth/commit/f7b06b6))
* **i18n:** Admin 日志域文案双语化（M14） ([6f6c0c8](https://github.com/CaoMeiYouRen/caomei-auth/commit/6f6c0c8))
* **i18n:** Admin 用户域文案双语化（M11） ([de67194](https://github.com/CaoMeiYouRen/caomei-auth/commit/de67194))
* **i18n:** API 错误面与内容协商双语化（M16） ([03c389e](https://github.com/CaoMeiYouRen/caomei-auth/commit/03c389e))
* **i18n:** OAuth 同意页与授权列表双语化（M8） ([c65cfdc](https://github.com/CaoMeiYouRen/caomei-auth/commit/c65cfdc))
* **i18n:** SSO 登录页与流程文案双语化（M5） ([ffa42df](https://github.com/CaoMeiYouRen/caomei-auth/commit/ffa42df))
* **i18n:** 个人中心文案双语化（M6） ([e7cea72](https://github.com/CaoMeiYouRen/caomei-auth/commit/e7cea72))
* **i18n:** 启用 zh-TW 并补齐 Admin 语言包 ([4bb8713](https://github.com/CaoMeiYouRen/caomei-auth/commit/4bb8713))
* **i18n:** 安全设置文案双语化（M7） ([4e1f4fa](https://github.com/CaoMeiYouRen/caomei-auth/commit/4e1f4fa))
* **i18n:** 扩展硬编码扫描并接入双语门禁（M3） ([e2c00fd](https://github.com/CaoMeiYouRen/caomei-auth/commit/e2c00fd))
* **i18n:** 桥接 caomei-ui 多语言并收敛切换器 ([8590df3](https://github.com/CaoMeiYouRen/caomei-auth/commit/8590df3))
* **i18n:** 治理清理与核心页英文基线（M17） ([bd98955](https://github.com/CaoMeiYouRen/caomei-auth/commit/bd98955))
* **i18n:** 消息按 17 模块拆分并支持路由懒加载（M2） ([fa2b2b6](https://github.com/CaoMeiYouRen/caomei-auth/commit/fa2b2b6))
* **i18n:** 组件库内建文案接入应用 locale（M1） ([ed5158c](https://github.com/CaoMeiYouRen/caomei-auth/commit/ed5158c))
* **i18n:** 补齐 ja-JP Admin 语言包并启用 ja-JP ([30a9af3](https://github.com/CaoMeiYouRen/caomei-auth/commit/30a9af3))
* **i18n:** 补齐 ja-JP 业务 6 模块语言包 ([83e8b9b](https://github.com/CaoMeiYouRen/caomei-auth/commit/83e8b9b))
* **i18n:** 补齐 ja-JP 核心 6 模块语言包 ([0263902](https://github.com/CaoMeiYouRen/caomei-auth/commit/0263902))
* **i18n:** 补齐 ko-KR Admin 语言包并启用 ko-KR ([06a8ed9](https://github.com/CaoMeiYouRen/caomei-auth/commit/06a8ed9))
* **i18n:** 补齐 ko-KR 业务 6 模块语言包 ([eaae38a](https://github.com/CaoMeiYouRen/caomei-auth/commit/eaae38a))
* **i18n:** 补齐 ko-KR 核心 6 模块语言包 ([e97918f](https://github.com/CaoMeiYouRen/caomei-auth/commit/e97918f))
* **i18n:** 补齐 zh-TW 业务 6 模块语言包 ([3cc7ed0](https://github.com/CaoMeiYouRen/caomei-auth/commit/3cc7ed0))
* **i18n:** 补齐 zh-TW 核心 6 模块语言包 ([ce5e96e](https://github.com/CaoMeiYouRen/caomei-auth/commit/ce5e96e))
* **i18n:** 认证组合式函数与共享组件文案双语化（M4-1） ([ef3e69e](https://github.com/CaoMeiYouRen/caomei-auth/commit/ef3e69e))
* **i18n:** 认证页面文案双语化并清理旧密码工具（M4-2） ([36e7ad1](https://github.com/CaoMeiYouRen/caomei-auth/commit/36e7ad1))
* **i18n:** 语言注册表扩展至 10 码并引入启用开关 ([f0e632e](https://github.com/CaoMeiYouRen/caomei-auth/commit/f0e632e))
* **i18n:** 邮件模板与用户语言偏好双语化（M15） ([a70e47b](https://github.com/CaoMeiYouRen/caomei-auth/commit/a70e47b))
* **i18n:** 错误页双语化并修复暗色主题未初始化（M5） ([5bb37c0](https://github.com/CaoMeiYouRen/caomei-auth/commit/5bb37c0))
* **i18n:** 首页、静态页与共享壳文案双语化（M9） ([008787a](https://github.com/CaoMeiYouRen/caomei-auth/commit/008787a))
* **nav:** 打通个人中心 / 授权应用 / 安全设置互联（M10） ([a3a3032](https://github.com/CaoMeiYouRen/caomei-auth/commit/a3a3032))
* **profile:** 新增用户时区偏好与本地化时间展示 ([64f2c47](https://github.com/CaoMeiYouRen/caomei-auth/commit/64f2c47))
* **quality:** 新增文件规模门禁与基线 ([6a4672b](https://github.com/CaoMeiYouRen/caomei-auth/commit/6a4672b))
* **security:** 安全页新增恢复码面板 ([3d07e77](https://github.com/CaoMeiYouRen/caomei-auth/commit/3d07e77))
* **security:** 安全页新增换邮箱弹窗与冷静期卡 ([f618916](https://github.com/CaoMeiYouRen/caomei-auth/commit/f618916))
* **seo:** sitemap / robots / hreflang 与 en-US 索引放量（M18） ([0b2e819](https://github.com/CaoMeiYouRen/caomei-auth/commit/0b2e819))


### 🐛 Bug 修复

* **admin:** Admin 日期统一按 locale 格式化 ([9e94f3f](https://github.com/CaoMeiYouRen/caomei-auth/commit/9e94f3f))
* **admin:** OAuth 应用接口失败改用 4xx/5xx + 本地化文案 ([83bc847](https://github.com/CaoMeiYouRen/caomei-auth/commit/83bc847))
* **admin:** 校验 better-auth 失败响应并给出本地化反馈 ([f6b6fb9](https://github.com/CaoMeiYouRen/caomei-auth/commit/f6b6fb9))
* **admin:** 注册规则更新日志补变更前快照 ([1013654](https://github.com/CaoMeiYouRen/caomei-auth/commit/1013654))
* **admin:** 统一 API 错误文案读取链路 ([25884f2](https://github.com/CaoMeiYouRen/caomei-auth/commit/25884f2))
* **admin:** 统一参数校验的 Zod error map ([dad42c5](https://github.com/CaoMeiYouRen/caomei-auth/commit/dad42c5))
* **auth:** 修正恢复码与备份码消费边界 ([36faaa1](https://github.com/CaoMeiYouRen/caomei-auth/commit/36faaa1))
* **auth:** 生效事务补撤销判定 ([c26e6dc](https://github.com/CaoMeiYouRen/caomei-auth/commit/c26e6dc))
* **ci:** 消除 CodeQL 高危告警（注释剥离与标签匹配） ([d117ed1](https://github.com/CaoMeiYouRen/caomei-auth/commit/d117ed1))
* **i18n:** 校正 M4-1 文案漂移与校验兜底（M4-1） ([1048867](https://github.com/CaoMeiYouRen/caomei-auth/commit/1048867))
* **i18n:** 补齐恢复码与换邮箱错误文案副本 ([0d7d922](https://github.com/CaoMeiYouRen/caomei-auth/commit/0d7d922))
* **quality:** 抽出注册准入守卫修复文件规模门禁 ([b3100bd](https://github.com/CaoMeiYouRen/caomei-auth/commit/b3100bd))
* **security:** 冷静期倒计时归零后自动刷新状态 ([54d1a18](https://github.com/CaoMeiYouRen/caomei-auth/commit/54d1a18))
* **seo:** 修正 sitemap 首页收录与英文基线稳定性 ([149e662](https://github.com/CaoMeiYouRen/caomei-auth/commit/149e662))
* **seo:** 配置站点地址归一化与收口文档回填 ([e5a0df3](https://github.com/CaoMeiYouRen/caomei-auth/commit/e5a0df3))
* **test:** 修正反向键校验类型与 admin 校验断言 ([b1bad83](https://github.com/CaoMeiYouRen/caomei-auth/commit/b1bad83))
* 时区与邮件文案收口 ([412b67b](https://github.com/CaoMeiYouRen/caomei-auth/commit/412b67b))


### 📦 代码重构

* **auth:** 下线邮件链接重置通道（M5） ([a3b9958](https://github.com/CaoMeiYouRen/caomei-auth/commit/a3b9958))
* **i18n:** 合并 auth.quick 到 auth.quickLogin 命名空间 ([de5ad2a](https://github.com/CaoMeiYouRen/caomei-auth/commit/de5ad2a))

# [1.17.0](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.16.0...v1.17.0) (2026-11-14)


### ✨ 新功能

* **admin:** 建立 P4-0 Admin 迁移基座与暗色 token ([811a4eb](https://github.com/CaoMeiYouRen/caomei-auth/commit/811a4eb))
* **auth:** 忘记密码与修改密码迁移到 caomei-ui（P3-2） ([a9d1081](https://github.com/CaoMeiYouRen/caomei-auth/commit/a9d1081))
* **auth:** 快速登录迁移到 caomei-ui（P3-3） ([76dbce9](https://github.com/CaoMeiYouRen/caomei-auth/commit/76dbce9))
* **i18n:** Zod 校验消息改为错误键（M5-1） ([c7eb7d7](https://github.com/CaoMeiYouRen/caomei-auth/commit/c7eb7d7))
* **i18n:** 新增 i18n 治理脚本与门禁（M5-2） ([c241e98](https://github.com/CaoMeiYouRen/caomei-auth/commit/c241e98))
* **i18n:** 认证类 API 错误消息接入（M5-3） ([417510f](https://github.com/CaoMeiYouRen/caomei-auth/commit/417510f))
* **login:** 登录页迁移到 caomei-ui（P2 试点） ([228116c](https://github.com/CaoMeiYouRen/caomei-auth/commit/228116c))
* **oauth:** 授权同意页迁移到 caomei-ui（M4-3） ([422f8d9](https://github.com/CaoMeiYouRen/caomei-auth/commit/422f8d9))
* **profile:** 个人资料展示组件迁移到 caomei-ui（M4-1） ([f7ab000](https://github.com/CaoMeiYouRen/caomei-auth/commit/f7ab000))
* **profile:** 资料对话框与 Toast/Confirm 迁移到 caomei-ui ([8f97d3f](https://github.com/CaoMeiYouRen/caomei-auth/commit/8f97d3f))
* **register:** 注册页迁移到 caomei-ui（P3-1） ([0169d40](https://github.com/CaoMeiYouRen/caomei-auth/commit/0169d40))
* **security:** 安全设置页迁移到 caomei-ui（M4-2） ([2016e05](https://github.com/CaoMeiYouRen/caomei-auth/commit/2016e05))
* **sso:** SSO 登录页迁移到 caomei-ui（M4-4） ([9c9ee98](https://github.com/CaoMeiYouRen/caomei-auth/commit/9c9ee98))
* **ui:** 统一组件 tooltip 并修正头像上传按钮 ([73f0f55](https://github.com/CaoMeiYouRen/caomei-auth/commit/73f0f55))


### 🐛 Bug 修复

* **auth:** 恢复认证页表单字号与密度 ([faa6b0b](https://github.com/CaoMeiYouRen/caomei-auth/commit/faa6b0b))
* **ci:** 恢复 deploy 作业 checkout 以同步 Docker Hub README ([958a2a7](https://github.com/CaoMeiYouRen/caomei-auth/commit/958a2a7))
* **i18n:** 修复硬编码扫描器触发 CodeQL 告警 ([d874ac6](https://github.com/CaoMeiYouRen/caomei-auth/commit/d874ac6))
* **i18n:** 治理脚本忽略 lint-staged 文件参数 ([76fdc96](https://github.com/CaoMeiYouRen/caomei-auth/commit/76fdc96))
* **migration:** 补齐已迁移路由白名单与 Toast 来源守卫 ([e4428b9](https://github.com/CaoMeiYouRen/caomei-auth/commit/e4428b9))
* **security:** 避免门禁报告在 Step Summary 与日志重复 ([e383b0e](https://github.com/CaoMeiYouRen/caomei-auth/commit/e383b0e))
* **sentry:** 适配 v11 移除 sendDefaultPii 的配置 ([cc3eb74](https://github.com/CaoMeiYouRen/caomei-auth/commit/cc3eb74))


### 📦 代码重构

* **admin:** Admin OAuth 对话框迁移并切齐 /admin/oauth/applications（P4-4） ([685ab73](https://github.com/CaoMeiYouRen/caomei-auth/commit/685ab73))
* **admin:** Admin OAuth 应用页迁移到 caomei-ui（P4-3） ([15ec28d](https://github.com/CaoMeiYouRen/caomei-auth/commit/15ec28d)), closes [#header](https://github.com/CaoMeiYouRen/caomei-auth/issues/header)
* **admin:** Admin SSO 提供商页迁移到 caomei-ui（P4-5） ([b34e4ce](https://github.com/CaoMeiYouRen/caomei-auth/commit/b34e4ce))
* **admin:** Admin 用户对话框迁移到 caomei-ui 并切齐 /admin/users（P4-2） ([67e724c](https://github.com/CaoMeiYouRen/caomei-auth/commit/67e724c))
* **admin:** Admin 用户页迁移到 caomei-ui（P4-1） ([be19ad4](https://github.com/CaoMeiYouRen/caomei-auth/commit/be19ad4))
* **admin:** SSO 创建/详情对话框迁移到 caomei-ui（P4-7） ([2dd0c02](https://github.com/CaoMeiYouRen/caomei-auth/commit/2dd0c02))
* **admin:** SSO 表单迁移到 caomei-ui（P4-6） ([9831c4d](https://github.com/CaoMeiYouRen/caomei-auth/commit/9831c4d))
* **admin:** 回退 SSO 协议类型为 CaomeiSelect 并修正视觉层误判 ([0eda6db](https://github.com/CaoMeiYouRen/caomei-auth/commit/0eda6db))
* **admin:** 日志统计组件迁移并登记日志路由（P4-9） ([dc8967a](https://github.com/CaoMeiYouRen/caomei-auth/commit/dc8967a))
* **admin:** 日志页与表格迁移到 caomei-ui（P4-8） ([77fa378](https://github.com/CaoMeiYouRen/caomei-auth/commit/77fa378))
* **auth:** 找回/修改密码与 OTP Toast 切换到 caomei-ui ([836f8a3](https://github.com/CaoMeiYouRen/caomei-auth/commit/836f8a3))
* **auth:** 登录/注册 Toast 切换到 caomei-ui ([74e683a](https://github.com/CaoMeiYouRen/caomei-auth/commit/74e683a))
* **styles:** 清理 PrimeVue 样式 token 与迁移白名单（P5-2） ([9fc5739](https://github.com/CaoMeiYouRen/caomei-auth/commit/9fc5739))
* **ui:** 收口剩余页面与共享封装（P4-10） ([47b7c8c](https://github.com/CaoMeiYouRen/caomei-auth/commit/47b7c8c))

# [1.16.0](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.15.0...v1.16.0) (2026-11-07)


### ✨ 新功能

* **db:** 新增 better-auth 1.7 PostgreSQL 数据迁移脚本 ([af71ac0](https://github.com/CaoMeiYouRen/caomei-auth/commit/af71ac0))
* **i18n:** 完成 @nuxtjs/i18n 技术验证与 Zod 错误映射 ([6a97733](https://github.com/CaoMeiYouRen/caomei-auth/commit/6a97733))
* **migration:** 接入 caomei-ui 基座并建立导入守卫 ([3ca02ac](https://github.com/CaoMeiYouRen/caomei-auth/commit/3ca02ac))
* **ui:** 语言切换移至右上角并重做样式 ([253d241](https://github.com/CaoMeiYouRen/caomei-auth/commit/253d241))


### 🐛 Bug 修复

* **demo:** 修正演示账号用户名不合法导致填充失败 ([7f982f6](https://github.com/CaoMeiYouRen/caomei-auth/commit/7f982f6))
* **login:** 修复社交登录按钮的 SSR hydration 不一致 ([d6422b0](https://github.com/CaoMeiYouRen/caomei-auth/commit/d6422b0))
* **ui:** 修复阶段 2 UI 的暗色主题与对比度问题 ([a0d4f13](https://github.com/CaoMeiYouRen/caomei-auth/commit/a0d4f13))

# [1.15.0](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.14.0...v1.15.0) (2026-11-05)


### ✨ 新功能

* **ai-check:** 校验技能 references 被执行入口索引 ([ede96f0](https://github.com/CaoMeiYouRen/caomei-auth/commit/ede96f0))
* **skills:** 开局接入 CI 回执检查并补齐 session 三件套 ([ebefbd4](https://github.com/CaoMeiYouRen/caomei-auth/commit/ebefbd4))


### 🐛 Bug 修复

* **security:** 修复 OAuth 客户端注册门禁的点段绕过 ([074997d](https://github.com/CaoMeiYouRen/caomei-auth/commit/074997d))
* **security:** 门禁纳入 dismissed 告警并按来源分离 token ([82231a8](https://github.com/CaoMeiYouRen/caomei-auth/commit/82231a8))
* **smart-input:** 默认区域读取不再依赖 localStorage 存在 ([4ee4d6d](https://github.com/CaoMeiYouRen/caomei-auth/commit/4ee4d6d))

# [1.14.0](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.13.6...v1.14.0) (2026-10-31)


### ✨ 新功能

* **auth:** 升级 better-auth 至 1.7.14 并迁移 OAuth Provider ([3213ef3](https://github.com/CaoMeiYouRen/caomei-auth/commit/3213ef3))


### 🐛 Bug 修复

* **db:** 同步 create.sql 的 OAuth 表结构到 better-auth 1.7 ([054c0f4](https://github.com/CaoMeiYouRen/caomei-auth/commit/054c0f4))

## [1.13.6](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.13.5...v1.13.6) (2026-10-27)


### 🐛 Bug 修复

* **auth:** 关闭 SSO 自助管理端点修复账户接管风险 ([b2d9172](https://github.com/CaoMeiYouRen/caomei-auth/commit/b2d9172))

## [1.13.5](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.13.4...v1.13.5) (2026-10-24)


### 🐛 Bug 修复

* **deps:** 修复依赖安全风险版本 ([d8e0cc4](https://github.com/CaoMeiYouRen/caomei-auth/commit/d8e0cc4))

## [1.13.4](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.13.3...v1.13.4) (2026-09-05)


### 🐛 Bug 修复

* **deps:** bump fast-uri, @humanfs/node, qs, postcss-selector-parser ([a6faee4](https://github.com/CaoMeiYouRen/caomei-auth/commit/a6faee4))
* **deps:** 回退 better-auth 到 1.6.30 patch 范围 ([d7ca42c](https://github.com/CaoMeiYouRen/caomei-auth/commit/d7ca42c)), closes [#604](https://github.com/CaoMeiYouRen/caomei-auth/issues/604)

## [1.13.3](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.13.2...v1.13.3) (2026-08-22)


### 🐛 Bug 修复

* **ci:** 禁用 OCI provenance 修复阿里云 ACR 推送失败 ([6239b4f](https://github.com/CaoMeiYouRen/caomei-auth/commit/6239b4f))
* **deps:** 修复生产运行时缺模块错误 ([d080bf3](https://github.com/CaoMeiYouRen/caomei-auth/commit/d080bf3))
* **docker:** 单独复制 patches 目录以保留目录结构 ([a0ce752](https://github.com/CaoMeiYouRen/caomei-auth/commit/a0ce752))
* **docker:** 复制 patches 目录以修复 pnpm patchedDependencies 构建 ([615e980](https://github.com/CaoMeiYouRen/caomei-auth/commit/615e980))

## [1.13.2](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.13.1...v1.13.2) (2026-07-25)


### 🐛 Bug 修复

* 修复安全告警并兼容 mjml v5 异步 API ([c9d4add](https://github.com/CaoMeiYouRen/caomei-auth/commit/c9d4add))

## [1.13.1](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.13.0...v1.13.1) (2026-04-04)


### 🐛 Bug 修复

* **deps:** fix broken pnpm-lock.yaml (duplicated mapping key) ([b5a0297](https://github.com/CaoMeiYouRen/caomei-auth/commit/b5a0297))

# [1.13.0](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.12.3...v1.13.0) (2026-03-07)


### ✨ 新功能

* **frontend:** 前端 Zod 校验迁移 ([f5bc380](https://github.com/CaoMeiYouRen/caomei-auth/commit/f5bc380))
* **frontend:** 完成 OAuth 和 SSO 对话框的 Zod 校验迁移 ([61a598e](https://github.com/CaoMeiYouRen/caomei-auth/commit/61a598e))
* **validation:** 完成 Zod 校验迁移并修复测试 ([b651564](https://github.com/CaoMeiYouRen/caomei-auth/commit/b651564))
* **validation:** 添加 Zod 校验基础设施 ([93571c3](https://github.com/CaoMeiYouRen/caomei-auth/commit/93571c3))
* **validation:** 添加 Zod 校验基础设施并迁移路径参数 handlers ([f2061c1](https://github.com/CaoMeiYouRen/caomei-auth/commit/f2061c1))

## [1.12.3](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.12.2...v1.12.3) (2026-01-17)


### 🐛 Bug 修复

* 优化生成纯文本版本的逻辑，移除 script 标签及其内容 ([0841a40](https://github.com/CaoMeiYouRen/caomei-auth/commit/0841a40))
* 修复获取微信和抖音 openid 的逻辑，简化代码 ([dde49c0](https://github.com/CaoMeiYouRen/caomei-auth/commit/dde49c0))
* 添加 sanitize-html 依赖并优化生成纯文本版本的逻辑 ([f6ad3c2](https://github.com/CaoMeiYouRen/caomei-auth/commit/f6ad3c2))


### 📦 代码重构

* 将注册和修改密码表单的基础 Schema 提取为单独的常量 ([0619626](https://github.com/CaoMeiYouRen/caomei-auth/commit/0619626))
* 更新文档结构，优化开发、设计和标准相关链接 ([fc975a9](https://github.com/CaoMeiYouRen/caomei-auth/commit/fc975a9))

## [1.12.2](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.12.1...v1.12.2) (2025-12-27)


### 🐛 Bug 修复

* 更新 useSession 调用，添加请求头以支持 cookie ([e866ab2](https://github.com/CaoMeiYouRen/caomei-auth/commit/e866ab2))
* 更新密码修改提示，添加链接引导用户前往「忘记密码」页面 ([5bfdcf0](https://github.com/CaoMeiYouRen/caomei-auth/commit/5bfdcf0))
* 添加信息提示，指导未设置初始密码的用户通过「忘记密码」页面重置密码 ([a173bf5](https://github.com/CaoMeiYouRen/caomei-auth/commit/a173bf5))

## [1.12.1](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.12.0...v1.12.1) (2025-12-20)


### 🐛 Bug 修复

* 修改 revokeConsentSchema 中 clientId 的错误提示信息格式 ([aac3295](https://github.com/CaoMeiYouRen/caomei-auth/commit/aac3295))
* 引入 secureRandom 函数以增强随机数生成的安全性 ([41ae0c8](https://github.com/CaoMeiYouRen/caomei-auth/commit/41ae0c8))
* 更新数据库驱动为 better-sqlite3，并在配置中进行相应调整 ([f707fe1](https://github.com/CaoMeiYouRen/caomei-auth/commit/f707fe1))

# [1.12.0](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.11.1...v1.12.0) (2025-12-13)


### ✨ 新功能

* 为公共路径、二维码生成和智能输入处理添加实用功能 ([165b4b1](https://github.com/CaoMeiYouRen/caomei-auth/commit/165b4b1))
* 封装 base-dialog 组件，统一 PrimeVue Dialog 的 Header/Footer 布局及响应式宽度 ([1938fab](https://github.com/CaoMeiYouRen/caomei-auth/commit/1938fab))
* 新增多个 Composables 以优化代码结构和用户交互体验 ([5fcc3d1](https://github.com/CaoMeiYouRen/caomei-auth/commit/5fcc3d1))
* 新增用户注册、修改密码及用户管理相关表单 Schema ([c137af8](https://github.com/CaoMeiYouRen/caomei-auth/commit/c137af8))
* 添加 form-group 组件，封装 Label 和 Error Message 布局，替代 BaseSelect ([22c4d18](https://github.com/CaoMeiYouRen/caomei-auth/commit/22c4d18))
* 添加 status-badge 组件，统一管理不同实体的状态颜色与文案映射，消除硬编码的三元表达式 ([639e8c2](https://github.com/CaoMeiYouRen/caomei-auth/commit/639e8c2))
* 添加 useApi 组合式 API，统一处理全局错误并支持请求拦截； 为 useApi 添加单元测试，验证错误处理逻辑 ([9594a17](https://github.com/CaoMeiYouRen/caomei-auth/commit/9594a17))
* 添加 useForm 组合式 API，支持表单状态管理和验证功能 ([53f6376](https://github.com/CaoMeiYouRen/caomei-auth/commit/53f6376))


### 🐛 Bug 修复

* 修复 useForm 中对 values 的引用，确保正确访问响应式数据 ([fd36ee9](https://github.com/CaoMeiYouRen/caomei-auth/commit/fd36ee9))
* 修复搜索输入处理，确保空值时搜索查询正确更新 ([b3fcad3](https://github.com/CaoMeiYouRen/caomei-auth/commit/b3fcad3))
* 修复日期格式化函数中的空值处理逻辑，确保返回值一致性 ([27e718f](https://github.com/CaoMeiYouRen/caomei-auth/commit/27e718f))
* 修复资料页绑定的第三方账号未展示的问题 ([f636c61](https://github.com/CaoMeiYouRen/caomei-auth/commit/f636c61))
* 将 BaseStatusBadge 组件的属性从 value 修改为 status，统一状态属性的命名 ([8a0e28e](https://github.com/CaoMeiYouRen/caomei-auth/commit/8a0e28e))


### 📦 代码重构

* 优化快速登录页面结构，增强用户体验和代码可读性 ([57bb111](https://github.com/CaoMeiYouRen/caomei-auth/commit/57bb111))
* 优化找回密码页面结构，简化输入组件并提升用户体验 ([6bcfd3a](https://github.com/CaoMeiYouRen/caomei-auth/commit/6bcfd3a))
* 优化日志管理功能，提升代码可读性和维护性 ([3d33f21](https://github.com/CaoMeiYouRen/caomei-auth/commit/3d33f21))
* 优化电子邮件和短信模板功能 ([9d293f8](https://github.com/CaoMeiYouRen/caomei-auth/commit/9d293f8))
* 优化编辑手机号对话框结构，提升用户体验和代码可读性 ([a1690bb](https://github.com/CaoMeiYouRen/caomei-auth/commit/a1690bb))
* 优化表格组件插槽结构，提升代码可读性 ([dbd0527](https://github.com/CaoMeiYouRen/caomei-auth/commit/dbd0527))
* 使用 BaseStatusBadge 组件替换 Tag 组件，统一用户和应用状态的展示 ([d6483e0](https://github.com/CaoMeiYouRen/caomei-auth/commit/d6483e0))
* 修改 ms 导入方式为命名导入，优化代码一致性 ([d25dd80](https://github.com/CaoMeiYouRen/caomei-auth/commit/d25dd80))
* 将多个对话框组件中的 Dialog 替换为 BaseDialog，并优化其属性设置以提升一致性和可维护性 ([0e06a7b](https://github.com/CaoMeiYouRen/caomei-auth/commit/0e06a7b))
* 将表单迁移为使用`useForm`组合函数，以改进验证和状态管理 ([b21345b](https://github.com/CaoMeiYouRen/caomei-auth/commit/b21345b))
* 引入 Zod Schema 进行参数验证，提升代码健壮性 ([5efc29c](https://github.com/CaoMeiYouRen/caomei-auth/commit/5efc29c))
* 引入 Zod Schema 进行输入数据验证，提升类型安全性 ([78ce45e](https://github.com/CaoMeiYouRen/caomei-auth/commit/78ce45e))
* 引入 Zod 进行表单验证，重构相关组件以提升验证一致性 ([0252a27](https://github.com/CaoMeiYouRen/caomei-auth/commit/0252a27))
* 提取 useDataTable 逻辑，优化用户管理组件的数据处理和状态管理 ([8f5d5a4](https://github.com/CaoMeiYouRen/caomei-auth/commit/8f5d5a4))
* 更新导入路径，优化代码结构并添加类型定义 ([23dfecd](https://github.com/CaoMeiYouRen/caomei-auth/commit/23dfecd))
* 替换 BaseBaseInput 组件为 BaseInput，优化表单结构 ([97a75ee](https://github.com/CaoMeiYouRen/caomei-auth/commit/97a75ee))
* 添加确认对话框，重构删除和退出操作的用户交互，移除冗余对话框 ([3557332](https://github.com/CaoMeiYouRen/caomei-auth/commit/3557332))
* 移除密码输入组件的样式定义，优化全局样式 ([4531f50](https://github.com/CaoMeiYouRen/caomei-auth/commit/4531f50))
* 简化多个函数参数，移除不必要的参数以提升代码清晰度 ([a33bfa9](https://github.com/CaoMeiYouRen/caomei-auth/commit/a33bfa9))
* 简化注册表单结构并优化输入组件 ([2af4701](https://github.com/CaoMeiYouRen/caomei-auth/commit/2af4701))
* 统一随机字符串生成和语言支持模块的导入路径 ([161c250](https://github.com/CaoMeiYouRen/caomei-auth/commit/161c250))
* 通过利用可组合组件来优化页面逻辑，以实现更佳的代码组织 ([7bc49c8](https://github.com/CaoMeiYouRen/caomei-auth/commit/7bc49c8))
* 重构应用和 SSO 提供商管理，统一数据表组件，添加搜索和排序功能 ([fb6eca2](https://github.com/CaoMeiYouRen/caomei-auth/commit/fb6eca2))
* 重构社交账户相关逻辑，优化代码结构 ([0dcb1a7](https://github.com/CaoMeiYouRen/caomei-auth/commit/0dcb1a7))

## [1.11.1](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.11.0...v1.11.1) (2025-12-06)


### 🐛 Bug 修复

* **admin-role-sync:** 优化管理员角色同步功能的数据源加载方式 ([95f4ef6](https://github.com/CaoMeiYouRen/caomei-auth/commit/95f4ef6))
* **auth:** 添加 Twitter 登录所需的 scopes ([9531c32](https://github.com/CaoMeiYouRen/caomei-auth/commit/9531c32))
* **refactor:** 调整 ESLint 规则，将最大行数限制修改为 800 行 ([63af3ab](https://github.com/CaoMeiYouRen/caomei-auth/commit/63af3ab))


### 📦 代码重构

* **email-template:** 重构邮件模板引擎，提取回退模板到独立模块 ([3274512](https://github.com/CaoMeiYouRen/caomei-auth/commit/3274512))
* **email:** 引入依赖注入和限流机制，重构邮件发送逻辑 ([c1b897c](https://github.com/CaoMeiYouRen/caomei-auth/commit/c1b897c))
* **env:** 优化手机功能启用逻辑，使用空值合并运算符处理环境变量 ([a2ca144](https://github.com/CaoMeiYouRen/caomei-auth/commit/a2ca144))
* **navigation:** 引入导航依赖注入机制，优化登录后跳转逻辑 ([2d747ba](https://github.com/CaoMeiYouRen/caomei-auth/commit/2d747ba))
* **navigation:** 重命名依赖注入函数以提高一致性 ([8cf3cb5](https://github.com/CaoMeiYouRen/caomei-auth/commit/8cf3cb5))
* **profile:** 替换手机号验证码发送逻辑为 usePhoneOtp 组合式函数 ([632bacd](https://github.com/CaoMeiYouRen/caomei-auth/commit/632bacd))
* **profile:** 重构用户个人资料组件和对话框 ([f1e034c](https://github.com/CaoMeiYouRen/caomei-auth/commit/f1e034c))
* **profile:** 重构管理员日志页面 ([6da2abc](https://github.com/CaoMeiYouRen/caomei-auth/commit/6da2abc))
* **sms:** 重构短信发送逻辑，增加依赖注入和限流机制，支持多渠道发送 ([382579c](https://github.com/CaoMeiYouRen/caomei-auth/commit/382579c))
* **typeorm-adapter:** 增强适配器功能，支持关系处理和事务管理 ([03a395a](https://github.com/CaoMeiYouRen/caomei-auth/commit/03a395a))
* 用专门的 provider 对话框替换对话框组件，并简化提供者管理逻辑 ([a49ec79](https://github.com/CaoMeiYouRen/caomei-auth/commit/a49ec79))
* 重构 user 和 application 模块 ([3b5eef9](https://github.com/CaoMeiYouRen/caomei-auth/commit/3b5eef9))
* 重构安全设置页面为组合式函数和组件化架构 ([fc468e7](https://github.com/CaoMeiYouRen/caomei-auth/commit/fc468e7))

# [1.11.0](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.10.1...v1.11.0) (2025-11-08)


### ✨ 新功能

* **auth:** 添加 Facebook 登录支持及相关配置 ([2c8fd4a](https://github.com/CaoMeiYouRen/caomei-auth/commit/2c8fd4a))
* **theme:** 添加对系统偏好设置的暗色模式同步支持 ([1dfef24](https://github.com/CaoMeiYouRen/caomei-auth/commit/1dfef24))
* **theme:** 添加暗色模式支持及主题切换功能 ([df18369](https://github.com/CaoMeiYouRen/caomei-auth/commit/df18369))


### 🐛 Bug 修复

* **style:** 优化暗色模式样式，统一媒体查询格式 ([1c88ecf](https://github.com/CaoMeiYouRen/caomei-auth/commit/1c88ecf))

## [1.10.1](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.10.0...v1.10.1) (2025-10-18)


### 🐛 Bug 修复

* **captcha:** 更新验证码组件以支持新的 vue-recaptcha 插件 ([94120d4](https://github.com/CaoMeiYouRen/caomei-auth/commit/94120d4))
* **captcha:** 更新验证码组件导入路径 ([4af00c9](https://github.com/CaoMeiYouRen/caomei-auth/commit/4af00c9))
* **config:** 更新构建配置 ([2a60bf8](https://github.com/CaoMeiYouRen/caomei-auth/commit/2a60bf8))
* **nuxt:** 修复 vue-recaptcha-v3 的转译条件 ([eaeec9c](https://github.com/CaoMeiYouRen/caomei-auth/commit/eaeec9c))
* **recaptcha:** 优化 Google reCAPTCHA 插件的加载逻辑 ([e92a48d](https://github.com/CaoMeiYouRen/caomei-auth/commit/e92a48d))
* **recaptcha:** 添加 vue-recaptcha 插件到 Nuxt 配置并设置相关选项 ([fb8bebc](https://github.com/CaoMeiYouRen/caomei-auth/commit/fb8bebc))

# [1.10.0](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.9.0...v1.10.0) (2025-10-11)


### ✨ 新功能

* 添加验证码功能并整合至注册、登录、发送验证码流程 ([71b6f47](https://github.com/CaoMeiYouRen/caomei-auth/commit/71b6f47))


### 🐛 Bug 修复

* 优化验证码组件显示逻辑，仅在需要时渲染 ([747b788](https://github.com/CaoMeiYouRen/caomei-auth/commit/747b788))

# [1.9.0](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.8.0...v1.9.0) (2025-09-27)


### ✨ 新功能

* 更新验证码逻辑，支持多种提供商并在重置密码时集成验证码 ([b8b91ee](https://github.com/CaoMeiYouRen/caomei-auth/commit/b8b91ee))
* 添加 hCaptcha 组件及相关逻辑支持 ([cc9ea94](https://github.com/CaoMeiYouRen/caomei-auth/commit/cc9ea94))
* 添加 reCAPTCHA v3 支持，新增 execute 方法和 loading 状态 ([4a63938](https://github.com/CaoMeiYouRen/caomei-auth/commit/4a63938))
* 添加对 Cloudflare Turnstile 的支持并更新相关逻辑 ([7acdb89](https://github.com/CaoMeiYouRen/caomei-auth/commit/7acdb89))


### 🐛 Bug 修复

* 使用 logger 替换 console.warn 以统一日志记录 ([452bfd6](https://github.com/CaoMeiYouRen/caomei-auth/commit/452bfd6))
* 添加 reCAPTCHA 类型定义和社交提供商类型 ([45cc23b](https://github.com/CaoMeiYouRen/caomei-auth/commit/45cc23b))


### 📦 代码重构

* 更新验证码发送逻辑，使用对象参数传递信息 ([a5699dc](https://github.com/CaoMeiYouRen/caomei-auth/commit/a5699dc))

# [1.8.0](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.7.0...v1.8.0) (2025-09-20)


### ✨ 新功能

* 更新隐私政策和服务条款，增强用户信息保护和透明度 ([6ab1815](https://github.com/CaoMeiYouRen/caomei-auth/commit/6ab1815))
* 添加 GitHub 角落链接组件，增强页面导航 ([7a1631f](https://github.com/CaoMeiYouRen/caomei-auth/commit/7a1631f))
* 添加反馈按钮组件并配置反馈链接 ([cfdf31e](https://github.com/CaoMeiYouRen/caomei-auth/commit/cfdf31e))
* 添加演示模式相关组件和逻辑，支持展示提示横幅和对话框 ([f6f223e](https://github.com/CaoMeiYouRen/caomei-auth/commit/f6f223e))
* 添加验证码配置支持，集成 Google reCAPTCHA、Cloudflare Turnstile 和 hCaptcha ([03831d4](https://github.com/CaoMeiYouRen/caomei-auth/commit/03831d4))


### 🐛 Bug 修复

* **login:** 修复登录页暗色模式社交登录按钮颜色错误问题 ([5ecba3f](https://github.com/CaoMeiYouRen/caomei-auth/commit/5ecba3f))
* 优化暗色模式支持，调整社交登录提供商颜色 ([9c2ae0b](https://github.com/CaoMeiYouRen/caomei-auth/commit/9c2ae0b))
* 优化演示模式组件，支持动态文档链接和消息文本 ([38e4206](https://github.com/CaoMeiYouRen/caomei-auth/commit/38e4206))
* 优化邮件模板回退逻辑，增强安全提示和用户体验 ([399d1a1](https://github.com/CaoMeiYouRen/caomei-auth/commit/399d1a1))
* 修复样式中的空格问题，优化暗色模式下的变量定义 ([711122e](https://github.com/CaoMeiYouRen/caomei-auth/commit/711122e))
* 修复用户资料页面的暗色模式样式问题 ([b943e73](https://github.com/CaoMeiYouRen/caomei-auth/commit/b943e73))
* 修复邮件模板文件内容路径错误，支持多种环境路径查找 ([8026f82](https://github.com/CaoMeiYouRen/caomei-auth/commit/8026f82))
* 修复邮件模板错误 ([fcf338a](https://github.com/CaoMeiYouRen/caomei-auth/commit/fcf338a))
* 修复首页的暗色模式样式问题，优化用户体验 ([6933043](https://github.com/CaoMeiYouRen/caomei-auth/commit/6933043))
* 修改邮件模板背景颜色为白色，提升可读性 ([9f15de6](https://github.com/CaoMeiYouRen/caomei-auth/commit/9f15de6))
* 在演示模式横幅中添加文档链接，优化隐私页面外部链接的打开方式 ([2456491](https://github.com/CaoMeiYouRen/caomei-auth/commit/2456491))
* 更新 Demo 模式配置，使用 NUXT_PUBLIC_DEMO_MODE 环境变量 ([d5426ae](https://github.com/CaoMeiYouRen/caomei-auth/commit/d5426ae))
* 更新文档链接，优化用户管理文档访问 ([d9bd648](https://github.com/CaoMeiYouRen/caomei-auth/commit/d9bd648))
* 更新邮件服务，添加邮箱验证和密码重置验证码发送功能 ([b216029](https://github.com/CaoMeiYouRen/caomei-auth/commit/b216029))
* 更新邮件模板获取逻辑，支持异步读取和回退机制 ([95bf0d1](https://github.com/CaoMeiYouRen/caomei-auth/commit/95bf0d1))
* 根据暗色模式调整社交登录提供商颜色 ([7c2760e](https://github.com/CaoMeiYouRen/caomei-auth/commit/7c2760e))
* 添加 footer 组件暗色模式支持 ([ae16e2b](https://github.com/CaoMeiYouRen/caomei-auth/commit/ae16e2b))
* 添加 OIDC 支持的 scopes 和 response 类型 ([8a691bc](https://github.com/CaoMeiYouRen/caomei-auth/commit/8a691bc))
* 添加注册过程中的禁用状态管理，优化用户体验 ([9734f48](https://github.com/CaoMeiYouRen/caomei-auth/commit/9734f48))
* 添加邮件模板片段回退机制，增强模板内容的可用性和安全性 ([0a895d6](https://github.com/CaoMeiYouRen/caomei-auth/commit/0a895d6))
* 调整反馈按钮组件的内边距并简化属性传递 ([94897aa](https://github.com/CaoMeiYouRen/caomei-auth/commit/94897aa))


### 📦 代码重构

* 优化 Demo 模式下登录日志的逻辑，添加假数据生成 ([aebff99](https://github.com/CaoMeiYouRen/caomei-auth/commit/aebff99))
* 优化 Demo 模式横幅的展示逻辑，移除不必要的属性 ([d90b150](https://github.com/CaoMeiYouRen/caomei-auth/commit/d90b150))
* 优化后台布局和页面暗色模式支持 ([3701016](https://github.com/CaoMeiYouRen/caomei-auth/commit/3701016))
* 优化暗色模式支持，优化认证页面样式 ([d38a90a](https://github.com/CaoMeiYouRen/caomei-auth/commit/d38a90a))
* 优化演示模式和 GitHub 角落组件的暗色模式样式 ([4df6e59](https://github.com/CaoMeiYouRen/caomei-auth/commit/4df6e59))
* 优化认证页面扩展暗色模式样式，优化按钮和输入框样式 ([6d93325](https://github.com/CaoMeiYouRen/caomei-auth/commit/6d93325))
* 优化语言支持和回退逻辑，优化用户语言检测 ([7fb2700](https://github.com/CaoMeiYouRen/caomei-auth/commit/7fb2700))
* 优化验证码环境变量配置 ([8a46af6](https://github.com/CaoMeiYouRen/caomei-auth/commit/8a46af6))
* 增强认证页面暗色模式支持，优化表单和对话框样式 ([8b78618](https://github.com/CaoMeiYouRen/caomei-auth/commit/8b78618))
* 根据演示模式动态显示 GitHub 角落链接组件 ([27a42ae](https://github.com/CaoMeiYouRen/caomei-auth/commit/27a42ae))
* 统一优化带延迟的登录后跳转逻辑，优化用户体验 ([11e1773](https://github.com/CaoMeiYouRen/caomei-auth/commit/11e1773))
* 重构验证码相关功能，优化配置和端点列表 ([220b9a4](https://github.com/CaoMeiYouRen/caomei-auth/commit/220b9a4))

# [1.7.0](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.6.0...v1.7.0) (2025-09-13)


### ✨ 新功能

* **auth:** 添加邮箱验证选项，用户需在登录前验证邮箱 ([38d0a1e](https://github.com/CaoMeiYouRen/caomei-auth/commit/38d0a1e))
* **demo:** 添加 Demo 模式相关类型定义和假数据生成工具 ([19bd41b](https://github.com/CaoMeiYouRen/caomei-auth/commit/19bd41b))
* **demo:** 添加 Demo 模式配置，更新假数据生成逻辑和相关类型定义 ([6ae3e82](https://github.com/CaoMeiYouRen/caomei-auth/commit/6ae3e82))
* **password:** 添加密码强度配置，支持通过环境变量设置密码强度要求 ([074779c](https://github.com/CaoMeiYouRen/caomei-auth/commit/074779c))
* 添加调试构建支持，更新配置和文档 ([6eedb2f](https://github.com/CaoMeiYouRen/caomei-auth/commit/6eedb2f))


### 🐛 Bug 修复

* **auth:** 引入邮箱验证配置常量 ([e4d1ce9](https://github.com/CaoMeiYouRen/caomei-auth/commit/e4d1ce9))
* **auth:** 移除不必要的环境变量引用，简化代码 ([0423fb1](https://github.com/CaoMeiYouRen/caomei-auth/commit/0423fb1))
* **demo:** 更新 DemoUser 接口，id 字段改为可选 ([2b984fd](https://github.com/CaoMeiYouRen/caomei-auth/commit/2b984fd))
* **demo:** 更新 SSO 提供商生成逻辑，添加新的应用描述和调整随机用户计数 ([ee51414](https://github.com/CaoMeiYouRen/caomei-auth/commit/ee51414))
* 修复 better-call 依赖版本错误 ([7f42cc7](https://github.com/CaoMeiYouRen/caomei-auth/commit/7f42cc7))
* 修复密码强度验证环境变量读取错误 ([f8c147f](https://github.com/CaoMeiYouRen/caomei-auth/commit/f8c147f))
* 将压缩构建工具从 esbuild 更改为 terser ([d1b4c2f](https://github.com/CaoMeiYouRen/caomei-auth/commit/d1b4c2f))
* 将构建工具从 terser 更改为 esbuild ([766462b](https://github.com/CaoMeiYouRen/caomei-auth/commit/766462b))
* 恢复 Demo 模式数据预填充函数，确保初始化时填充假数据 ([3539046](https://github.com/CaoMeiYouRen/caomei-auth/commit/3539046))
* 捕获并记录获取用户 session 失败的错误信息 ([2f544e9](https://github.com/CaoMeiYouRen/caomei-auth/commit/2f544e9))
* 更新 nuxt.config.ts 配置文件 ([1d5c164](https://github.com/CaoMeiYouRen/caomei-auth/commit/1d5c164))
* 更新数据库初始化逻辑，确保在 Demo 模式下同步表结构 ([2df760f](https://github.com/CaoMeiYouRen/caomei-auth/commit/2df760f))
* 更新演示模式配置，使用常量替代环境变量读取，修复生成的客户端密钥逻辑 ([87fe929](https://github.com/CaoMeiYouRen/caomei-auth/commit/87fe929))
* 更新用户账户绑定逻辑，使用 providerId 替代 provider ([f08724f](https://github.com/CaoMeiYouRen/caomei-auth/commit/f08724f))
* 注释掉 Demo 模式下的假数据预填充函数调用 ([f22cdf8](https://github.com/CaoMeiYouRen/caomei-auth/commit/f22cdf8))
* 注释掉 nuxt.config.ts 中的调试模式配置，添加 typeorm-adapter.ts 中的模型名称获取错误处理 ([293dd00](https://github.com/CaoMeiYouRen/caomei-auth/commit/293dd00))
* 注释掉登录函数中的会话获取和管理员跳转逻辑 ([c4db9de](https://github.com/CaoMeiYouRen/caomei-auth/commit/c4db9de))
* 添加 youch 依赖以增强错误处理 ([9569229](https://github.com/CaoMeiYouRen/caomei-auth/commit/9569229))
* 移除未使用的 Demo 模式数据预填充函数 ([c25dc3e](https://github.com/CaoMeiYouRen/caomei-auth/commit/c25dc3e))
* 移除未使用的路由器引用并更新用户资料导航方法 ([8e5a0c2](https://github.com/CaoMeiYouRen/caomei-auth/commit/8e5a0c2))
* 移除重复的随机字符串生成导入，优化代码结构 ([1b36480](https://github.com/CaoMeiYouRen/caomei-auth/commit/1b36480))


### 📦 代码重构

* 增强 Demo 模式守卫，阻止危险的管理后台操作和不允许的写操作 ([b91afc2](https://github.com/CaoMeiYouRen/caomei-auth/commit/b91afc2))

# [1.6.0](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.5.0...v1.6.0) (2025-09-06)


### ✨ 新功能

* **password:** 添加密码强度组件，优化密码验证逻辑和提示信息 ([1b338b8](https://github.com/CaoMeiYouRen/caomei-auth/commit/1b338b8))
* **sms:** 添加对 Twilio 短信服务的支持，更新相关配置和文档 ([c1cbb3e](https://github.com/CaoMeiYouRen/caomei-auth/commit/c1cbb3e))


### 🐛 Bug 修复

* **auth:** 修复获取用户额外信息的类型声明，支持返回手机号 ([e23cb86](https://github.com/CaoMeiYouRen/caomei-auth/commit/e23cb86))
* **auth:** 移除不必要的服务器端检查，优化首页路由处理逻辑 ([fa4f10d](https://github.com/CaoMeiYouRen/caomei-auth/commit/fa4f10d))
* **consent:** 修复返回首页按钮的点击事件，确保导航功能正常 ([582e3de](https://github.com/CaoMeiYouRen/caomei-auth/commit/582e3de))
* **email-template:** 更新邮件模板，添加联系方式链接 ([97af9b1](https://github.com/CaoMeiYouRen/caomei-auth/commit/97af9b1))
* **env:** 修改 Spug 的环境变量配置名称和相关文档 ([adaa1fe](https://github.com/CaoMeiYouRen/caomei-auth/commit/adaa1fe))
* **logger:** 增强短信日志记录，支持 Twilio 特有字段和渠道信息 ([0dfc350](https://github.com/CaoMeiYouRen/caomei-auth/commit/0dfc350))
* **logger:** 将日志缓存刷新间隔从 30 秒修改为 60 秒，以减少高频查询的日志输出 ([eed5a28](https://github.com/CaoMeiYouRen/caomei-auth/commit/eed5a28))
* **login:** 更新登录按钮提示信息，优化用户体验；添加验证码输入自动提交功能 ([5cdc503](https://github.com/CaoMeiYouRen/caomei-auth/commit/5cdc503))


### 📦 代码重构

* **email-template:** 重构邮件模板引擎，简化模板生成逻辑并增强可读性 ([d375f85](https://github.com/CaoMeiYouRen/caomei-auth/commit/d375f85))
* **phone:** 重构短信发送逻辑，支持 Spug 和 Twilio 渠道，优化手机号验证和错误处理 ([4ca0045](https://github.com/CaoMeiYouRen/caomei-auth/commit/4ca0045))
* **quick-login:** 更新快速登录页面，优化用户体验和错误提示信息 ([b5bbdc2](https://github.com/CaoMeiYouRen/caomei-auth/commit/b5bbdc2))
* **styles:** 移除不必要的样式导入，优化组件样式结构 ([5d3991d](https://github.com/CaoMeiYouRen/caomei-auth/commit/5d3991d))
* 优化密码验证逻辑，移除重复的密码验证函数并调整导入路径 ([3321058](https://github.com/CaoMeiYouRen/caomei-auth/commit/3321058))

# [1.5.0](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.4.1...v1.5.0) (2025-08-30)


### ✨ 新功能

* **auth:** 添加快速登录页面和智能输入功能，支持邮箱和手机号登录 ([649008f](https://github.com/CaoMeiYouRen/caomei-auth/commit/649008f))
* **auth:** 添加用户名登录功能及相关配置 ([9450cbe](https://github.com/CaoMeiYouRen/caomei-auth/commit/9450cbe))
* **profile:** 添加隐私模式切换功能，优化邮箱和手机号显示逻辑 ([7a99878](https://github.com/CaoMeiYouRen/caomei-auth/commit/7a99878))
* **quick-login:** 优化输入区域和验证码发送逻辑，简化组件结构 ([6486ead](https://github.com/CaoMeiYouRen/caomei-auth/commit/6486ead))
* **quick-login:** 添加手机号输入框和区域选择器，优化输入逻辑 ([67c11ba](https://github.com/CaoMeiYouRen/caomei-auth/commit/67c11ba))
* **register:** 添加用户名输入功能及相关验证 ([23edd3d](https://github.com/CaoMeiYouRen/caomei-auth/commit/23edd3d))
* **social:** 统一社交平台品牌色定义，新增辅助工具函数以获取平台信息 ([c8e3d79](https://github.com/CaoMeiYouRen/caomei-auth/commit/c8e3d79))
* **styles:** 重构样式导入，新增全局样式文件并移除不必要的导入 ([9b62a16](https://github.com/CaoMeiYouRen/caomei-auth/commit/9b62a16))


### 🐛 Bug 修复

* **auth:** 修复用户名规范化变更 ([0256a9a](https://github.com/CaoMeiYouRen/caomei-auth/commit/0256a9a))
* **auth:** 添加 OpenID 用户 ID 声明并更新文档 ([b3e4bff](https://github.com/CaoMeiYouRen/caomei-auth/commit/b3e4bff))
* **deps:** update all non-major dependencies ([#61](https://github.com/CaoMeiYouRen/caomei-auth/issues/61)) ([fbd6950](https://github.com/CaoMeiYouRen/caomei-auth/commit/fbd6950))
* **home:** 添加快速登录页面跳转功能 ([b967dff](https://github.com/CaoMeiYouRen/caomei-auth/commit/b967dff))
* **login:** 调整匿名登录密码输入框的行高 ([bd2d082](https://github.com/CaoMeiYouRen/caomei-auth/commit/bd2d082))
* **profile:** 修复用户信息更新时用户名的获取逻辑 ([c13f444](https://github.com/CaoMeiYouRen/caomei-auth/commit/c13f444))
* **styles:** 添加错误色的深色变量并更新相关样式 ([cea4482](https://github.com/CaoMeiYouRen/caomei-auth/commit/cea4482))


### 📦 代码重构

* **profile:** 更新隐私模式下用户 ID 和用户名的显示逻辑，添加用户名脱敏处理 ([2e2bcee](https://github.com/CaoMeiYouRen/caomei-auth/commit/2e2bcee))
* 注册时不再要求设置用户名，而是昵称 ([b5eb32d](https://github.com/CaoMeiYouRen/caomei-auth/commit/b5eb32d))

## [1.4.1](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.4.0...v1.4.1) (2025-08-23)


### 🐛 Bug 修复

* **deps:** update dependency typeorm to v0.3.26 ([1a48034](https://github.com/CaoMeiYouRen/caomei-auth/commit/1a48034))
* **deps:** update dependency vue to v3.5.19 ([#55](https://github.com/CaoMeiYouRen/caomei-auth/issues/55)) ([bcd7410](https://github.com/CaoMeiYouRen/caomei-auth/commit/bcd7410))

# [1.4.0](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.3.0...v1.4.0) (2025-08-16)


### ♻ 代码重构

* **email:** 删除邮件发送测试端点的实现代码 ([3702934](https://github.com/CaoMeiYouRen/caomei-auth/commit/3702934))
* **email:** 更新登录验证码邮件的安全提示信息；移除未使用的模板组合方法 ([74ddcfc](https://github.com/CaoMeiYouRen/caomei-auth/commit/74ddcfc))
* **email:** 更新邮件发送成功消息格式，简化返回信息；删除邮箱验证模板 ([f793d2c](https://github.com/CaoMeiYouRen/caomei-auth/commit/f793d2c))
* **email:** 更新邮件模板样式并移除 HTML 压缩选项 ([620b8a9](https://github.com/CaoMeiYouRen/caomei-auth/commit/620b8a9))
* **logger:** 使用 Winston 替代 Consola 作为日志记录工具，添加日志文件轮转功能 ([cbfcc25](https://github.com/CaoMeiYouRen/caomei-auth/commit/cbfcc25))
* **logger:** 增强日志记录功能，支持无服务器环境下的文件日志检测与处理 ([9993c6e](https://github.com/CaoMeiYouRen/caomei-auth/commit/9993c6e))
* **logger:** 更新控制台日志格式配置，根据环境决定是否带颜色 ([7070cce](https://github.com/CaoMeiYouRen/caomei-auth/commit/7070cce))
* **logger:** 更新日志记录器以使用 Winston 标准日志级别，移除不必要的 emoji ([7d4efe3](https://github.com/CaoMeiYouRen/caomei-auth/commit/7d4efe3))
* **logger:** 简化响应记录逻辑，移除不必要的响应时间头设置 ([9239730](https://github.com/CaoMeiYouRen/caomei-auth/commit/9239730))
* **navigation:** 优先使用 navigateTo 函数处理页面导航，新增 goDocs 函数 ([55fcde8](https://github.com/CaoMeiYouRen/caomei-auth/commit/55fcde8))
* **phone:** 优化 google-libphonenumber 导入方式，使用解构赋值 ([d33a725](https://github.com/CaoMeiYouRen/caomei-auth/commit/d33a725))


### ✨ 新功能

* **api:** 添加返回服务信息的 API 端点 ([e31fd12](https://github.com/CaoMeiYouRen/caomei-auth/commit/e31fd12))
* **database:** 添加自定义日志记录器以增强数据库操作日志 ([b9ed54b](https://github.com/CaoMeiYouRen/caomei-auth/commit/b9ed54b))
* **date:** 添加日期格式化工具函数，统一日期处理方式 ([e2d1ccf](https://github.com/CaoMeiYouRen/caomei-auth/commit/e2d1ccf))
* **email:** 添加邮件验证服务与 MJML 模板支持 ([6df7e5c](https://github.com/CaoMeiYouRen/caomei-auth/commit/6df7e5c))
* **email:** 重构邮件发送逻辑，整合新的邮件模板系统并添加多种邮件类型支持 ([54b58b5](https://github.com/CaoMeiYouRen/caomei-auth/commit/54b58b5))
* **locale:** 添加国际化支持，集成语言检测和管理功能 ([f9c93e8](https://github.com/CaoMeiYouRen/caomei-auth/commit/f9c93e8))
* **logger:** 增强日志记录功能，添加敏感数据检查和安全参数格式化 ([4e9ca49](https://github.com/CaoMeiYouRen/caomei-auth/commit/4e9ca49))
* **logger:** 引入 consola 作为日志记录工具，重构日志方法并添加标签支持 ([977d3f2](https://github.com/CaoMeiYouRen/caomei-auth/commit/977d3f2))
* **logger:** 添加 Axiom 日志传输支持，更新环境变量配置 ([96e55b8](https://github.com/CaoMeiYouRen/caomei-auth/commit/96e55b8))
* **logging:** 使用 logger 替代 console.error，增强错误记录的详细性 ([095c27d](https://github.com/CaoMeiYouRen/caomei-auth/commit/095c27d))
* **logging:** 增强 OAuth 应用管理的日志记录，添加创建、更新、删除失败的详细信息 ([f39dc9c](https://github.com/CaoMeiYouRen/caomei-auth/commit/f39dc9c))
* **logging:** 引入隐私保护工具，增强日志记录中的敏感信息脱敏处理 ([2e7a095](https://github.com/CaoMeiYouRen/caomei-auth/commit/2e7a095))
* **logging:** 更新日志记录，增强邮件和短信发送的错误处理与成功记录 ([cbdcfee](https://github.com/CaoMeiYouRen/caomei-auth/commit/cbdcfee))
* **logging:** 添加用户语言检测到 API 请求日志中 ([fac5e50](https://github.com/CaoMeiYouRen/caomei-auth/commit/fac5e50))
* **middleware:** 添加请求日志记录和用户身份验证处理 ([bba3654](https://github.com/CaoMeiYouRen/caomei-auth/commit/bba3654))
* **privacy:** 重构隐私保护工具函数，统一前后端脱敏逻辑 ([e7e55db](https://github.com/CaoMeiYouRen/caomei-auth/commit/e7e55db))
* **profile:** 添加邮箱和手机号脱敏处理功能，增强用户隐私保护 ([1ec3ff3](https://github.com/CaoMeiYouRen/caomei-auth/commit/1ec3ff3))
* **profile:** 添加隐私设置功能，允许用户控制邮箱和手机号的显示状态 ([e75daed](https://github.com/CaoMeiYouRen/caomei-auth/commit/e75daed))
* 添加 Google Analytics 集成及相关配置 ([4e0ebe3](https://github.com/CaoMeiYouRen/caomei-auth/commit/4e0ebe3))
* 添加 Google Analytics 集成文档及相关配置 ([59b0e7d](https://github.com/CaoMeiYouRen/caomei-auth/commit/59b0e7d))
* 添加百度统计客户端插件实现 ([8c0ec5f](https://github.com/CaoMeiYouRen/caomei-auth/commit/8c0ec5f))
* 添加百度统计集成及类型定义 ([72b48c1](https://github.com/CaoMeiYouRen/caomei-auth/commit/72b48c1))
* 添加百度统计集成支持 ([fe8ac20](https://github.com/CaoMeiYouRen/caomei-auth/commit/fe8ac20))


### 🐛 Bug 修复

* **database:** 在数据库初始化日志中添加端口信息 ([eba9cc1](https://github.com/CaoMeiYouRen/caomei-auth/commit/eba9cc1))
* **db:** 更新数据库初始化逻辑以支持测试环境，调整日志记录和查询时间设置 ([d84d888](https://github.com/CaoMeiYouRen/caomei-auth/commit/d84d888))
* **env:** 添加日志目录配置并更新日志记录器 ([82caea5](https://github.com/CaoMeiYouRen/caomei-auth/commit/82caea5))
* **logger:** 修改日志级别为 http，并移除请求日志中的 locale 信息 ([1aefee8](https://github.com/CaoMeiYouRen/caomei-auth/commit/1aefee8))
* **logger:** 修改错误日志文件名为 errors.log，以统一错误处理日志格式 ([e7d7490](https://github.com/CaoMeiYouRen/caomei-auth/commit/e7d7490))
* **phone:** 修复 SUPPORTED_REGIONS 的格式化，确保区域代码和国家代码正确映射 ([5173d65](https://github.com/CaoMeiYouRen/caomei-auth/commit/5173d65))
* **privacy:** 优化手机号码脱敏逻辑，支持区域解析和多种格式处理 ([5a7388b](https://github.com/CaoMeiYouRen/caomei-auth/commit/5a7388b))
* **privacy:** 更新第三方登录服务链接及描述，确保隐私政策的准确性 ([516f16b](https://github.com/CaoMeiYouRen/caomei-auth/commit/516f16b))
* **privacy:** 更新隐私政策，添加 Cookie 使用说明及第三方服务隐私声明链接 ([4fa80bf](https://github.com/CaoMeiYouRen/caomei-auth/commit/4fa80bf))
* **privacy:** 添加 Google Analytics 服务说明以增强隐私政策透明度 ([c658ce4](https://github.com/CaoMeiYouRen/caomei-auth/commit/c658ce4))
* **profile:** 更新隐私设置监听逻辑，优化本地存储保存方式 ([f377d55](https://github.com/CaoMeiYouRen/caomei-auth/commit/f377d55))
* **tsconfig:** 修复 tsconfig.json 格式，添加 compilerOptions 配置 ([e2d4e25](https://github.com/CaoMeiYouRen/caomei-auth/commit/e2d4e25))
* 优化 stylelint ([3270999](https://github.com/CaoMeiYouRen/caomei-auth/commit/3270999))
* 对提供者统计数据进行排序以确保正确显示 ([aa27883](https://github.com/CaoMeiYouRen/caomei-auth/commit/aa27883))
* 更新日期格式化方法，使用 dayjs 统一日期处理 ([3eb4ebd](https://github.com/CaoMeiYouRen/caomei-auth/commit/3eb4ebd))

# [1.3.0](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.2.0...v1.3.0) (2025-08-09)


### ♻ 代码重构

* **logger:** 优化日志格式化代码，提升可读性和一致性 ([419b480](https://github.com/CaoMeiYouRen/caomei-auth/commit/419b480))
* **logger:** 简化日志记录实现，移除不必要的依赖和复杂性 ([2ac9ebf](https://github.com/CaoMeiYouRen/caomei-auth/commit/2ac9ebf))
* **oauth:** 重构 OAuth 应用管理路由和命名 ([e5f91e3](https://github.com/CaoMeiYouRen/caomei-auth/commit/e5f91e3))
* **sso:** 添加 SSO 提供商的增删改查功能，支持敏感信息隐藏和错误处理 ([61e2857](https://github.com/CaoMeiYouRen/caomei-auth/commit/61e2857))
* 移除 @hyperwatch/useragent 依赖，改用 ua-parser-js 进行用户代理解析 ([998e3d8](https://github.com/CaoMeiYouRen/caomei-auth/commit/998e3d8))


### ✨ 新功能

* **admin:** 添加项目文档链接到侧边栏，增强用户导航体验 ([61ed851](https://github.com/CaoMeiYouRen/caomei-auth/commit/61ed851))
* **auth:** 添加 SSO 登录功能和管理界面 ([593b599](https://github.com/CaoMeiYouRen/caomei-auth/commit/593b599))
* **logging:** 添加日志记录功能，支持每日轮转和错误处理 ([571df39](https://github.com/CaoMeiYouRen/caomei-auth/commit/571df39))
* **logging:** 集成 Winston 日志库，增强日志记录功能，支持多种日志级别和格式 ([7e3fe34](https://github.com/CaoMeiYouRen/caomei-auth/commit/7e3fe34))
* **sso:** 更新 SSO 提供商管理功能，添加敏感信息隐藏和错误处理 ([1c03f70](https://github.com/CaoMeiYouRen/caomei-auth/commit/1c03f70))
* **sso:** 添加 SSO 提供商管理界面的数据加载和错误处理功能 ([efc9fd1](https://github.com/CaoMeiYouRen/caomei-auth/commit/efc9fd1))
* **user-management:** 更新用户搜索功能，支持有效邮箱和姓名搜索，优化@符号处理 ([682ea31](https://github.com/CaoMeiYouRen/caomei-auth/commit/682ea31))
* **user-management:** 添加用户管理页面的排序、搜索和筛选功能 ([fedd0da](https://github.com/CaoMeiYouRen/caomei-auth/commit/fedd0da))
* 添加 SSOProvider 实体以管理单点登录配置 ([2352248](https://github.com/CaoMeiYouRen/caomei-auth/commit/2352248))
* 添加无障碍适配文档，提升用户体验；为社交登录提供者添加图标支持 ([15908c0](https://github.com/CaoMeiYouRen/caomei-auth/commit/15908c0))


### 🐛 Bug 修复

* **auth:** 使用 crypto 模块生成更安全的 OAuth 客户端密钥 ([3a18ccc](https://github.com/CaoMeiYouRen/caomei-auth/commit/3a18ccc))
* **storage:** 修复内存存储类型和增量逻辑，确保正确处理字符串值 ([f653ab1](https://github.com/CaoMeiYouRen/caomei-auth/commit/f653ab1))

# [1.2.0](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.1.0...v1.2.0) (2025-08-02)


### ♻ 代码重构

* **admin:** 优化管理员角色同步逻辑，新增复用用户对象的同步函数 ([c7212e3](https://github.com/CaoMeiYouRen/caomei-auth/commit/c7212e3))
* **admin:** 移除权限管理相关内容，删除不再使用的管理员状态 API ([51a0e4c](https://github.com/CaoMeiYouRen/caomei-auth/commit/51a0e4c))
* **applications:** 添加应用创建功能，支持参数验证和返回符合 RFC7591 标准的响应 ([3920d76](https://github.com/CaoMeiYouRen/caomei-auth/commit/3920d76))
* **auth:** 优化身份验证中间件的代码结构和注释 ([7755884](https://github.com/CaoMeiYouRen/caomei-auth/commit/7755884))
* **auth:** 移除不必要的角色同步函数调用，优化中间件逻辑 ([35b2fc4](https://github.com/CaoMeiYouRen/caomei-auth/commit/35b2fc4))
* **clients:** 移除未使用的 secret-dialog 样式代码 ([1cce30c](https://github.com/CaoMeiYouRen/caomei-auth/commit/1cce30c))
* **security:** 将 Alert 组件替换为 Message 组件，优化双因素认证提示信息 ([7e21714](https://github.com/CaoMeiYouRen/caomei-auth/commit/7e21714))
* **validate:** 优化 URL 验证逻辑，使用 validator 库进行更严格的格式检查 ([9df9219](https://github.com/CaoMeiYouRen/caomei-auth/commit/9df9219))


### ✨ 新功能

* **admin:** 使用 dayjs 库优化日期处理，提升会话和统计数据查询的准确性 ([48dee2a](https://github.com/CaoMeiYouRen/caomei-auth/commit/48dee2a))
* **admin:** 实现管理员角色自动同步功能 ([f69e00e](https://github.com/CaoMeiYouRen/caomei-auth/commit/f69e00e))
* **admin:** 新增登录统计页面和 API 端点 ([fab4cf8](https://github.com/CaoMeiYouRen/caomei-auth/commit/fab4cf8))
* **admin:** 添加侧边栏收缩功能，优化导航项显示逻辑 ([9e550c8](https://github.com/CaoMeiYouRen/caomei-auth/commit/9e550c8))
* **admin:** 集成 primelocale 库并设置中文为默认语言 ([eb3d5ab](https://github.com/CaoMeiYouRen/caomei-auth/commit/eb3d5ab))
* **admin:** 集成图表组件并更新图表数据和配置 ([3527c2b](https://github.com/CaoMeiYouRen/caomei-auth/commit/3527c2b))
* **applications:** 添加应用状态管理功能，支持启用/禁用应用 ([748a99e](https://github.com/CaoMeiYouRen/caomei-auth/commit/748a99e))
* **auth:** 添加 JWKS 实体类并支持 JWT 认证 ([8073657](https://github.com/CaoMeiYouRen/caomei-auth/commit/8073657))
* **clarity:** 集成 Microsoft Clarity 行为分析工具，添加相关配置和使用说明 ([77a3fa9](https://github.com/CaoMeiYouRen/caomei-auth/commit/77a3fa9))
* **clients:** 替换 Chips 组件为 InputText，优化重定向 URL 和联系邮箱的输入处理 ([9d36e93](https://github.com/CaoMeiYouRen/caomei-auth/commit/9d36e93))
* **clients:** 添加 API 文档对话框，展示 OIDC 端点信息 ([f647622](https://github.com/CaoMeiYouRen/caomei-auth/commit/f647622))
* **developer:** 新增部署指南和常见问题文档 ([17cf492](https://github.com/CaoMeiYouRen/caomei-auth/commit/17cf492))
* **docs:** 新增 vitepress 文档支持 ([e1f8090](https://github.com/CaoMeiYouRen/caomei-auth/commit/e1f8090))
* **docs:** 更新 VitePress 配置，添加多语言支持和文档重定向 ([8eef51a](https://github.com/CaoMeiYouRen/caomei-auth/commit/8eef51a))
* **footer:** 添加个人中心、管理后台和忘记密码链接，基于用户会话状态显示 ([6164544](https://github.com/CaoMeiYouRen/caomei-auth/commit/6164544))
* **index:** 实现首页智能管理员角色同步机制，优化角色状态检查与同步逻辑 ([9c4de27](https://github.com/CaoMeiYouRen/caomei-auth/commit/9c4de27))
* **login:** 添加用户协议和隐私政策的同意提示 ([380427d](https://github.com/CaoMeiYouRen/caomei-auth/commit/380427d))
* **nav:** 在关于、隐私和条款页面添加返回首页按钮 ([5c46063](https://github.com/CaoMeiYouRen/caomei-auth/commit/5c46063))
* **register:** 添加用户协议和隐私政策的同意框及相关验证 ([8204efd](https://github.com/CaoMeiYouRen/caomei-auth/commit/8204efd))
* **sentry:** 添加 Sentry 错误监控集成 ([acc675a](https://github.com/CaoMeiYouRen/caomei-auth/commit/acc675a))
* **tracking:** 添加 Microsoft Clarity 用户行为追踪方案及相关页面追踪实现 ([fbd9277](https://github.com/CaoMeiYouRen/caomei-auth/commit/fbd9277))
* 在页脚和首页新增项目文档链接 ([b97e816](https://github.com/CaoMeiYouRen/caomei-auth/commit/b97e816))


### 🐛 Bug 修复

* **admin:** 优化用户操作按钮，增加角色和状态判断逻辑 ([27eaa0d](https://github.com/CaoMeiYouRen/caomei-auth/commit/27eaa0d))
* **admin:** 更新凭证图标和名称，修正为锁图标和密码登录 ([023b6f6](https://github.com/CaoMeiYouRen/caomei-auth/commit/023b6f6))
* **auth:** 更新用户信息声明，添加 sub 和 nickname 字段，并优化隐私处理 ([4ac79d7](https://github.com/CaoMeiYouRen/caomei-auth/commit/4ac79d7))
* **auth:** 添加 requirePKCE 配置选项以控制 PKCE 强制性 ([17fd80f](https://github.com/CaoMeiYouRen/caomei-auth/commit/17fd80f))
* **clients:** 更新 OAuth 2.0 兼容性提示，明确不支持的特性并优化表单说明 ([b49d01f](https://github.com/CaoMeiYouRen/caomei-auth/commit/b49d01f))
* **clients:** 添加提示信息说明 OAuth 2.0 特性支持情况，并优化样式 ([374173d](https://github.com/CaoMeiYouRen/caomei-auth/commit/374173d))
* **nuxt:** 添加 @hyperwatch/useragent 到构建转译列表 ([c6435d1](https://github.com/CaoMeiYouRen/caomei-auth/commit/c6435d1))
* **users:** 将“姓名”字段更改为“昵称”，以更好地反映用户信息； 更新用户信息中的用户名字段为显示昵称 ([a6827ce](https://github.com/CaoMeiYouRen/caomei-auth/commit/a6827ce))
* **validate:** 更新用户名验证逻辑，禁止手机号格式 ([079f384](https://github.com/CaoMeiYouRen/caomei-auth/commit/079f384))
* 添加邮件和上传文件的限流配置选项 ([5434017](https://github.com/CaoMeiYouRen/caomei-auth/commit/5434017))

# [1.1.0](https://github.com/CaoMeiYouRen/caomei-auth/compare/v1.0.0...v1.1.0) (2025-07-26)


### ♻ 代码重构

* **admin:** 重构应用列表加载逻辑，优化刷新处理函数 ([4f9acf9](https://github.com/CaoMeiYouRen/caomei-auth/commit/4f9acf9))
* **auth:** 优化权限检查逻辑，简化代码结构 ([813de65](https://github.com/CaoMeiYouRen/caomei-auth/commit/813de65))
* **auth:** 移除未使用的变量和注释，优化代码结构 ([3a48a74](https://github.com/CaoMeiYouRen/caomei-auth/commit/3a48a74))
* **db:** 提取实体数组为常量以简化数据源配置 ([4878fd7](https://github.com/CaoMeiYouRen/caomei-auth/commit/4878fd7))
* **entities:** 移除不必要的 @JoinColumn 装饰器，简化实体关系定义 ([06e26c3](https://github.com/CaoMeiYouRen/caomei-auth/commit/06e26c3))
* **profile:** 修改个人中心为个人资料，优化登出确认弹窗逻辑 ([a1a7324](https://github.com/CaoMeiYouRen/caomei-auth/commit/a1a7324))
* **session:** 注释掉模拟管理员的多对一关系定义，简化代码 ([8ba87f3](https://github.com/CaoMeiYouRen/caomei-auth/commit/8ba87f3))


### ✨ 新功能

* **admin:** 优化用户管理功能，增强角色设置和批量操作确认提示 ([f24faf8](https://github.com/CaoMeiYouRen/caomei-auth/commit/f24faf8))
* **admin:** 新增用户管理页面和用户代理解析功能 ([00d31fd](https://github.com/CaoMeiYouRen/caomei-auth/commit/00d31fd))
* **admin:** 更新手机号验证状态显示，增加手机号信息展示 ([8af6e2e](https://github.com/CaoMeiYouRen/caomei-auth/commit/8af6e2e))
* **admin:** 更新用户验证状态显示，增加手机验证标签和样式优化 ([a7a4343](https://github.com/CaoMeiYouRen/caomei-auth/commit/a7a4343))
* **admin:** 添加应用搜索和筛选功能，优化应用列表展示 ([7f55197](https://github.com/CaoMeiYouRen/caomei-auth/commit/7f55197))
* **admin:** 添加管理后台按钮，优化用户界面导航 ([b8da132](https://github.com/CaoMeiYouRen/caomei-auth/commit/b8da132))
* **admin:** 移除用户编辑功能，添加管理员角色禁用和删除提示 ([c934991](https://github.com/CaoMeiYouRen/caomei-auth/commit/c934991))
* **apple:** 添加 Apple 登录支持，更新环境变量和文档 ([e75652c](https://github.com/CaoMeiYouRen/caomei-auth/commit/e75652c))
* **auth:** 优化双因素认证界面，添加多种验证方式支持 ([8e943f8](https://github.com/CaoMeiYouRen/caomei-auth/commit/8e943f8))
* **auth:** 更新作用域支持，简化用户信息声明逻辑 ([a73db47](https://github.com/CaoMeiYouRen/caomei-auth/commit/a73db47))
* **auth:** 更新微信和抖音配置，调整环境变量名称 ([447dca2](https://github.com/CaoMeiYouRen/caomei-auth/commit/447dca2))
* **auth:** 更新抖音图标和提示信息，调整字体文件路径 ([7e578e3](https://github.com/CaoMeiYouRen/caomei-auth/commit/7e578e3))
* **auth:** 更新环境变量和生成器函数 ([5b1d07f](https://github.com/CaoMeiYouRen/caomei-auth/commit/5b1d07f))
* **auth:** 添加 OAuth2 相关路由限流配置，优化应用信息获取逻辑，重构授权中间件 ([6f10997](https://github.com/CaoMeiYouRen/caomei-auth/commit/6f10997))
* **auth:** 添加 OAuth 相关实体以支持 OAuth2 认证 ([951a1b8](https://github.com/CaoMeiYouRen/caomei-auth/commit/951a1b8))
* **auth:** 添加 OIDC 提供者支持，更新认证配置以包含 OIDC 插件 ([1bfad8e](https://github.com/CaoMeiYouRen/caomei-auth/commit/1bfad8e))
* **auth:** 添加两因素认证支持，更新环境变量配置，优化安全页面 ([20b5979](https://github.com/CaoMeiYouRen/caomei-auth/commit/20b5979))
* **auth:** 添加双因素认证对话框和验证逻辑 ([267f3be](https://github.com/CaoMeiYouRen/caomei-auth/commit/267f3be))
* **auth:** 添加微信登录支持，更新环境变量和文档 ([d7c76db](https://github.com/CaoMeiYouRen/caomei-auth/commit/d7c76db))
* **auth:** 添加抖音登录支持，更新环境变量和文档 ([d257db1](https://github.com/CaoMeiYouRen/caomei-auth/commit/d257db1))
* **auth:** 添加自定义作用域支持，优化用户信息声明逻辑; 增强 OAuth 授权请求调试信息，优化白名单路径处理 ([77443c0](https://github.com/CaoMeiYouRen/caomei-auth/commit/77443c0))
* **auth:** 调整验证码有效期为 30 秒，并更新邮件内容提示；优化发送短信验证码的参数 ([0f68fbd](https://github.com/CaoMeiYouRen/caomei-auth/commit/0f68fbd))
* **database:** 添加数据库关系优化文档及实体关系定义 ([7c213d7](https://github.com/CaoMeiYouRen/caomei-auth/commit/7c213d7))
* **footer:** 新增应用页脚组件，整合版权和链接信息 ([26d2ad2](https://github.com/CaoMeiYouRen/caomei-auth/commit/26d2ad2))
* **oauth:** 优化授权应用加载逻辑，使用 useFetch 替代传统方法 ([3095a83](https://github.com/CaoMeiYouRen/caomei-auth/commit/3095a83))
* **oauth:** 增强应用创建表单，添加字段验证和提示信息 ([cf882cd](https://github.com/CaoMeiYouRen/caomei-auth/commit/cf882cd))
* **oauth:** 强制更新应用列表响应式数据，优化应用创建逻辑 ([b1368f1](https://github.com/CaoMeiYouRen/caomei-auth/commit/b1368f1))
* **oauth:** 扩展 OAuth 应用实体字段 ([108e645](https://github.com/CaoMeiYouRen/caomei-auth/commit/108e645))
* **oauth:** 更新应用管理接口，支持编辑应用描述和其他字段，优化重定向 URI 验证 ([7da1087](https://github.com/CaoMeiYouRen/caomei-auth/commit/7da1087))
* **oauth:** 更新应用编辑和删除逻辑，增强错误处理 ([2669b2b](https://github.com/CaoMeiYouRen/caomei-auth/commit/2669b2b))
* **oauth:** 添加 OAuth 应用管理和详情接口，优化管理员权限检查 ([ae4f6e9](https://github.com/CaoMeiYouRen/caomei-auth/commit/ae4f6e9))
* **oauth:** 添加 OAuth2 应用管理和授权页面，更新相关 API 处理逻辑 ([27834fd](https://github.com/CaoMeiYouRen/caomei-auth/commit/27834fd))
* **oauth:** 添加加载和错误状态处理，优化同意页面用户体验 ([6122b66](https://github.com/CaoMeiYouRen/caomei-auth/commit/6122b66))
* **oauth:** 添加动态生成客户端 ID 和密钥的功能 ([dc335f6](https://github.com/CaoMeiYouRen/caomei-auth/commit/dc335f6))
* **oauth:** 添加应用描述字段，支持动态客户端注册，优化应用创建和获取逻辑 ([ba67af9](https://github.com/CaoMeiYouRen/caomei-auth/commit/ba67af9))
* **oauth:** 添加应用管理的增删改查接口，重构权限检查逻辑 ([ccef7b8](https://github.com/CaoMeiYouRen/caomei-auth/commit/ccef7b8))
* **oauth:** 添加授权应用管理页面及相关 API 支持 ([5ca065d](https://github.com/CaoMeiYouRen/caomei-auth/commit/5ca065d))
* **oauth:** 添加服务条款和隐私政策链接，优化法律信息展示 ([8d4d941](https://github.com/CaoMeiYouRen/caomei-auth/commit/8d4d941))
* **oauth:** 添加返回个人中心按钮，调整按钮样式和布局 ([3c59d8b](https://github.com/CaoMeiYouRen/caomei-auth/commit/3c59d8b))
* **oauth:** 简化授权成功提示逻辑，优化用户反馈体验 ([ca78e9f](https://github.com/CaoMeiYouRen/caomei-auth/commit/ca78e9f))
* **profile:** 添加返回个人中心按钮，调整个人资料页面布局 ([0868d78](https://github.com/CaoMeiYouRen/caomei-auth/commit/0868d78))
* **security:** 添加双因素认证功能，优化安全页面和相关逻辑 ([7986c6e](https://github.com/CaoMeiYouRen/caomei-auth/commit/7986c6e))
* **social:** 为社交登录提供者添加颜色属性，优化按钮样式 ([1c567ac](https://github.com/CaoMeiYouRen/caomei-auth/commit/1c567ac))
* **social:** 添加社交登录提供商启用状态，优化登录和绑定逻辑 ([3dbbb7b](https://github.com/CaoMeiYouRen/caomei-auth/commit/3dbbb7b))
* **twitter:** 添加 Twitter 登录支持，更新环境变量和文档 ([e4829ee](https://github.com/CaoMeiYouRen/caomei-auth/commit/e4829ee))


### 🐛 Bug 修复

* **admin:** 修正禁用到期时间格式化逻辑，移除不必要的乘法运算 ([b184870](https://github.com/CaoMeiYouRen/caomei-auth/commit/b184870))
* **auth:** 更新 Apple 和微信登录配置，调整相关注释 ([65f97c7](https://github.com/CaoMeiYouRen/caomei-auth/commit/65f97c7))
* **env:** 修正机器 ID 在客户端环境下的默认值 ([fe3ad0b](https://github.com/CaoMeiYouRen/caomei-auth/commit/fe3ad0b))
* **login:** 添加社交登录提示，改善用户体验 ([180e030](https://github.com/CaoMeiYouRen/caomei-auth/commit/180e030))
* **phone:** 修正验证码有效时间参数描述，确保默认值为秒并正确计算分钟 ([45ed15d](https://github.com/CaoMeiYouRen/caomei-auth/commit/45ed15d)), closes [#6](https://github.com/CaoMeiYouRen/caomei-auth/issues/6)

# 1.0.0 (2025-07-19)


### ♻ 代码重构

* **auth:** 迁移电话功能开关到运行时配置 ([3e1ccd6](https://github.com/CaoMeiYouRen/caomei-auth/commit/3e1ccd6))
* **auth:** 重构环境变量配置 ([d647543](https://github.com/CaoMeiYouRen/caomei-auth/commit/d647543))
* **components:** 移除未使用的 vue 导入 ([871b8d0](https://github.com/CaoMeiYouRen/caomei-auth/commit/871b8d0))
* **config:** 将环境变量前缀从 VITE 改为 NUXT_PUBLIC ([b54520d](https://github.com/CaoMeiYouRen/caomei-auth/commit/b54520d))
* **config:** 移除社交登录配置项 ([6f5b8c3](https://github.com/CaoMeiYouRen/caomei-auth/commit/6f5b8c3))
* **config:** 迁移环境变量到运行时配置 ([e8c1ca1](https://github.com/CaoMeiYouRen/caomei-auth/commit/e8c1ca1))
* **entities:** 使用自定义装饰器重构实体类字段定义 ([60bd6a3](https://github.com/CaoMeiYouRen/caomei-auth/commit/60bd6a3))
* **env:** 统一环境变量配置，简化代码结构 ([83c04e8](https://github.com/CaoMeiYouRen/caomei-auth/commit/83c04e8))
* **forgot-password:** 重构忘记密码页面逻辑 ([99db724](https://github.com/CaoMeiYouRen/caomei-auth/commit/99db724))
* **forgot-password:** 重构找回密码页面模式切换逻辑 ([7933ec3](https://github.com/CaoMeiYouRen/caomei-auth/commit/7933ec3))
* **layout:** 调整底部链接布局和样式 ([08426bd](https://github.com/CaoMeiYouRen/caomei-auth/commit/08426bd))
* **login:** 重构登录页面状态管理 ([a8108d3](https://github.com/CaoMeiYouRen/caomei-auth/commit/a8108d3))
* **profile:** 优化用户信息获取逻辑 ([a3462d9](https://github.com/CaoMeiYouRen/caomei-auth/commit/a3462d9))
* **profile:** 重构用户资料表单数据绑定方式 ([761af79](https://github.com/CaoMeiYouRen/caomei-auth/commit/761af79))
* **register:** 清理注册页面冗余注释 ([dadeae6](https://github.com/CaoMeiYouRen/caomei-auth/commit/dadeae6))
* **register:** 重构注册页面表单切换逻辑 ([2614db1](https://github.com/CaoMeiYouRen/caomei-auth/commit/2614db1))
* **register:** 重构注册页面逻辑和状态管理 ([ed09e5a](https://github.com/CaoMeiYouRen/caomei-auth/commit/ed09e5a))
* **snowflake:** 优化雪花算法机器 ID 生成方式 ([b4790dc](https://github.com/CaoMeiYouRen/caomei-auth/commit/b4790dc))


### ✨ 新功能

* **assets:** 新增 iconfont 字体图标资源 ([fb50a98](https://github.com/CaoMeiYouRen/caomei-auth/commit/fb50a98))
* **auth:** 为登录、注册和忘记密码页面添加模式参数传递 ([25bce0a](https://github.com/CaoMeiYouRen/caomei-auth/commit/25bce0a))
* **auth:** 优化认证模块的限流配置 ([132db51](https://github.com/CaoMeiYouRen/caomei-auth/commit/132db51))
* **auth:** 优化认证模块配置和限流逻辑 ([9996cbc](https://github.com/CaoMeiYouRen/caomei-auth/commit/9996cbc))
* **auth:** 增加验证码全局限流功能；重构存储模块实现 ([4022cac](https://github.com/CaoMeiYouRen/caomei-auth/commit/4022cac))
* **auth:** 增强认证模块功能 ([ef20b10](https://github.com/CaoMeiYouRen/caomei-auth/commit/ef20b10))
* **auth:** 增强认证模块功能并优化验证逻辑 ([74534b3](https://github.com/CaoMeiYouRen/caomei-auth/commit/74534b3))
* **auth:** 新增 Discord 登录支持 ([c2beb36](https://github.com/CaoMeiYouRen/caomei-auth/commit/c2beb36))
* **auth:** 新增会话存储配置选项 ([27babce](https://github.com/CaoMeiYouRen/caomei-auth/commit/27babce))
* **auth:** 新增修改密码功能页面 ([f5d4508](https://github.com/CaoMeiYouRen/caomei-auth/commit/f5d4508))
* **auth:** 新增全局认证中间件和公共路径配置 ([c92561b](https://github.com/CaoMeiYouRen/caomei-auth/commit/c92561b))
* **auth:** 新增匿名登录功能并优化用户界面 ([f600c4d](https://github.com/CaoMeiYouRen/caomei-auth/commit/f600c4d))
* **auth:** 添加 Microsoft 登录支持; 添加手机号国际化格式化功能 ([26e4353](https://github.com/CaoMeiYouRen/caomei-auth/commit/26e4353))
* **auth:** 添加 API 认证中间件例外规则 ([c636a56](https://github.com/CaoMeiYouRen/caomei-auth/commit/c636a56))
* **auth:** 添加 Microsoft 登录支持和多项认证优化 ([36b3ce3](https://github.com/CaoMeiYouRen/caomei-auth/commit/36b3ce3))
* **auth:** 添加 QQ 登录 tokenUrlParams 参数支持 ([72beef7](https://github.com/CaoMeiYouRen/caomei-auth/commit/72beef7))
* **auth:** 添加 QQ 登录 unionID 支持 ([bb5af4d](https://github.com/CaoMeiYouRen/caomei-auth/commit/bb5af4d))
* **auth:** 添加 QQ 登录支持 ([9651086](https://github.com/CaoMeiYouRen/caomei-auth/commit/9651086))
* **auth:** 添加会话 cookie 缓存配置 ([1723d30](https://github.com/CaoMeiYouRen/caomei-auth/commit/1723d30))
* **auth:** 添加完整的认证系统实现 ([fa57c78](https://github.com/CaoMeiYouRen/caomei-auth/commit/fa57c78))
* **auth:** 添加密码强度验证功能 ([9c73693](https://github.com/CaoMeiYouRen/caomei-auth/commit/9c73693))
* **auth:** 添加微博 OAuth2 登录支持 ([e2067c8](https://github.com/CaoMeiYouRen/caomei-auth/commit/e2067c8))
* **auth:** 添加微博 OAuth2 重定向 URI 支持和开发环境配置 ([930c89a](https://github.com/CaoMeiYouRen/caomei-auth/commit/930c89a))
* **auth:** 添加手机号密码重置功能 ([8dd407f](https://github.com/CaoMeiYouRen/caomei-auth/commit/8dd407f))
* **auth:** 添加社交登录功能支持 ([32e2386](https://github.com/CaoMeiYouRen/caomei-auth/commit/32e2386))
* **auth:** 添加社交登录配置和通用登录方法 ([0c8edc9](https://github.com/CaoMeiYouRen/caomei-auth/commit/0c8edc9))
* **auth:** 添加账户关联功能支持 ([2792c56](https://github.com/CaoMeiYouRen/caomei-auth/commit/2792c56))
* **auth:** 迁移环境变量配置并优化文件上传功能 ([c2916aa](https://github.com/CaoMeiYouRen/caomei-auth/commit/c2916aa))
* **auth:** 重构社交登录提供者获取方式并添加 API 请求频率限制 ([6613657](https://github.com/CaoMeiYouRen/caomei-auth/commit/6613657))
* **change-password:** 为密码修改页面添加工具提示 ([806e726](https://github.com/CaoMeiYouRen/caomei-auth/commit/806e726))
* **database:** 新增 PostgreSQL 和 SQLite 数据库表结构 ([cd1ff3d](https://github.com/CaoMeiYouRen/caomei-auth/commit/cd1ff3d))
* **database:** 添加数据库类型支持优化 ([ef090d8](https://github.com/CaoMeiYouRen/caomei-auth/commit/ef090d8))
* **database:** 添加数据库迁移配置和初始化脚本 ([321afb1](https://github.com/CaoMeiYouRen/caomei-auth/commit/321afb1))
* **database:** 重构数据库连接和存储系统 ([7fc46c8](https://github.com/CaoMeiYouRen/caomei-auth/commit/7fc46c8))
* **decorators:** 新增装饰器工具函数和自定义列装饰器 ([03e9a2a](https://github.com/CaoMeiYouRen/caomei-auth/commit/03e9a2a))
* **env:** 添加短信功能启用状态的环境变量支持 ([6d3d909](https://github.com/CaoMeiYouRen/caomei-auth/commit/6d3d909))
* **env:** 添加联系邮箱配置 ([484b508](https://github.com/CaoMeiYouRen/caomei-auth/commit/484b508))
* **file:** 添加上传文件用户级限制 ([8f0fb28](https://github.com/CaoMeiYouRen/caomei-auth/commit/8f0fb28))
* **forgot-password:** 为表单字段添加工具提示说明 ([5a5a85f](https://github.com/CaoMeiYouRen/caomei-auth/commit/5a5a85f))
* **layout:** 添加备案号显示并优化页脚链接 ([0b36b3d](https://github.com/CaoMeiYouRen/caomei-auth/commit/0b36b3d))
* **login:** 优化社交登录提示信息并添加登出功能 ([1fb65a4](https://github.com/CaoMeiYouRen/caomei-auth/commit/1fb65a4))
* **login:** 新增匿名登录功能 ([2147bf0](https://github.com/CaoMeiYouRen/caomei-auth/commit/2147bf0))
* **login:** 重构登录页面逻辑并添加认证客户端集成 ([ca59893](https://github.com/CaoMeiYouRen/caomei-auth/commit/ca59893))
* **pages:** 新增隐私政策和服务条款页面 ([57dfe04](https://github.com/CaoMeiYouRen/caomei-auth/commit/57dfe04))
* **phone-input:** 新增手机号输入组件 ([cc9cf72](https://github.com/CaoMeiYouRen/caomei-auth/commit/cc9cf72))
* **phone:** 新增手机号区域代码自动获取功能 ([c6817a6](https://github.com/CaoMeiYouRen/caomei-auth/commit/c6817a6))
* **phone:** 新增短信验证码发送功能 ([632701b](https://github.com/CaoMeiYouRen/caomei-auth/commit/632701b))
* **phone:** 添加短信功能支持 ([94ca25d](https://github.com/CaoMeiYouRen/caomei-auth/commit/94ca25d))
* **profile:** 优化用户个人资料页面的交互提示 ([1c62121](https://github.com/CaoMeiYouRen/caomei-auth/commit/1c62121))
* **profile:** 优化用户名设置交互 ([8aee7f5](https://github.com/CaoMeiYouRen/caomei-auth/commit/8aee7f5))
* **profile:** 优化用户头像组件功能 ([237b1a1](https://github.com/CaoMeiYouRen/caomei-auth/commit/237b1a1))
* **profile:** 优化用户资料页面提示信息 ([6a1f25b](https://github.com/CaoMeiYouRen/caomei-auth/commit/6a1f25b))
* **profile:** 优化第三方账号绑定界面和功能 ([cf64e31](https://github.com/CaoMeiYouRen/caomei-auth/commit/cf64e31))
* **profile:** 优化邮箱验证状态显示逻辑 ([c091302](https://github.com/CaoMeiYouRen/caomei-auth/commit/c091302))
* **profile:** 完善个人中心页面功能 ([f4b12e1](https://github.com/CaoMeiYouRen/caomei-auth/commit/f4b12e1))
* **profile:** 完善用户资料绑定功能 ([bdaabac](https://github.com/CaoMeiYouRen/caomei-auth/commit/bdaabac))
* **profile:** 添加取消按钮的严重性属性 ([6bbb532](https://github.com/CaoMeiYouRen/caomei-auth/commit/6bbb532))
* **profile:** 添加头像上传功能 ([1b3b54a](https://github.com/CaoMeiYouRen/caomei-auth/commit/1b3b54a))
* **profile:** 添加头像上传功能 ([ae2b650](https://github.com/CaoMeiYouRen/caomei-auth/commit/ae2b650))
* **profile:** 添加昵称验证功能 ([012f506](https://github.com/CaoMeiYouRen/caomei-auth/commit/012f506))
* **profile:** 添加用户 ID 显示和样式优化 ([4ffd352](https://github.com/CaoMeiYouRen/caomei-auth/commit/4ffd352))
* **profile:** 添加用户名设置功能 ([2e38c54](https://github.com/CaoMeiYouRen/caomei-auth/commit/2e38c54))
* **profile:** 添加第三方账号解绑确认对话框和工具提示 ([c78be99](https://github.com/CaoMeiYouRen/caomei-auth/commit/c78be99))
* **register:** 为表单字段添加提示文本 ([2250fc7](https://github.com/CaoMeiYouRen/caomei-auth/commit/2250fc7))
* **register:** 使用 Message 组件替换错误提示 ([084bbab](https://github.com/CaoMeiYouRen/caomei-auth/commit/084bbab))
* **register:** 添加邮箱和手机号双模式注册功能 ([7900c18](https://github.com/CaoMeiYouRen/caomei-auth/commit/7900c18))
* **register:** 重构注册页面表单验证逻辑 ([762655f](https://github.com/CaoMeiYouRen/caomei-auth/commit/762655f))
* **register:** 重构注册页面逻辑并添加新功能 ([08a460c](https://github.com/CaoMeiYouRen/caomei-auth/commit/08a460c))
* **security:** 增强会话管理界面功能 ([e336f69](https://github.com/CaoMeiYouRen/caomei-auth/commit/e336f69))
* **security:** 新增会话管理功能 ([be06a25](https://github.com/CaoMeiYouRen/caomei-auth/commit/be06a25))
* **security:** 添加会话撤销确认对话框功能 ([b838a5f](https://github.com/CaoMeiYouRen/caomei-auth/commit/b838a5f))
* **storage:** 新增文件存储功能支持 S3 和 Vercel Blob ([c2c2019](https://github.com/CaoMeiYouRen/caomei-auth/commit/c2c2019))
* **verification:** 增加单用户验证码发送限制 ([073c7e1](https://github.com/CaoMeiYouRen/caomei-auth/commit/073c7e1))
* 优化 SendCodeButton 组件，调整按钮样式和重置逻辑，提升用户体验 ([9280d95](https://github.com/CaoMeiYouRen/caomei-auth/commit/9280d95))
* 优化登录按钮样式 ([d99c8a5](https://github.com/CaoMeiYouRen/caomei-auth/commit/d99c8a5))
* 优化登录按钮组样式，使用 ButtonGroup 组件，添加图标支持 ([474aaec](https://github.com/CaoMeiYouRen/caomei-auth/commit/474aaec))
* 优化登录验证逻辑，添加密码验证，调整样式 ([dcf28c3](https://github.com/CaoMeiYouRen/caomei-auth/commit/dcf28c3))
* 优化默认布局，调整页脚内容和链接，提升可读性和用户体验 ([8d5c8ce](https://github.com/CaoMeiYouRen/caomei-auth/commit/8d5c8ce))
* 在个人中心和账号安全设置页面添加导航按钮，提升用户体验 ([8a54de2](https://github.com/CaoMeiYouRen/caomei-auth/commit/8a54de2))
* 在主页面添加 Toast 组件，优化用户体验 ([0ceed2b](https://github.com/CaoMeiYouRen/caomei-auth/commit/0ceed2b))
* 在登录页面添加“忘记密码？”链接，方便用户重置密码 ([3e8087c](https://github.com/CaoMeiYouRen/caomei-auth/commit/3e8087c))
* 更新 Nuxt 配置，修改 PrimeVue 主题为 Lara，调整图标为 Material Design Icons ([2158eb9](https://github.com/CaoMeiYouRen/caomei-auth/commit/2158eb9))
* 更新登录页面样式，确保容器高度为 100vh，优化布局 ([81d38d8](https://github.com/CaoMeiYouRen/caomei-auth/commit/81d38d8))
* 更新记住我复选框，添加二进制模式支持 ([2e0ca56](https://github.com/CaoMeiYouRen/caomei-auth/commit/2e0ca56))
* 更新页面样式，统一背景色，提升视觉一致性 ([512b498](https://github.com/CaoMeiYouRen/caomei-auth/commit/512b498))
* 添加 AuthLeft 组件，重构多个页面以统一登录界面样式和结构 ([89108e7](https://github.com/CaoMeiYouRen/caomei-auth/commit/89108e7))
* 添加 normalize.css 以统一样式，注释掉登录页面最小高度 ([97c18f4](https://github.com/CaoMeiYouRen/caomei-auth/commit/97c18f4))
* 添加 PrimeVue Toast 主题自定义样式，提升用户通知体验 ([43fd7d4](https://github.com/CaoMeiYouRen/caomei-auth/commit/43fd7d4))
* 添加 PrimeVue 组件和主题支持，更新 Nuxt 配置 ([abe11ab](https://github.com/CaoMeiYouRen/caomei-auth/commit/abe11ab))
* 添加 SendCodeButton 组件，简化验证码发送逻辑，提升用户体验 ([bfbd219](https://github.com/CaoMeiYouRen/caomei-auth/commit/bfbd219))
* 添加个人中心页面，支持用户信息管理和邮箱、手机号绑定功能 ([43be25a](https://github.com/CaoMeiYouRen/caomei-auth/commit/43be25a))
* 添加主题色变量，优化样式文件结构 ([c377007](https://github.com/CaoMeiYouRen/caomei-auth/commit/c377007))
* 添加注册页面，支持用户信息填写和验证功能 ([3ca5500](https://github.com/CaoMeiYouRen/caomei-auth/commit/3ca5500))
* 添加登录页面，支持用户名、邮箱和手机号登录，集成社交登录功能 ([bf83f44](https://github.com/CaoMeiYouRen/caomei-auth/commit/bf83f44))
* 添加登录页面和主题色配置，集成 PrimeVue 主题色调色板 ([db8bc38](https://github.com/CaoMeiYouRen/caomei-auth/commit/db8bc38))
* 添加账号安全设置页面，支持多因子认证、登录日志和设备管理功能 ([f4b6f8d](https://github.com/CaoMeiYouRen/caomei-auth/commit/f4b6f8d))
* 添加邮箱和手机号验证码登录功能，优化登录表单验证逻辑 ([c0cbeb8](https://github.com/CaoMeiYouRen/caomei-auth/commit/c0cbeb8))
* 添加错误消息样式，调整错误色变量，提升表单反馈效果 ([6410b27](https://github.com/CaoMeiYouRen/caomei-auth/commit/6410b27))
* 添加错误页面组件，提供统一的错误信息展示和用户操作选项 ([cffd2e4](https://github.com/CaoMeiYouRen/caomei-auth/commit/cffd2e4))
* 添加验证码验证页面，支持邮箱和手机号的验证码发送与验证功能 ([c34d839](https://github.com/CaoMeiYouRen/caomei-auth/commit/c34d839))
* 移除登录表单，简化登录演示页面，调整按钮功能 ([3ea525e](https://github.com/CaoMeiYouRen/caomei-auth/commit/3ea525e))
* 重构布局，添加默认布局组件，优化页面结构和样式 ([ce8cd80](https://github.com/CaoMeiYouRen/caomei-auth/commit/ce8cd80))
* 重构认证相关页面，统一样式和结构，提升代码可维护性 ([3a9361e](https://github.com/CaoMeiYouRen/caomei-auth/commit/3a9361e))
* 重构验证码发送逻辑，提取通用验证函数，优化代码结构 ([9884938](https://github.com/CaoMeiYouRen/caomei-auth/commit/9884938))


### 🐛 Bug 修复

* **auth:** 优化临时邮箱生成逻辑 ([e15a9c2](https://github.com/CaoMeiYouRen/caomei-auth/commit/e15a9c2))
* **auth:** 优化会话处理逻辑并修复用户数据获取问题 ([36e280c](https://github.com/CaoMeiYouRen/caomei-auth/commit/36e280c))
* **auth:** 优化认证配置和用户界面显示 ([7543c52](https://github.com/CaoMeiYouRen/caomei-auth/commit/7543c52))
* **auth:** 修正微博登录图标引用及第三方登录绑定逻辑 ([f5e3c69](https://github.com/CaoMeiYouRen/caomei-auth/commit/f5e3c69))
* **auth:** 更新认证配置和环境变量 ([c9d650e](https://github.com/CaoMeiYouRen/caomei-auth/commit/c9d650e))
* **auth:** 添加认证配置选项 ([adf87b2](https://github.com/CaoMeiYouRen/caomei-auth/commit/adf87b2))
* **auth:** 移除调试日志并调整账号 ID 显示长度 ([9e2900f](https://github.com/CaoMeiYouRen/caomei-auth/commit/9e2900f))
* **auth:** 统一错误提示显示时间 ([2e9fb65](https://github.com/CaoMeiYouRen/caomei-auth/commit/2e9fb65))
* **config:** 更新电话功能启用状态的环境变量处理逻辑 ([bdca663](https://github.com/CaoMeiYouRen/caomei-auth/commit/bdca663))
* **config:** 迁移环境变量到 Vite 配置 ([422c6e4](https://github.com/CaoMeiYouRen/caomei-auth/commit/422c6e4))
* **env:** 更新环境变量示例文件 ([5f48e61](https://github.com/CaoMeiYouRen/caomei-auth/commit/5f48e61))
* **env:** 更新环境变量配置和类型定义 ([e30f066](https://github.com/CaoMeiYouRen/caomei-auth/commit/e30f066))
* **layout:** 修复主页链接和登录页条件渲染问题 ([264383a](https://github.com/CaoMeiYouRen/caomei-auth/commit/264383a))
* **login:** 修复社交登录按钮样式问题 ([53e1095](https://github.com/CaoMeiYouRen/caomei-auth/commit/53e1095))
* **login:** 添加移动端响应式样式 ([c43de35](https://github.com/CaoMeiYouRen/caomei-auth/commit/c43de35))
* **profile:** 优化社交登录提供者获取方式 ([9d234a3](https://github.com/CaoMeiYouRen/caomei-auth/commit/9d234a3))
* **profile:** 修复用户名显示问题 ([765e4aa](https://github.com/CaoMeiYouRen/caomei-auth/commit/765e4aa))
* **profile:** 修复用户资料相关问题和代码格式 ([8022373](https://github.com/CaoMeiYouRen/caomei-auth/commit/8022373))
* **profile:** 调整错误提示显示时间和样式优化 ([579e8ff](https://github.com/CaoMeiYouRen/caomei-auth/commit/579e8ff))
* **storage:** 修正 S3 客户端端点配置问题 ([d132a74](https://github.com/CaoMeiYouRen/caomei-auth/commit/d132a74))
* **validate:** 优化验证工具导入方式 ([8659209](https://github.com/CaoMeiYouRen/caomei-auth/commit/8659209))
* 修复 Toast 组件层级错误 ([f6d1755](https://github.com/CaoMeiYouRen/caomei-auth/commit/f6d1755))
* 更新 Nuxt 配置，设置应用标题和语言属性，移除无用的 favicon 文件 ([44e105d](https://github.com/CaoMeiYouRen/caomei-auth/commit/44e105d))
