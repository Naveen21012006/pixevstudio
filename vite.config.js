import react from '@vitejs/plugin-react'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer, defineConfig } from 'vite'

// Puts the first screen into index.html, so it shows before the script has arrived.
const firstScreen = () => ({
  name: 'first-screen',
  apply: 'build',
  async transformIndexHtml(html) {
    let server
    try {
      server = await createServer({
        configFile: false,
        root: import.meta.dirname,
        plugins: [react()],
        appType: 'custom',
        logLevel: 'error',
        server: { middlewareMode: true, hmr: false, ws: false, watch: null },
        optimizeDeps: { noDiscovery: true },
      })
      const { default: FirstScreen } = await server.ssrLoadModule('/src/components/FirstScreen.jsx')
      const markup = renderToStaticMarkup(createElement(FirstScreen))
      return html.replace('<div id="root"></div>', () => `<div id="root">${markup}</div>`)
    } catch (error) {
      // The page works without it, so don't stop the build.
      console.warn('index.html was built without its first screen.', error)
      return html
    } finally {
      await server?.close()
    }
  },
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), firstScreen()],
})
