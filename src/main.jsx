import { StrictMode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/anybody/wdth.css'
import '@fontsource-variable/anek-tamil/wdth.css'
import './index.css'
import App from './App.jsx'

const root = createRoot(document.getElementById('root'))

// Drawn at once, so the page is there when the browser looks for the #section in
// the address, or for the place the visitor was at before a reload.
flushSync(() => {
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})

// A link in the first screen may have been tapped before its section was there.
const [visit] = performance.getEntriesByType('navigation')
if (window.location.hash && visit?.type === 'navigate') {
  document.getElementById(window.location.hash.slice(1))?.scrollIntoView()
}
