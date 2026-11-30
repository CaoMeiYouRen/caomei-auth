# 项目架构

草梅 Auth 采用现代化的全栈架构，基于 Nuxt.js 构建，提供完整的认证和用户管理解决方案。

## 技术栈

### 前端技术栈

- **Vue.js 3**: 渐进式 JavaScript 框架，使用 Composition API
- **Nuxt.js 3**: 基于 Vue.js 的全栈框架，提供 SSR、SSG 等功能
- **TypeScript**: 静态类型检查，提升代码质量和开发体验
- **SCSS**: CSS 预处理器，支持变量、嵌套等高级功能
- **Pinia**: Vue 状态管理库，替代 Vuex

### 后端技术栈

- **Nitro**: Nuxt.js 的服务器引擎，提供快速的服务端渲染
- **H3**: 轻量级、高性能的 HTTP 框架
- **TypeORM**: 强大的 ORM 框架，支持多种数据库
- **Better-Auth**: 现代化的认证库，支持多种认证方式

### 数据库支持

- **PostgreSQL**: 推荐的生产环境数据库
- **MySQL**: 广泛使用的关系型数据库
- **SQLite**: 轻量级数据库，适合开发和小型部署

### 部署和运维

- **Docker**: 容器化部署
- **Vercel**: 无服务器部署平台
- **Cloudflare Workers**: 边缘计算平台
- **传统 VPS**: Node.js 服务器部署

## 系统架构图

```mermaid
graph TB
    Client[客户端浏览器] --> LB[负载均衡器]
    LB --> App1[应用实例 1]
    LB --> App2[应用实例 2]
    LB --> App3[应用实例 N]
    
    App1 --> DB[(数据库)]
    App2 --> DB
    App3 --> DB
    
    App1 --> Redis[(Redis 缓存)]
    App2 --> Redis
    App3 --> Redis
    
    App1 --> Storage[文件存储]
    App2 --> Storage
    App3 --> Storage
    
    App1 --> Email[邮件服务]
    App2 --> Email
    App3 --> Email
    
    App1 --> SMS[短信服务]
    App2 --> SMS
    App3 --> SMS
    
    subgraph "第三方服务"
        Social[社交登录提供商]
        Monitor[监控服务]
        CDN[CDN 服务]
    end
    
    App1 --> Social
    App1 --> Monitor
    Client --> CDN
```

## 项目结构

### 目录结构

```
caomei-auth/
├── .nuxt/                  # Nuxt 构建输出
├── .output/               # 生产构建输出
├── components/            # Vue 组件
│   ├── auth-left.vue     # 认证页面左侧组件
│   ├── phone-input.vue   # 手机号输入组件
│   └── send-code-button.vue # 发送验证码按钮
├── composables/           # 组合式函数
│   └── use-clarity.ts    # Clarity 分析集成
├── layouts/               # 页面布局
│   ├── admin.vue         # 管理员布局
│   └── default.vue       # 默认布局
├── middleware/            # 中间件
│   └── auth.global.ts    # 全局认证中间件
├── pages/                 # 页面组件
│   ├── index.vue         # 首页
│   ├── login.vue         # 登录页
│   ├── register.vue      # 注册页
│   └── admin/            # 管理员页面
├── plugins/               # 插件
│   ├── clarity.client.ts # Clarity 客户端插件
│   └── sentry.ts         # Sentry 错误监控
├── server/                # 服务端代码
│   ├── api/              # API 路由
│   ├── database/         # 数据库配置
│   ├── entities/         # 数据实体
│   ├── middleware/       # 服务端中间件
│   └── utils/            # 服务端工具
├── styles/                # 样式文件
├── types/                 # TypeScript 类型定义
└── utils/                 # 客户端工具函数
```

### 核心模块

#### 1. 认证与会话（better-auth）

登录、注册、会话、社交登录、两步验证、管理员用户管理与 OAuth/OIDC 端点统一由 `server/api/auth/[...all].ts` 转发给 better-auth，不在 `server/api` 下逐条手写：

```typescript
// server/api/auth/[...all].ts
export default defineEventHandler((event) => {
    // 兼容旧版 .well-known 路径后，其余请求全部交给 better-auth
    return auth.handler(toWebRequest(event))
})
```

实际端点位于 `/api/auth/*`，例如 `POST /api/auth/sign-in/email`、`GET /api/auth/get-session`、`POST /api/auth/update-user`。

#### 2. 用户资料与安全设置

用户资料由 better-auth 的 `/api/auth/update-user` 与会话端点维护；本项目补充自助安全设置与改绑确认端点：

```typescript
// server/api/security/
├── change-email.post.ts          # 发起改邮箱
├── bind-phone.post.ts            # 绑定 / 换绑手机号
├── password/self-service.post.ts # 自助修改密码
├── two-factor/                   # 两步验证开关与 OTP
├── recovery-codes/               # 恢复码
├── trusted-devices/              # 可信设备
└── email/change-with-proof/      # 带凭证的邮箱改绑流程

// server/api/channel-change/
└── [id].get.ts / [id].post.ts    # 改绑确认页与验证码确认
```

#### 3. OAuth / OIDC 模块

```typescript
// server/api/oauth/
├── client/[id].get.ts       # 公开的 OAuth 客户端信息
├── consents.get.ts          # 当前用户已授权的应用
└── revoke-consent.post.ts   # 撤销授权

// server/api/oauth-entry/
├── login.get.ts             # 授权登录入口
└── consent.get.ts           # 授权同意页

// server/routes/.well-known/
├── openid-configuration.get.ts
└── oauth-authorization-server.get.ts
```

#### 4. 管理员模块（Admin）

```typescript
// server/api/admin/
├── login-events/            # 登录事件与统计
├── logs/                    # 会话日志与统计
├── oauth/applications/      # OAuth 应用管理
├── registration/rules/      # 注册规则
├── sso/                     # SSO 提供商与安全排查
├── sync-admin-role.post.ts  # 管理员角色同步
└── users/[id]/              # 改绑、撤销会话、可信设备
```

所有 `server/api/admin/*` 端点都通过 `checkAdmin` 校验管理员角色（`sync-admin-role` 在 handler 内做等价校验）。

## 数据流架构

### 1. 用户认证流程

```mermaid
sequenceDiagram
    participant Client as 客户端
    participant Server as 服务器
    participant DB as 数据库
    participant Email as 邮件服务
    
    Client->>Server: 提交登录表单
    Server->>DB: 查询用户信息
    DB->>Server: 返回用户数据
    Server->>Server: 验证密码
    Server->>DB: 创建会话
    Server->>Client: 返回认证结果
    
    Note over Client,Email: 邮箱验证码登录
    Client->>Server: 请求邮箱验证码
    Server->>Email: 发送验证码邮件
    Client->>Server: 提交验证码
    Server->>Server: 验证验证码
    Server->>DB: 创建或更新用户
    Server->>Client: 返回认证结果
```

### 2. OAuth 授权流程

```mermaid
sequenceDiagram
    participant User as 用户
    participant Client as 客户端应用
    participant Auth as 认证服务器
    participant Resource as 资源服务器
    
    User->>Client: 访问受保护资源
    Client->>Auth: 重定向到授权端点
    User->>Auth: 登录并确认授权
    Auth->>Client: 返回授权码
    Client->>Auth: 使用授权码请求访问令牌
    Auth->>Client: 返回访问令牌
    Client->>Resource: 使用访问令牌访问资源
    Resource->>Client: 返回用户数据
```

## 安全架构

### 1. 认证安全

- **密码加密**: 使用 bcrypt 进行密码哈希
- **JWT 令牌**: 使用 JWT 进行会话管理
- **CSRF 保护**: 防止跨站请求伪造攻击
- **速率限制**: 防止暴力破解和 DDoS 攻击
- **第三方插件端点**: 上游认证插件的管理端点默认只校验登录态，必须显式关闭或追加管理员校验（见 [安全规范 - 第三方认证插件端点](../standards/security.md#11-第三方认证插件端点-third-party-auth-plugin-endpoints)）

### 2. 数据安全

- **输入验证**: 所有输入数据都经过严格验证
- **SQL 注入防护**: 使用 ORM 参数化查询
- **XSS 防护**: 输出数据自动转义
- **敏感数据加密**: 敏感信息加密存储

### 3. 通信安全

- **HTTPS 强制**: 生产环境强制使用 HTTPS
- **安全头部**: 设置安全相关的 HTTP 头部
- **同源策略**: 严格的 CORS 配置
- **Cookie 安全**: HttpOnly 和 Secure 属性

## 性能架构

### 1. 缓存策略

```typescript
// 多层缓存架构
interface CacheStrategy {
  browser: {
    static: '1y',      // 静态资源缓存
    api: '5m',         // API 响应缓存
    page: '1h'         // 页面缓存
  },
  cdn: {
    static: '30d',     // CDN 静态资源
    dynamic: '1h'      // CDN 动态内容
  },
  server: {
    redis: '24h',      // Redis 缓存
    memory: '5m'       // 内存缓存
  },
  database: {
    query: '1h',       // 查询结果缓存
    connection: 'pool' // 连接池
  }
}
```

### 2. 数据库优化

- **索引优化**: 关键字段建立索引
- **查询优化**: N+1 查询问题解决
- **连接池**: 数据库连接池管理
- **读写分离**: 主从数据库架构（可选）

### 3. 前端优化

- **代码分割**: 路由级别的代码分割
- **懒加载**: 组件和图片懒加载
- **Tree Shaking**: 移除未使用的代码
- **资源压缩**: Gzip/Brotli 压缩

## 监控架构

### 1. 应用监控

```typescript
// 监控指标
interface MonitoringMetrics {
  performance: {
    responseTime: number,    // 响应时间
    throughput: number,      // 吞吐量
    errorRate: number,       // 错误率
    availability: number     // 可用性
  },
  business: {
    userRegistrations: number,  // 用户注册数
    loginAttempts: number,      // 登录尝试数
    apiCalls: number,          // API 调用数
    activeUsers: number        // 活跃用户数
  },
  infrastructure: {
    cpuUsage: number,          // CPU 使用率
    memoryUsage: number,       // 内存使用率
    diskUsage: number,         // 磁盘使用率
    networkTraffic: number     // 网络流量
  }
}
```

### 2. 错误监控

- **Sentry 集成**: 自动错误收集和分析
- **日志聚合**: 结构化日志收集
- **告警系统**: 关键指标异常告警
- **性能监控**: APM 性能监控

### 3. 用户行为分析

- **Microsoft Clarity**: 用户行为热图
- **自定义埋点**: 关键业务指标跟踪
- **A/B 测试**: 功能效果测试
- **转化分析**: 用户转化漏斗分析

## 扩展架构

### 1. 水平扩展

- **负载均衡**: 多实例负载分发
- **无状态设计**: 服务无状态化
- **数据库分片**: 大数据量分片存储
- **微服务拆分**: 服务模块化拆分

### 2. 插件架构

```typescript
// 插件系统设计
interface PluginSystem {
  socialProviders: {
    register: (provider: SocialProvider) => void,
    list: () => SocialProvider[]
  },
  emailProviders: {
    register: (provider: EmailProvider) => void,
    list: () => EmailProvider[]
  },
  smsProviders: {
    register: (provider: SmsProvider) => void,
    list: () => SmsProvider[]
  },
  middleware: {
    register: (middleware: Middleware) => void,
    execute: (context: Context) => Promise<void>
  }
}
```

### 3. API 版本管理

- **版本控制**: URL 路径版本控制
- **向后兼容**: 保持 API 向后兼容
- **废弃策略**: 渐进式 API 废弃
- **文档同步**: 版本文档同步更新

## 部署架构

### 1. 容器化部署

```dockerfile
# 多阶段构建
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM node:18-alpine AS runtime
WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

### 2. 云原生部署

- **Kubernetes**: 容器编排和管理
- **Docker Compose**: 本地开发环境
- **Helm Charts**: Kubernetes 应用包管理
- **CI/CD Pipeline**: 自动化部署流水线

### 3. 无服务器部署

- **Vercel**: 静态站点和无服务器函数
- **Cloudflare Workers**: 边缘计算平台
- **AWS Lambda**: 函数即服务
- **Azure Functions**: 微软云函数服务

## 总结

草梅 Auth 采用现代化的全栈架构，具有以下特点：

1. **模块化设计**: 清晰的模块划分，便于维护和扩展
2. **安全优先**: 全面的安全防护措施
3. **高性能**: 多层缓存和性能优化
4. **可扩展**: 水平扩展和插件架构
5. **云原生**: 支持多种部署方式
6. **监控完善**: 全面的监控和分析体系

这种架构设计确保了系统的稳定性、安全性和可扩展性，能够满足从小型应用到大型企业级应用的各种需求。
