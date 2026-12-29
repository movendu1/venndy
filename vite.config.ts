import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const SERVER_ENV_KEYS = [
  'GEMINI_API_KEY',
  'GEMINI_MODEL',
  'UPSTASH_REDIS_REST_URL',
  'UPSTASH_REDIS_REST_TOKEN',
] as const

function syncServerEnv(env: Record<string, string>): void {
  // Server-only env hydration; keys without VITE_ prefix are never exposed to client bundles
  for (const key of SERVER_ENV_KEYS) {
    if (env[key] && !process.env[key]) {
      process.env[key] = env[key]
    }
  }
}

function vennJudgeDevPlugin(env: Record<string, string>): Plugin {
  return {
    name: 'venn-dive-judge-middleware',
    configureServer(server) {
      syncServerEnv(env)
      server.middlewares.use('/api/judge', async (req, res) => {
        try {
          const judgeModule = (await server.ssrLoadModule('/api/judge.ts')) as {
            handleNodeRequest: (req: unknown, res: unknown, apiKey?: string) => Promise<void>
          }
          await judgeModule.handleNodeRequest(req, res, env.GEMINI_API_KEY)
        } catch {
          res.statusCode = 200
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ offline: true, reason: 'api_error' }))
        }
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react(), tailwindcss(), vennJudgeDevPlugin(env)],
  }
})
