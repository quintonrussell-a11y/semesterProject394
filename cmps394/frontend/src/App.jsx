import { useState } from 'react'
import Login from './Login.jsx'
import Feed from './Feed.jsx'

export const API = import.meta.env.VITE_API_URL || 'http://localhost:4000'

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('token'))

  function handleLogin(tok) {
    localStorage.setItem('token', tok)
    setToken(tok)
  }

  function handleLogout() {
    localStorage.removeItem('token')
    setToken(null)
  }

  return token ? <Feed token={token} onLogout={handleLogout} /> : <Login onLogin={handleLogin} />
}