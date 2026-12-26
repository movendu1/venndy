import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function vennJudgeDevPlugin(geminiApiKey?: string): Plugin {
  return {
    name: 'venn-dive-judge-middleware',
    configureServer(server) {
      server.middlewares.use('/api/judge', async (req, res) => {
        try {
          const judgeModule = (await server.ssrLoadModule('/api/judge.ts')) as {
            handleNodeRequest: (req: unknown, res: unknown, apiKey?: string) => Promise<void>
          }
          await judgeModule.handleNodeRequest(req, res, geminiApiKey)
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
  // Server-only env load; GEMINI_API_KEY is never exposed to client bundles
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react(), tailwindcss(), vennJudgeDevPlugin(env.GEMINI_API_KEY)],
  }
})
