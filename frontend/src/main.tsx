import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { BrowserRouter } from 'react-router-dom' // Pastikan ini ada
import { Provider } from 'react-redux'       // Pastikan ini ada (untuk Store)
import { store } from './lib/store'          // Pastikan ini ada (untuk Store)

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store}>      {/* Redux Store */}
      <BrowserRouter>             {/* Router Utama (Hanya disini) */}
        <App />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>,
)