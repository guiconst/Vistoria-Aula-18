import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { defineCustomElements } from '@ionic/pwa-elements/loader'
import App from './App'
import { AuthProvider } from './context/AuthContext'
import './index.css'

// Habilita a câmera no navegador (testes via npm run dev). No Android usa a câmera nativa.
defineCustomElements(window)

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </HashRouter>
  </React.StrictMode>
)
