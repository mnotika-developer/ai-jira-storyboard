import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { StoryboardProvider } from './state/StoryboardProvider'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <StoryboardProvider>
        <App />
      </StoryboardProvider>
    </BrowserRouter>
  </StrictMode>,
)