# English translation guide

This page defines how the English documentation under `docs/i18n/en-US/` is written, kept in sync with the Chinese source, and validated. It is a maintenance page for translators and reviewers; it is not part of the end-user documentation tree.

## 1. Scope

-   Translated: `README.en-US.md` and the guides under `docs/i18n/en-US/deployment/**`, `docs/i18n/en-US/usage/**`, `docs/i18n/en-US/login-config/**` (including `login-config/social/**`) and `docs/i18n/en-US/api/**`. The English tree grows one guide at a time; only pages listed in the English sidebar are translated.
-   Served under `/en-US/**`; the legacy `/en/**` routes are not served after phase 35 (D185). External links to the old prefix should be updated.
-   Chinese-only pages: `docs/design/**`, `docs/plan/**`, `docs/standards/**`, `docs/archive/**`, `docs/development/**` and `docs/deployment/integrations/**`. Those pages stay Chinese-only and are linked from English pages with a `(Chinese)` marker.
-   Never translated: commands, code blocks, environment variables, configuration keys, identifiers, file paths, API paths and URLs.

## 2. Source of truth and sync rule

1.  The Chinese page is the source of truth. Every English page starts with the path of its Chinese source:

    ```markdown
    <!-- zh-source: docs/deployment/docker.md -->
    ```

2.  When a Chinese source page changes, the English page is updated in the same pull request. If that is not possible, add a row to the [lag registry](#5-lag-registry) in the same pull request.
3.  A row is closed only by the pull request that brings the English page in line with the Chinese source.
4.  Structural changes (moved pages, renamed headings, new sections) are synced together with the text.

## 3. Style rules

-   Translate explanatory prose only. Keep tables, lists, code blocks, commands, environment variables, configuration keys and identifiers exactly as they are in the Chinese source.
-   Comments inside fenced code blocks are explanatory prose and are translated; the code itself is never changed. Brand names in sample values (for example the `NUXT_PUBLIC_APP_NAME` example) may be localized.
-   Use the glossary in section 4 for recurring terms; introduce a new term here first if it is not listed.
-   Use second person ("you") and present tense. Prefer short sentences over literal translations.
-   Headings are translated, so their anchors differ from the Chinese page. Cross-page links must use the English anchors.
-   Relative links inside `docs/i18n/en-US/**` must resolve to existing files. Links to Chinese-only pages are written as `/docs/...` and labelled `(Chinese)`.
-   This page quotes Chinese source terms in the glossary, so it is not part of any English-only text scan.
-   The language switcher label (`简体中文`) on `README.en-US.md` and in the site nav is the only CJK allowed outside code blocks in English pages.

## 4. Glossary

| Chinese | English | Notes |
| :--- | :--- | :--- |
| 统一登录 | unified login | Product description, not "single sign-on" |
| 单点登录 | single sign-on (SSO) | Use SSO after the first mention |
| 登录 | login | Noun and verb |
| 注册 | sign-up | Registration flow; "sign up" as a verb |
| 认证 | authentication | Not "certification" |
| 鉴权 / 授权 | authorization | "Authorization code" for the OAuth grant |
| 多因子认证 | multi-factor authentication (MFA) | Use MFA after the first mention |
| 双因素认证 | two-factor authentication (2FA) | |
| 备份码 | backup codes | |
| 验证码 | verification code | Not "captcha" |
| 邮箱 | email | |
| 手机号 | phone number | |
| 社交账号 | social account | |
| 应用 | application | OAuth client application registered in the admin console |
| 客户端 | client | OAuth client |
| 回调地址 | redirect URI | Use `redirect URI` for OAuth, `callback URL` for provider consoles |
| 授权码 | authorization code | |
| 令牌 | token | |
| 会话 | session | |
| 密钥 | secret / key | `client secret`, `signing key` depending on context |
| 角色 | role | |
| 权限 | permission | |
| 管理员 | administrator | "admin" only in code or UI labels |
| 用户 | user | |
| 部署 | deployment | |
| 环境变量 | environment variable | Never translate the variable name itself |
| 数据库 | database | |
| 迁移 | migration | |
| 容器 | container | |
| 镜像 | image | Docker image |
| 卷 | volume | Docker volume |
| 反向代理 | reverse proxy | |
| 证书 | certificate | |
| 日志 | log / logs | |
| 限流 | rate limiting | |

## 5. Lag registry

Rows are added when a Chinese source changes and the English page cannot be updated in the same pull request. Remove a row only when the English page is in sync again.

| English page | Chinese source | Chinese change (date / commit) | Status |
| :--- | :--- | :--- | :--- |
| `README.en-US.md` | `README.md` | 2026-12-14 phase 37 M1.1 | in sync |
| `docs/i18n/en-US/deployment/docker.md` | `docs/deployment/docker.md` | 2026-12-14 phase 37 M3.2 | in sync |
| `docs/i18n/en-US/deployment/database.md` | `docs/deployment/database.md` | 2026-12-14 phase 37 M3.2 | in sync |
| `docs/i18n/en-US/deployment/vercel.md` | `docs/deployment/vercel.md` | 2026-12-08 phase 32 M3.4 | in sync |
| `docs/i18n/en-US/deployment/cloudflare.md` | `docs/deployment/cloudflare.md` | 2026-12-08 phase 32 M3.5 | in sync |
| `docs/i18n/en-US/usage/getting-started.md` | `docs/usage/getting-started.md` | 2026-12-14 phase 37 M1.3 | in sync |
| `docs/i18n/en-US/usage/index.md` | `docs/usage/index.md` | 2026-12-08 phase 32 M4.1 | in sync |
| `docs/i18n/en-US/usage/app-integration.md` | `docs/usage/app-integration.md` | 2026-12-14 phase 37 M1.3 / M3.2 | in sync |
| `docs/i18n/en-US/usage/user-management.md` | `docs/usage/user-management.md` | 2026-12-08 phase 32 M4.3 | in sync |
| `docs/i18n/en-US/usage/demo.md` | `docs/usage/demo.md` | 2026-12-08 phase 32 M4.3 | in sync (source had no H1; English adds `# Demo mode`) |
| `docs/i18n/en-US/usage/comparison.md` | `docs/usage/comparison.md` | 2026-12-08 phase 32 M4.3 | in sync |
| `docs/i18n/en-US/usage/faq.md` | `docs/usage/faq.md` | 2026-12-14 phase 37 M3.2 | in sync |
| `docs/i18n/en-US/usage/troubleshooting.md` | `docs/usage/troubleshooting.md` | 2026-12-08 phase 32 M4.5 | in sync |
| `docs/i18n/en-US/index.md` | `docs/index.md` (hub page, not a line-by-line translation) | 2026-12-14 phase 37 M1.2 | in sync |
| `docs/i18n/en-US/login-config/index.md` | `docs/login-config/index.md` | 2026-12-16 phase 39 M2.1 | in sync |
| `docs/i18n/en-US/login-config/anonymous-login.md` | `docs/login-config/anonymous-login.md` | 2026-12-16 phase 39 M2.1 | in sync |
| `docs/i18n/en-US/login-config/email-login.md` | `docs/login-config/email-login.md` | 2026-12-16 phase 39 M2.2 | in sync |
| `docs/i18n/en-US/login-config/sms-login.md` | `docs/login-config/sms-login.md` | 2026-12-16 phase 39 M2.3 | in sync |
| `docs/i18n/en-US/login-config/social/github.md` | `docs/login-config/social/github.md` | 2026-12-16 phase 39 M3.1 | in sync |
| `docs/i18n/en-US/login-config/social/google.md` | `docs/login-config/social/google.md` | 2026-12-16 phase 39 M3.1 | in sync |
| `docs/i18n/en-US/login-config/social/microsoft.md` | `docs/login-config/social/microsoft.md` | 2026-12-16 phase 39 M3.1 | in sync |
| `docs/i18n/en-US/login-config/social/apple.md` | `docs/login-config/social/apple.md` | 2026-12-16 phase 39 M3.2 | in sync |
| `docs/i18n/en-US/login-config/social/twitter.md` | `docs/login-config/social/twitter.md` | 2026-12-16 phase 39 M3.2 | in sync |
| `docs/i18n/en-US/login-config/social/discord.md` | `docs/login-config/social/discord.md` | 2026-12-16 phase 39 M3.2 | in sync |
| `docs/i18n/en-US/login-config/social/facebook.md` | `docs/login-config/social/facebook.md` | 2026-12-16 phase 39 M3.2 | in sync |
| `docs/i18n/en-US/login-config/social/weibo.md` | `docs/login-config/social/weibo.md` | 2026-12-16 phase 39 M3.3 | in sync |
| `docs/i18n/en-US/login-config/social/qq.md` | `docs/login-config/social/qq.md` | 2026-12-16 phase 39 M3.3 | in sync |
| `docs/i18n/en-US/login-config/social/wechat.md` | `docs/login-config/social/wechat.md` | 2026-12-16 phase 39 M3.4 | in sync |
| `docs/i18n/en-US/login-config/social/douyin.md` | `docs/login-config/social/douyin.md` | 2026-12-16 phase 39 M3.4 | in sync |
| `docs/i18n/en-US/api/index.md` | `docs/api/index.md` | 2026-12-16 phase 39 M4.1 | in sync |
| `docs/i18n/en-US/api/authentication.md` | `docs/api/authentication.md` | 2026-12-16 phase 39 M4.1 | in sync |
| `docs/i18n/en-US/api/users.md` | `docs/api/users.md` | 2026-12-16 phase 39 M4.1 | in sync |
| `docs/i18n/en-US/api/oauth.md` | `docs/api/oauth.md` | 2026-12-16 phase 39 M4.2 | in sync |
| `docs/i18n/en-US/api/file.md` | `docs/api/file.md` | 2026-12-16 phase 39 M4.2 | in sync |
| `docs/i18n/en-US/api/admin.md` | `docs/api/admin.md` | 2026-12-16 phase 39 M4.3 | in sync |

## 6. Gates

| Check | Command | What it proves |
| :--- | :--- | :--- |
| Markdown lint | `pnpm lint:md:check` | English pages follow the repository markdown rules |
| Link and anchor check | `pnpm docs:anchors` | Relative links, anchors, and the English nav / sidebar entries resolve to existing pages |
| Site build | `pnpm docs:build` | Both locales build; English pages render with `<html lang="en">` |
| Planning / AI governance | `pnpm planning:check` / `pnpm ai:check` | Phase records and agent assets stay consistent |

## 7. Page map

The site language switcher must land on the translated counterpart of the current page. Because the Chinese tree (`/docs/**`) and the English tree (`/en-US/**`) do not share the same directory shape, the switcher uses this table instead of swapping the path prefix. A page that is not listed here falls back to the target language home (`/en-US/` or `/`); the switcher never guesses a `/en-US/docs/...` path.

Add a row only when the English page exists; remove it when the English page is deleted. The table is parsed at build time and validated by `pnpm docs:anchors` (target existence, route shape, and coverage of every English page); the parser lives in `.vitepress/i18n-page-map.mjs`.

<!-- i18n-page-map:start -->
| Chinese page (zh-CN) | English page (en-US) |
| :--- | :--- |
| `/` | `/en-US/` |
| `/docs/deployment/` | `/en-US/deployment/` |
| `/docs/deployment/nodejs` | `/en-US/deployment/nodejs` |
| `/docs/deployment/docker` | `/en-US/deployment/docker` |
| `/docs/deployment/vercel` | `/en-US/deployment/vercel` |
| `/docs/deployment/cloudflare` | `/en-US/deployment/cloudflare` |
| `/docs/deployment/database` | `/en-US/deployment/database` |
| `/docs/deployment/local-https` | `/en-US/deployment/local-https` |
| `/docs/usage/` | `/en-US/usage/` |
| `/docs/usage/comparison` | `/en-US/usage/comparison` |
| `/docs/usage/getting-started` | `/en-US/usage/getting-started` |
| `/docs/usage/user-management` | `/en-US/usage/user-management` |
| `/docs/usage/app-integration` | `/en-US/usage/app-integration` |
| `/docs/usage/demo` | `/en-US/usage/demo` |
| `/docs/usage/faq` | `/en-US/usage/faq` |
| `/docs/usage/troubleshooting` | `/en-US/usage/troubleshooting` |
| `/docs/login-config/` | `/en-US/login-config/` |
| `/docs/login-config/anonymous-login` | `/en-US/login-config/anonymous-login` |
| `/docs/login-config/email-login` | `/en-US/login-config/email-login` |
| `/docs/login-config/sms-login` | `/en-US/login-config/sms-login` |
| `/docs/login-config/social/github` | `/en-US/login-config/social/github` |
| `/docs/login-config/social/google` | `/en-US/login-config/social/google` |
| `/docs/login-config/social/microsoft` | `/en-US/login-config/social/microsoft` |
| `/docs/login-config/social/apple` | `/en-US/login-config/social/apple` |
| `/docs/login-config/social/twitter` | `/en-US/login-config/social/twitter` |
| `/docs/login-config/social/discord` | `/en-US/login-config/social/discord` |
| `/docs/login-config/social/facebook` | `/en-US/login-config/social/facebook` |
| `/docs/login-config/social/weibo` | `/en-US/login-config/social/weibo` |
| `/docs/login-config/social/qq` | `/en-US/login-config/social/qq` |
| `/docs/login-config/social/wechat` | `/en-US/login-config/social/wechat` |
| `/docs/login-config/social/douyin` | `/en-US/login-config/social/douyin` |
| `/docs/api/` | `/en-US/api/` |
| `/docs/api/authentication` | `/en-US/api/authentication` |
| `/docs/api/users` | `/en-US/api/users` |
| `/docs/api/oauth` | `/en-US/api/oauth` |
| `/docs/api/file` | `/en-US/api/file` |
| `/docs/api/admin` | `/en-US/api/admin` |
<!-- i18n-page-map:end -->

## 8. Glossary for UI messages

The docs glossary in section 4 covers English documentation. The table below is the shared glossary for **application UI messages** (`i18n/locales/**`), aligned with the phase 34 translation pipeline. Spanish was the first machine-translated locale; French and German columns were added in phase 35; Russian is added in phase 36 M1.1 and Portuguese in M2.1; Indonesian is added in phase 38 M2.1; Vietnamese is added in phase 38 M3.1; Turkish is added in phase 38 M4.1; Italian is added in phase 40 M1.1, Dutch in phase 40 M2.1, Polish in phase 40 M3.1 and Thai in phase 40 M4.1. Phase 38 enables id-ID / vi-VN / tr-TR as `ui-ready`; phase 40 M1–M4 enables it-IT / nl-NL / pl-PL / th-TH as `ui-ready`, so all 17 locales are enabled (only zh-CN / en-US are indexable).

| Chinese (zh-CN) | English (en-US) | Español (es-ES) | Français (fr-FR) | Deutsch (de-DE) | Русский (ru-RU) | Português (Brasil) (pt-BR) | Bahasa Indonesia (id-ID) | Tiếng Việt (vi-VN) | Türkçe (tr-TR) | Italiano (it-IT) | Nederlands (nl-NL) | Polski (pl-PL) | ไทย (th-TH) | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 登录 | login | inicio de sesión | connexion | Anmeldung | Вход | entrar (verbo) / login (substantivo) | masuk | đăng nhập | giriş yap | accesso | inloggen | logowanie | เข้าสู่ระบบ | Noun and page title; "sign in" as a verb |
| 注册 | sign-up | registro | inscription | Registrierung | Регистрация | cadastro | daftar | đăng ký | kayıt ol | registrazione | registreren | rejestracja | ลงทะเบียน | Registration flow |
| 账号 | account | cuenta | compte | Konto | Аккаунт | conta | akun | tài khoản | hesap | account | account | konto | บัญชี |  |
| 用户 | user | usuario | utilisateur | Benutzer | Пользователь | usuário | pengguna | người dùng | kullanıcı | utente | gebruiker | użytkownik | ผู้ใช้ |  |
| 用户名 | username | nombre de usuario | nom d'utilisateur | Benutzername | Имя пользователя | nome de usuário | nama pengguna | tên người dùng | kullanıcı adı | nome utente | gebruikersnaam | nazwa użytkownika | ชื่อผู้ใช้ | Login handle, not display name |
| 昵称 | nickname | apodo | pseudonyme | Spitzname | Псевдоним | apelido | nama panggilan | biệt danh | takma ad | nickname | bijnaam | pseudonim | ชื่อเล่น | Display name |
| 密码 | password | contraseña | mot de passe | Passwort | Пароль | senha | kata sandi | mật khẩu | şifre | password | wachtwoord | hasło | รหัสผ่าน |  |
| 邮箱 | email | correo electrónico | adresse e-mail | E-Mail-Adresse | Электронная почта | e-mail | email | email | e-posta | email | e-mailadres | adres e-mail | อีเมล |  |
| 手机号 | phone number | número de teléfono | numéro de téléphone | Telefonnummer | Номер телефона | número de telefone | nomor telepon | số điện thoại | telefon numarası | numero di telefono | telefoonnummer | numer telefonu | หมายเลขโทรศัพท์ |  |
| 验证码 | verification code | código de verificación | code de vérification | Bestätigungscode | Код подтверждения | código de verificação | kode verifikasi | mã xác minh | doğrulama kodu | codice di verifica | verificatiecode | kod weryfikacyjny | รหัสยืนยัน | Not "captcha"; captcha uses «капча» |
| 一次性验证码 | one-time code | código de un solo uso | code à usage unique | Einmalcode | Одноразовый код | código de uso único | kode sekali pakai | mã dùng một lần | tek kullanımlık kod | codice monouso | eenmalige code | kod jednorazowy | รหัสใช้ครั้งเดียว | Email / SMS OTP |
| 双因素认证 | two-factor authentication (2FA) | autenticación de dos factores (2FA) | authentification à deux facteurs (2FA) | Zwei-Faktor-Authentifizierung (2FA) | Двухфакторная аутентификация (2FA) | autenticação de dois fatores (2FA) | autentikasi dua faktor (2FA) | xác thực hai yếu tố (2FA) | iki faktörlü kimlik doğrulama (2FA) | autenticazione a due fattori (2FA) | tweefactorauthenticatie (2FA) | uwierzytelnianie dwuskładnikowe (2FA) | การยืนยันตัวตนแบบสองปัจจัย (2FA) |  |
| 身份验证器 | authenticator app | aplicación de autenticación | application d'authentification | Authenticator-App | Приложение-аутентификатор | aplicativo autenticador | aplikasi autentikator | ứng dụng xác thực | kimlik doğrulayıcı uygulama | app di autenticazione | authenticator-app | aplikacja uwierzytelniająca | แอปยืนยันตัวตน | TOTP app |
| 备份码 | backup codes | códigos de respaldo | codes de secours | Sicherungscodes | Резервные коды | códigos de backup | kode cadangan | mã dự phòng | yedek kodlar | codici di backup | back-upcodes | kody zapasowe | รหัสสำรอง | Two-factor only; never mix with 恢复码 / recovery code |
| 恢复码 | recovery code | código de recuperación | code de récupération | Wiederherstellungscode | Код восстановления | código de recuperação | kode pemulihan | mã khôi phục | kurtarma kodu | codice di recupero | herstelcode | kody odzyskiwania | รหัสกู้คืน | Account recovery, distinct from backup codes |
| 会话 | session | sesión | session | Sitzung | Сеанс | sessão | sesi | phiên | oturum | sessione | sessie | sesja | เซสชัน |  |
| 权限 | permission | permiso | autorisation | Berechtigung | Разрешение | permissão | izin | quyền | izin | permesso | machtiging | uprawnienie | สิทธิ์ |  |
| 角色 | role | rol | rôle | Rolle | Роль | função | peran | vai trò | rol | ruolo | rol | rola | บทบาท |  |
| 管理员 | administrator | administrador | administrateur | Administrator | Администратор | administrador | administrator | quản trị viên | yönetici | amministratore | beheerder | administrator | ผู้ดูแลระบบ | "admin" only in code or UI labels |
| 令牌 | token | token | jeton | Token | Токен | token | token | token | belirteç | token | token | token | โทเค็น |  |
| 客户端 | client | cliente | client | Client | Клиент | cliente | klien | ứng dụng khách | istemci | client | client | klient | ไคลเอนต์ | OAuth client |
| 应用 | application | aplicación | application | Anwendung | Приложение | aplicativo | aplikasi | ứng dụng | uygulama | applicazione | applicatie | aplikacja | แอปพลิเคชัน | OAuth client application |
| 回调地址 | redirect URI | URI de redirección | URI de redirection | Redirect-URI | URI перенаправления | URI de redirecionamento | URI pengalihan | URI chuyển hướng | yönlendirme URI'si | URI di reindirizzamento | redirect-URI | URI przekierowania | URI การเปลี่ยนเส้นทาง | `callback URL` for provider consoles |
| 授权码 | authorization code | código de autorización | code d'autorisation | Autorisierungscode | Код авторизации | código de autorização | kode otorisasi | mã ủy quyền | yetkilendirme kodu | codice di autorizzazione | autorisatiecode | kod autoryzacyjny | รหัสอนุญาต |  |
| 密钥 | secret / key | secreto / clave | secret / clé | Secret / Schlüssel | Секрет / ключ | segredo / chave | rahasia / kunci | bí mật / khóa | gizli anahtar / anahtar | secret / chiave | secret / sleutel | sekret / klucz | ซีเคร็ต / คีย์ | `client secret`, `signing key` by context |
| 限流 | rate limiting | limitación de frecuencia | limitation de débit | Ratenbegrenzung | Ограничение частоты | limitação de taxa | pembatasan laju | giới hạn tần suất | hız sınırlama | limitazione della frequenza | snelheidsbeperking | ograniczanie częstotliwości | การจำกัดอัตรา |  |
| 审计日志 | audit log | registro de auditoría | journal d'audit | Audit-Protokoll | Журнал аудита | registro de auditoria | log audit | nhật ký kiểm toán | denetim günlüğü | registro di audit | auditlog | dziennik audytu | บันทึกการตรวจสอบ |  |
| 演示模式 | demo mode | modo de demostración | mode démo | Demo-Modus | Демонстрационный режим | modo de demonstração | mode demo | chế độ demo | demo modu | modalità demo | demo-modus | tryb demo | โหมดสาธิต |  |
| 个人资料 | profile | perfil | profil | Profil | Профиль | perfil | profil | hồ sơ | profil | profilo | profiel | profil | โปรไฟล์ |  |
| 安全设置 | security settings | configuración de seguridad | paramètres de sécurité | Sicherheitseinstellungen | Настройки безопасности | configurações de segurança | pengaturan keamanan | cài đặt bảo mật | güvenlik ayarları | impostazioni di sicurezza | beveiligingsinstellingen | ustawienia bezpieczeństwa | การตั้งค่าความปลอดภัย |  |
| 服务条款 | terms of service | términos del servicio | conditions d'utilisation | Nutzungsbedingungen | Условия использования | Termos de Serviço | syarat layanan | điều khoản dịch vụ | hizmet şartları | termini di servizio | gebruiksvoorwaarden | warunki korzystania z usługi | ข้อกำหนดในการให้บริการ | Document title; keep each locale's established casing |
| 隐私政策 | privacy policy | política de privacidad | politique de confidentialité | Datenschutzerklärung | Политика конфиденциальности | Política de Privacidade | kebijakan privasi | chính sách quyền riêng tư | gizlilik politikası | informativa sulla privacy | privacybeleid | polityka prywatności | นโยบายความเป็นส่วนตัว | Document title; keep each locale's established casing |
| 空状态 | empty state | estado vacío | état vide | Leerer Zustand | Пустое состояние | estado vazio | keadaan kosong | trạng thái trống | boş durum | stato vuoto | lege status | stan pusty | สถานะว่าง |  |
| 分页 | pagination | paginación | pagination | Paginierung | Постраничная навигация | paginação | paginasi | phân trang | sayfalama | paginazione | paginering | paginacja | การแบ่งหน้า |  |
| 排序 | sorting | ordenación | tri | Sortierung | Сортировка | ordenação | pengurutan | sắp xếp | sıralama | ordinamento | sortering | sortowanie | การเรียงลำดับ |  |
| 启用 | enabled | habilitado | activé | aktiviert | Включено | ativado | aktif | đã bật | etkin | attivato | ingeschakeld | włączone | เปิดใช้งาน | Status label |
| 禁用 | disabled | deshabilitado | désactivé | deaktiviert | Отключено | desativado | nonaktif | đã tắt | devre dışı | disattivato | uitgeschakeld | wyłączone | ปิดใช้งาน | Status label |
| 已过期 | expired | caducado | expiré | abgelaufen | Истекло | expirado | kedaluwarsa | đã hết hạn | süresi doldu | scaduto | verlopen | wygasło | หมดอายุ | Status label |
| 未知 | unknown | desconocido | inconnu | unbekannt | Неизвестно | desconhecido | tidak diketahui | không xác định | bilinmiyor | sconosciuto | onbekend | nieznane | ไม่ทราบ |  |
| 加载中 | loading | cargando | chargement en cours | Wird geladen | Загрузка | carregando | memuat | đang tải | yükleniyor | caricamento | laden | ładowanie | กำลังโหลด |  |
| 保存 | save | guardar | enregistrer | Speichern | Сохранить | salvar | simpan | lưu | kaydet | salva | opslaan | zapisz | บันทึก |  |
| 取消 | cancel | cancelar | annuler | Abbrechen | Отмена | cancelar | batal | hủy | iptal | annulla | annuleren | anuluj | ยกเลิก |  |
| 确认 | confirm | confirmar | confirmer | Bestätigen | Подтвердить | confirmar | konfirmasi | xác nhận | onayla | conferma | bevestigen | potwierdź | ยืนยัน |  |
| 删除 | delete | eliminar | supprimer | Löschen | Удалить | excluir | hapus | xóa | sil | elimina | verwijderen | usuń | ลบ |  |
| 编辑 | edit | editar | modifier | Bearbeiten | Изменить | editar | ubah | chỉnh sửa | düzenle | modifica | bewerken | edytuj | แก้ไข |  |
| 搜索 | search | buscar | rechercher | Suchen | Поиск | pesquisar | cari | tìm kiếm | ara | cerca | zoeken | wyszukaj | ค้นหา |  |
| 复制 | copy | copiar | copier | Kopieren | Копировать | copiar | salin | sao chép | kopyala | copia | kopiëren | kopiuj | คัดลอก |  |
| 重试 | retry | reintentar | réessayer | Erneut versuchen | Повторить | tentar novamente | coba lagi | thử lại | yeniden dene | riprova | opnieuw proberen | spróbuj ponownie | ลองอีกครั้ง |  |

Rules:

-   Placeholders (`{name}`, `{count, number}`) are copied verbatim; they are never translated.
-   Product names, OAuth/OIDC terms, HTTP methods, environment variables and configuration keys stay in English.
-   Prefer the glossary over a literal translation. If a term is missing, add a row here in the same change that introduces it.
-   French uses **vous**, German uses **du**, and Spanish uses **tú**. The Spanish UI uses the informal second person **tú** (`Inténtalo`, `Revisa tu correo`), not `usted` or `vosotros`; this applies to transactional emails and security prompts as well, and matches the convention for consumer software interfaces.
-   Russian uses the formal **вы** (plural verb forms), never **ты**. Buttons and actions use the infinitive (`Сохранить`), titles use nouns (`Вход`), and status labels use short participles or adjectives (`Включено`).
-   Brazilian Portuguese uses the informal **você** (third-person singular verb forms), never **tu**. Buttons and actions use the infinitive (`Salvar`); titles use a noun or an infinitive phrase (`Entrar`, `Recuperar senha`), never a second-person imperative; status labels use short adjectives or participles (`Ativado`).
-   Indonesian uses the formal **Anda**, never **kamu**. Labels and buttons use sentence case (`Simpan perubahan`), actions use active imperative verbs (`Masuk`, `Simpan`), and spelling follows standard KBBI forms (`kata sandi`, `kedaluwarsa`, `pengguna`).
-   Vietnamese uses **Bạn** (second person, used consistently). Labels and buttons use sentence case; actions use active imperative verbs (`Đăng nhập`, `Lưu`); spelling follows standard Vietnamese orthography.
-   Turkish uses the formal **siz** (second-person plural / polite form, e.g. `Hesabınız`, `Giriş yapın`). Labels and buttons use sentence case; actions use the polite imperative (`Giriş yapın`, `Kaydedin`); spelling follows standard TDK forms.
-   Italian uses the informal **tu** (second person singular, e.g. `Accedi`, `Il tuo account`). Labels and buttons use sentence case; actions use the imperative (`Accedi`, `Salva`, `Elimina`), titles use a noun or infinitive phrase, and status labels use short adjectives or participles (`Attivato`, `Scaduto`); spelling follows standard Italian orthography.
-   Dutch uses the informal **je** (second person singular, e.g. `Je account`, `Log in`), never `u`. Labels and buttons use sentence case; actions use the infinitive (`Inloggen`, `Opslaan`, `Verwijderen`), titles use a noun or infinitive phrase, and status labels use short adjectives or participles (`Ingeschakeld`, `Verlopen`); spelling follows standard Dutch orthography.
-   Polish uses the informal **ty** (second person singular, e.g. `Twoje konto`, `Zaloguj się`), never formal Pan/Pani. Labels and buttons use sentence case; actions use the imperative (`Zaloguj się`, `Zapisz`, `Usuń`), titles use a noun or infinitive phrase, and status labels use short adjectives or participles (`Włączone`, `Wygasło`); spelling follows standard Polish orthography with diacritics.
-   Thai uses a neutral polite UI style and omits ครับ/ค่ะ in labels and buttons; labels and buttons use concise noun or verb phrases, actions use common UI verbs (`เข้าสู่ระบบ`, `บันทึก`, `ยกเลิก`, `ลบ`, `แก้ไข`), titles use noun phrases, and status labels use short adjectives or participles (`เปิดใช้งาน`, `หมดอายุ`); spelling follows standard Thai orthography.

## 9. Translation batches and provenance

A batch is **one locale × six modules**. Every locale always has three batches, in this order:

| Batch | Modules | Notes |
| :--- | :--- | :--- |
| core | `app`, `common`, `errors`, `validation`, `auth`, `static` | Required for the first screen and auth flows |
| business | `profile`, `security`, `oauth`, `sso`, `demo`, `email` | User-facing business areas |
| admin | `admin`, `admin-users`, `admin-oauth`, `admin-sso`, `admin-logs`, `server-only` | Admin console and server-only messages |

Each batch must match `zh-CN` on keys, placeholders and value types, and must contain no `TODO:` values before it is considered done. Progress before a locale is enabled is tracked in `docs/plan/todo.md` and the phase records; `i18n/translation-provenance.json` is written once the locale is enabled (the ledger only accepts enabled non-`seo-ready` locales).

The ledger entry for a locale contains:

| Field | Meaning |
| :--- | :--- |
| `source` | How the translation was produced (tool, glossary, manual pass) |
| `reviewLevel` | `machine` or `machine+glossary` |
| `nativeReview` | Whether a native speaker has reviewed the locale |
| `readiness` | Must equal the Registry value (`draft` / `ui-ready` / `seo-ready`) |
| `reviewedModules` | Modules with completed native review |
| `pendingModules` | Modules translated but awaiting native review |
| `note` | Free-form context and the phase record link |
| `updatedAt` | Real calendar date (`YYYY-MM-DD`) |

`reviewedModules ∪ pendingModules` must cover all 18 modules exactly once, and the entry set must equal the enabled non-`seo-ready` locales in the Registry. The top-level `policy` block mirrors `TRANSLATION_POLICY` in `scripts/i18n/lib/translation-provenance.mjs`: batch size 6, batch order `core → business → admin`, `uiReadyRequiresNativeReview=false`, `seoReadyRequiresNativeReview=true`, and this glossary path.

Gates for a batch and for enabling a locale:

```bash
pnpm i18n:check-sync          # keys, placeholders and value types
pnpm i18n:check-provenance    # ledger fields and policy
pnpm i18n:check-fallback      # fallback chains and enabled locales
pnpm i18n:check               # full i18n gate
pnpm test:i18n                # runtime loader, catalog and provenance tests
```

`ui-ready` may be enabled with `nativeReview=false` after a `machine+glossary` pass; `seo-ready` still requires native review and a separate commit. A single-locale `seo-ready` pilot process, evidence template and required user inputs are defined in [the 2026-12-20 seo-ready pilot spec](../design/governance/2026-12-20-seo-ready-pilot.md). Run `pnpm i18n:check-seo-ready-pilot --locale <code>` as a read-only preflight before native review; it does not change Registry, provenance or SEO state. The full policy is in [i18n §13](/docs/standards/i18n#13-占位骨架翻译批次与启用口径阶段-20-d76--阶段-34-d181).

Further translation work is tracked in the project plan (`docs/plan/todo.md`) and roadmap (`docs/plan/roadmap.md`).
