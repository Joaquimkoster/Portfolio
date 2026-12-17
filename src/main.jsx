import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// Development only: print runtime errors on the page, so problems on a phone
// (where there is no console at hand) can be read straight from the screen.
if (import.meta.env.DEV) {
  const showError = (message) => {
    let box = document.getElementById('dev-error')
    if (!box) {
      box = document.createElement('pre')
      box.id = 'dev-error'
      box.style.cssText = 'position:fixed;inset:auto 8px 8px;z-index:99999;max-height:60vh;overflow:auto;margin:0;padding:12px;background:#2a0b0b;color:#ffb4b4;border:1px solid #ff5c5c;font:12px/1.5 monospace;white-space:pre-wrap;word-break:break-word'
      document.body.append(box)
    }
    box.textContent += `${message}\n\n`
  }
  window.addEventListener('error', (event) => showError(event.error?.stack || event.message))
  window.addEventListener('unhandledrejection', (event) => showError(`Promise: ${event.reason?.stack || event.reason}`))
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
