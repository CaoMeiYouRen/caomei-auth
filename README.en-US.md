<h1 align="center">
  <img src="https://raw.githubusercontent.com/CaoMeiYouRen/caomei-auth/master/public/logo.png" alt="Caomei Auth" width="120" height="120">
  <br>
  Caomei Auth
</h1>

<!-- zh-source: README.md -->

<p align="center">
  <strong>Unified login platform · OAuth 2.0 · Multi-factor authentication · Social login</strong>
</p>

<p align="center">
  <a href="./README.md">简体中文</a> | <strong>English</strong>
</p>

<p align="center">
  <img alt="Version" src="https://img.shields.io/github/package-json/v/CaoMeiYouRen/caomei-auth.svg" />
  <a href="https://hub.docker.com/r/caomeiyouren/caomei-auth" target="_blank">
    <img alt="Docker Pulls" src="https://img.shields.io/docker/pulls/caomeiyouren/caomei-auth">
  </a>
    <a href="https://app.codecov.io/gh/CaoMeiYouRen/caomei-auth" target="_blank">
     <img alt="Codecov" src="https://img.shields.io/codecov/c/github/CaoMeiYouRen/caomei-auth">
  </a>
  <a href="https://github.com/CaoMeiYouRen/caomei-auth/actions?query=workflow%3ARelease" target="_blank">
    <img alt="GitHub Workflow Status" src="https://img.shields.io/github/actions/workflow/status/CaoMeiYouRen/caomei-auth/release.yml?branch=master">
  </a>
  <img src="https://img.shields.io/badge/node-%3E%3D22.22.3-blue.svg" />
  <a href="https://github.com/CaoMeiYouRen/caomei-auth#readme" target="_blank">
    <img alt="Documentation" src="https://img.shields.io/badge/documentation-yes-brightgreen.svg" />
  </a>
  <a href="https://github.com/CaoMeiYouRen/caomei-auth/graphs/commit-activity" target="_blank">
    <img alt="Maintenance" src="https://img.shields.io/badge/Maintained%3F-yes-green.svg" />
  </a>
  <a href="https://github.com/CaoMeiYouRen/caomei-auth/blob/master/LICENSE" target="_blank">
    <img alt="License: MIT" src="https://img.shields.io/github/license/CaoMeiYouRen/caomei-auth?color=yellow" />
  </a>
</p>

> 🍓 Caomei Auth is a modern unified login platform built on the **Nuxt 4** full-stack framework. It implements the **OAuth 2.0** protocol and integrates multiple login methods to provide a complete identity and authentication solution for your applications.

## ✨ Features

-   🔐 **OAuth 2.0** - Standard authorization protocol, easy to integrate
-   🚀 **Multiple login methods** - Email, username, phone number, verification code and social login
-   🛡️ **Secure** - Multi-factor authentication, login logs, device management
-   📱 **Responsive design** - Works on desktop and mobile
-   ⚡ **High performance** - SSR rendering on Nuxt 4
-   🎨 **Modern UI** - Based on the PrimeVue component library, with theme customization
-   🌍 **Multiple deployment options** - Node.js, Docker, Vercel, Cloudflare Workers
-   📚 **Complete documentation** - Detailed API reference and integration guides

## 🏠 Live demos

-   **Demo site**: [https://auth-demo.cmyr.dev/](https://auth-demo.cmyr.dev/)

    -   Log in with the demo administrator account: username `demo_admin`, password `Demo@123456`.

-   **Production site**: [https://auth.cmyr.dev/](https://auth.cmyr.dev/)

    -   Register your own account to see the user-facing experience.

-   **Documentation site**: [https://auth-docs.cmyr.dev/](https://auth-docs.cmyr.dev/)
-   **Feedback and community**: see [#114](https://github.com/CaoMeiYouRen/caomei-auth/issues/114) for the current channels.
    -   QQ group: [807530287](http://qm.qq.com/cgi-bin/qm/qr?_wv=1027&k=K3QRQlxv_y7KqLhdEZmfouxKv9WHLN_v&authKey=pfdJX4EkvKGQXQrtM5BR968EbtFc9WnVvz8AtLiSUTGZRgw3P1wBWESSDcEjoCZB&noverify=0&group_code=807530287)
    -   Discord: [CaoMeiYouRen community](https://discord.gg/6bfPevfyr6)

Want to try social login powered by `Caomei Auth`?

-   **afdian-linker**: [https://afdian.cmyr.dev/](https://afdian.cmyr.dev/)

**Screenshots**

![image-20250720201256684](https://oss.cmyr.dev/images/20250720201256857.png)

![image-20250807233209195](https://oss.cmyr.dev/images/20250807233216397.png)

![image-20250803195105231](https://oss.cmyr.dev/images/20250803195112443.png)

## 🚀 Quick start

-   **Project standards**: [docs/standards/development.md](docs/standards/development.md)
-   **Deployment guide**: [docs/deployment/index.md](docs/deployment/index.md)
-   **Development guide**: [docs/development/index.md](docs/development/index.md)
-   **Full documentation**: [docs/index.md](docs/index.md)

### Requirements

-   Node.js `^22.22.3` / `^24.15.0` / `>=26.0.0`
-   Database: PostgreSQL / MySQL / SQLite
-   PNPM (recommended)

### Installation

```bash
# Clone the repository
git clone https://github.com/CaoMeiYouRen/caomei-auth.git
cd caomei-auth

# Install dependencies (pnpm recommended)
pnpm install

# Configure environment variables
cp .env.example .env
# Edit .env and set the database connection

# Start the development server
pnpm dev
```

Open `http://localhost:3000` to view the application.

### Production deployment

```bash
# Build the production version
pnpm build

# Start the production server
pnpm preview
```

## 🛠️ Tech stack

<table>
  <thead>
    <tr>
      <th>Category</th>
      <th>Technology</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Frontend framework</strong></td>
      <td>Vue 3, Nuxt 4</td>
    </tr>
    <tr>
      <td><strong>UI component library</strong></td>
      <td>PrimeVue, @mdi/font</td>
    </tr>
    <tr>
      <td><strong>Authentication framework</strong></td>
      <td>Better Auth</td>
    </tr>
    <tr>
      <td><strong>Database</strong></td>
      <td>PostgreSQL, MySQL, SQLite</td>
    </tr>
    <tr>
      <td><strong>ORM</strong></td>
      <td>TypeORM</td>
    </tr>
    <tr>
      <td><strong>Style preprocessor</strong></td>
      <td>SCSS</td>
    </tr>
    <tr>
      <td><strong>Package manager</strong></td>
      <td>PNPM</td>
    </tr>
    <tr>
      <td><strong>Type checking</strong></td>
      <td>TypeScript</td>
    </tr>
  </tbody>
</table>

## 📋 Feature list

### 🔐 Authentication

-   ✅ Email + password login
-   ✅ Username + password login
-   ✅ Phone number + password login
-   ✅ Email verification code login
-   ✅ SMS verification code login
-   ✅ Social login (GitHub, Google, Microsoft and more)
-   ✅ Multi-factor authentication (MFA)
-   ✅ OAuth 2.0 authorization
-   ✅ SSO single sign-on

### 👤 User management

-   ✅ User registration and login
-   ✅ Profile management
-   ✅ Password change
-   ✅ Account security settings
-   ✅ Login logs
-   ✅ Device management

### 🔧 Admin console

-   ✅ User management
-   ✅ OAuth application management
-   ✅ Login statistics
-   ✅ System settings

### 📱 Other features

-   ✅ Responsive design
-   ✅ Multiple deployment options
-   ✅ Complete API documentation
-   🚧 Multi-language support (in progress)
-   🚧 Accessibility (in progress)

## 🆚 Why Caomei Auth?

### Comparison with other authentication solutions

| Aspect            | Caomei Auth            | Auth0/Firebase         | Keycloak                | Build your own        |
| ----------------- | ---------------------- | ---------------------- | ----------------------- | --------------------- |
| 📊 **Data control** | ✅ Full control        | ❌ Third-party hosting  | ✅ Self-hosted           | ✅ Full control        |
| 💰 **Cost**        | ✅ No per-user fees    | ❌ Per-user billing     | ✅ Free and open source  | ⚠️ High development cost |
| 🚀 **Velocity**    | ✅ Works out of the box | ✅ Fast integration     | ⚠️ Complex configuration | ❌ Build from scratch  |
| 🛠️ **Customization** | ✅ Deep customization  | ⚠️ Limited              | ✅ Highly configurable   | ✅ Fully custom         |
| 🔧 **Operations**  | ✅ Low maintenance     | ✅ No maintenance       | ❌ Heavy maintenance     | ❌ Full maintenance     |

### 🎯 Core advantages

-   **🏗️ Full-stack in one** - Built on Nuxt 4, frontend and backend in one codebase
-   **💾 Data ownership** - User data stays in your database, under your control
-   **💸 Cost advantage** - No per-user billing, cheaper at scale
-   **🔒 Enterprise-grade security** - Built-in two-factor authentication, audit logs and session management
-   **🚀 Modern technology** - TypeScript + Better Auth + PrimeVue

**Learn more:** [📊 Detailed comparison](https://auth-docs.cmyr.dev/docs/usage/comparison)

## 📖 Documentation

-   [📚 Full documentation](https://auth-docs.cmyr.dev/)
-   [🚀 Quick start](https://auth-docs.cmyr.dev/docs/usage/getting-started)
-   [🆚 Comparison](https://auth-docs.cmyr.dev/docs/usage/comparison)
-   [🔌 API reference](https://auth-docs.cmyr.dev/docs/api/)
-   [🛠️ Deployment guide](https://auth-docs.cmyr.dev/docs/deployment/)
-   [📖 Development guide](https://auth-docs.cmyr.dev/docs/development/)

## 🔧 Development commands

```bash
# Development
pnpm dev              # Start the development server
pnpm build           # Build the production version
pnpm generate        # Generate the static site
pnpm preview         # Preview the production build

# Code quality
pnpm lint            # ESLint
pnpm lint:css        # Stylelint
pnpm test            # Run tests
pnpm test:coverage   # Run tests with coverage

# Documentation
pnpm docs:dev        # Start the documentation dev server
pnpm docs:build      # Build the documentation
pnpm docs:preview    # Preview the documentation

# Other
pnpm commit          # Standardized commit
```

## 🔄 Deployment

### Docker

```bash
# With Docker Compose
docker-compose up -d

# Or with Docker
docker build -t caomei-auth .
docker run -p 3000:3000 caomei-auth
```

### Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FCaoMeiYouRen%2Fcaomei-auth)

### Cloudflare Workers (in progress)

Cloudflare Workers deployment is not available yet.

## 🤝 Contributing

Contributions of any kind are welcome.

### How to contribute

1. Fork this project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a pull request

### Reporting issues

If you find a problem or have a feature request, please [open an issue](https://github.com/CaoMeiYouRen/caomei-auth/issues).

For the full contribution guide, see [CONTRIBUTING.md](./CONTRIBUTING.md) (Chinese).

## 📄 License

**The project logo is not covered by the License. Image copyright is reserved by the project owner [CaoMeiYouRen](https://github.com/CaoMeiYouRen). Commercial use requires replacing the logo. Non-commercial use is allowed as long as it does not affect the owner's rights.**

This project is licensed under the [MIT](https://github.com/CaoMeiYouRen/caomei-auth/blob/master/LICENSE) license.

## 👤 Author

**CaoMeiYouRen**

-   🌐 Website: [https://blog.cmyr.ltd/](https://blog.cmyr.ltd/)
-   🐙 GitHub: [@CaoMeiYouRen](https://github.com/CaoMeiYouRen)

## 💰 Support

If this project helps you, please give it a ⭐️. Thank you!

You can also support the author through the following channel. For commercial support, custom development or sponsorship, contact the author via [Afdian](https://afdian.com/a/CaoMeiYouRen) (orders accepted directly).

<a href="https://afdian.com/@CaoMeiYouRen">
  <img src="https://oss.cmyr.dev/images/202306192324870.png" width="312px" height="78px" alt="Support me on Afdian">
</a>

## 🌟 Star History

[![Star History Chart](https://api.star-history.com/svg?repos=CaoMeiYouRen/caomei-auth&type=Date)](https://star-history.com/#CaoMeiYouRen/caomei-auth&Date)

## 🏆 Contributors

Thanks to everyone who has contributed to this project:

<a href="https://github.com/CaoMeiYouRen/caomei-auth/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=CaoMeiYouRen/caomei-auth" />
</a>

---

<p align="center">
  <strong>Made with ❤️ by <a href="https://github.com/CaoMeiYouRen">CaoMeiYouRen</a></strong>
</p>

<p align="center">
  <sub>
    If you like this project, please give it a ⭐️!<br>
    Copyright © 2025 <a href="https://github.com/CaoMeiYouRen">CaoMeiYouRen</a>
  </sub>
</p>
