import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { store } from './store/store'
import { initSocket } from './api/socket'
import './index.css'
import App from './App.jsx'

// Initialiser Socket.IO
initSocket();

// Exposer le store pour le débogage
window.store = store;

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
)

