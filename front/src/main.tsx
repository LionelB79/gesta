import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { App } from './app/router'
import { AuthProvider } from './shared/auth/AuthProvider'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
  <AuthProvider>
    <App />
  </AuthProvider>
</StrictMode>
)
