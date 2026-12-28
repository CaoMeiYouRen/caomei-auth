import path from 'path'
import fs from 'fs-extra'
import { API_EXPOSE_VERSION } from '@/utils/shared/env'
import { resolveApiVersionData } from '@/utils/shared/api-exposure'

export default defineEventHandler(async () => {
    let version: string | undefined
    if (API_EXPOSE_VERSION) {
        try {
            const pkg = await fs.readJSON(path.resolve('./package.json')) as { version?: string }
            version = pkg.version
        } catch (e) {
            logger.error('Failed to read package.json:', e)
        }
    }
    return {
        statusCode: 200,
        statusMessage: 'OK',
        message: 'Hello, Caomei Auth!',
        data: resolveApiVersionData({ exposeVersion: API_EXPOSE_VERSION, version }),
    }
})
