import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles.css'

// FastAPI permits the localhost Vite origin in development. Keep the browser
// origin consistent when a numeric loopback URL was entered manually.
if (window.location.hostname === '127.0.0.1') {
  window.location.replace(window.location.href.replace('://127.0.0.1', '://localhost'))
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
