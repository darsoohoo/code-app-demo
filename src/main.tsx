import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// 1. Mount the React application and ask React to render App.
// StrictMode can repeat render/effect checks in development; the numbered
// comments describe one logical initial-load cycle.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
