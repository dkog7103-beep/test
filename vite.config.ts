import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import kboSchedule from './api/kbo-schedule.ts'

/**
 * `npm run dev`에는 서버리스 런타임이 없다.
 * 배포 환경과 똑같은 `/api/kbo-schedule` 경로를 개발 서버에서도 쓸 수 있도록
 * 같은 핸들러를 미들웨어로 연결한다. (구현이 한 곳에만 존재하게 된다)
 */
function kboApiDevServer(): Plugin {
  return {
    name: 'kbo-api-dev-server',
    configureServer(server) {
      server.middlewares.use('/api/kbo-schedule', async (req, res) => {
        const { search } = new URL(req.url ?? '/', 'http://localhost')
        const response = await kboSchedule(
          new Request(`http://localhost/api/kbo-schedule${search}`),
        )

        res.statusCode = response.status
        response.headers.forEach((value, key) => res.setHeader(key, value))
        res.end(await response.text())
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), kboApiDevServer()],
})
