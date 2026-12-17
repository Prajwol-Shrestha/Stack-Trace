import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// The test bot, only in dev and only with ?bot in the URL (docs/testing.md). Never in a production build.
if (import.meta.env.DEV && new URLSearchParams(location.search).has('bot')) void import('./dev/bot.js')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
