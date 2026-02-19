import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { useFirebaseAuth } from './lib/useFirebaseAuth'

function AppWithAuth() {
  useFirebaseAuth()
  return <App />
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppWithAuth />
  </StrictMode>,
)
