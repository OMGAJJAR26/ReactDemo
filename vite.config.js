import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://categorizr.com/emailserver',
        changeOrigin: true,
        secure: false,
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq, req) => {
            Object.keys(req.headers).forEach((key) => {
              proxyReq.setHeader("Accesstoken", req.headers["accesstoken"]);
            });
          });
        },
      },
      
    },
  },
})
