import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import kboSchedule from './api/kbo-schedule.ts'
import kboPreview from './api/kbo-preview.ts'
import kboStandings from './api/kbo-standings.ts'
import kboNews from './api/kbo-news.ts'

type ApiHandler = (request: Request) => Promise<Response>

/**
 * `npm run dev` 에는 서버리스 런타임이 없다.
 * 배포 환경과 똑같은 `/api/...` 경로를 개발 서버에서도 쓸 수 있도록
 * 같은 핸들러를 미들웨어로 연결한다. (구현이 한 곳에만 존재하게 된다)
 */
function kboApiDevServer(routes: Record<string, ApiHandler>): Plugin {
  return {
    name: 'kbo-api-dev-server',
    configureServer(server) {
      for (const [path, handler] of Object.entries(routes)) {
        server.middlewares.use(path, async (req, res) => {
          const { search } = new URL(req.url ?? '/', 'http://localhost')
          const response = await handler(new Request(`http://localhost${path}${search}`))

          res.statusCode = response.status
          response.headers.forEach((value, key) => res.setHeader(key, value))
          res.end(await response.text())
        })
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    kboApiDevServer({
      '/api/kbo-schedule': kboSchedule,
      '/api/kbo-preview': kboPreview,
      '/api/kbo-standings': kboStandings,
      '/api/kbo-news': kboNews,
    }),
  ],
  server: {
    // 기본값으로 두면 IPv6(::1)에만 열려서, localhost 를 127.0.0.1 로 해석하는
    // 브라우저에서는 "연결 거부"가 난다. true 로 두면 IPv4/IPv6 양쪽에 열린다.
    // 같은 와이파이의 휴대폰에서 접속해 모바일 화면을 확인할 때도 필요하다.
    host: true,
  },
})
