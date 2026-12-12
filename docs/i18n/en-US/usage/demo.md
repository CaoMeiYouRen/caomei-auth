# Demo mode

<!-- zh-source: docs/usage/demo.md -->

## 0. Administrator and user accounts

### Administrator

Username: demo_admin
Nickname: Demo administrator
Email: demo_admin@example.com
Purpose: to demonstrate the administrator view

### User

Username: demo_user
Nickname: Demo user
Email: demo_user@example.com
Purpose: to demonstrate the user view

## 1. Environment variable configuration

**New environment variables**

-   `NUXT_PUBLIC_DEMO_MODE` - enable Demo mode
-   `DEMO_PASSWORD` - the Demo account password. Default: `Demo@123456`

**Files to change:**

1. .env.example - add the Demo mode configuration
2. env.ts - export the Demo mode environment variables
3. nuxt.config.ts - add the Demo mode configuration to runtimeConfig

## 2. Fake data generator

**New files:**

1. `server/utils/demo-data-generator.ts` - fake data generation utility
2. `types/demo.d.ts` - Demo mode type definitions

**The features include:**

-   Generating fake user data (desensitized)
-   Generating fake OAuth application data
-   Generating fake sign-in log data
-   Generating fake SSO provider data

## 3. Database isolation

**Approach:**

-   In Demo mode use a sqlite database with the path set to `:memory:` to enable in-memory mode
-   Intercept all write operations to prevent changes to real data
-   Provide read-only fake data endpoints

**Files to change:**

1. index.ts - database connection logic
2. check-admin.ts - administrator permission check

## 4. API changes

**API endpoints to change:**

**Admin panel endpoints:**

-   `server/api/admin/users/*` - user management endpoints
-   `server/api/admin/oauth/applications/*` - OAuth application management endpoints
-   `server/api/admin/logs/*` - log statistics endpoints
-   `server/api/admin/sso/providers/*` - SSO provider management endpoints

**Changes:**

-   Return fake data in Demo mode
-   Block all write operations (POST, PUT, DELETE)
-   Return a success response without actually performing the operation

## 5. Frontend page adaptation

**Pages to change:**

-   users.vue - user management page
-   `pages/admin/oauth/clients.vue` - OAuth application management page
-   logs.vue - log statistics page
-   providers.vue - SSO provider management page

**Changes:**

-   Add a Demo mode marker and prompt
-   Write operations are rejected by server middleware, and the frontend shows a Toast / text hint (the operation interception dialog has been removed)
-   Keep the interface fully functional while not actually performing any modification

## 6. UI components and prompts

**Frontend components:**

1. `components/demo-mode-banner.vue` - Demo mode banner
2. `components/demo-mode-dialog.vue` and `useDemoModeGuard` were removed in phase 4 P5, and no frontend interception dialog will be added again

**Layout changes:**

1. admin.vue - add the Demo mode prompt to the admin panel layout

## 7. Middleware and permission control

**New middleware:**

1. `middleware/demo-mode.ts` - Demo mode check middleware
2. `server/middleware/demo-guard.ts` - server-side Demo mode guard

**Features:**

-   Detect the Demo mode state
-   Intercept dangerous operations
-   Provide access to fake data

## 8. Security considerations

**Data desensitization:**

-   Email addresses: `user***@example.com`
-   Phone numbers: `138****1234`
-   IP addresses: `192.168.*.*`
-   Real names replaced with pseudonyms

**Operation restrictions:**

-   No modify or delete operations
-   No sending of emails/SMS
-   No file uploads
-   No changes to sensitive configuration
-   No registration of new users

## 9. Implementation steps

**Phase 1: Infrastructure**

1. Add the environment variable configuration
2. Create the fake data generator
3. Implement the database isolation mechanism

**Phase 2: API changes**

1. Change the admin panel API endpoints
2. Add Demo mode detection logic
3. Implement the operation interception mechanism

**Phase 3: Frontend adaptation**

1. Change the admin panel pages
2. Add the Demo mode prompt component
3. Implement the operation feedback mechanism

**Phase 4: Testing and optimization**

1. Test the Demo mode features thoroughly
2. Improve the user experience
3. Complete the documentation

## 10. Configuration example

```env
# Demo mode configuration
NUXT_PUBLIC_DEMO_MODE=true
DEMO_PASSWORD=Demo@123456
```
