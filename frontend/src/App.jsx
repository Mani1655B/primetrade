import React, { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom'
import { apiGet } from './api'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'

export default function App(){
  const [token, setToken] = useState(localStorage.getItem('token') || '')
  const [user, setUser] = useState(null)

  useEffect(()=>{ if(token){ loadUser(); } }, [token])

  function onLogin(newToken){ localStorage.setItem('token', newToken); setToken(newToken) }

  async function loadUser(){
    const r = await apiGet('/users/me', token)
    if(r.ok){ const d = await r.json(); setUser(d); }
  }
  function logout(){ localStorage.removeItem('token'); setToken(''); setUser(null) }

  const Protected = ({ children }) => token ? children : <Navigate to="/login" replace />

  return (
    <BrowserRouter>
      <nav className="navbar navbar-expand-lg bg-body-tertiary">
        <div className="container">
          <Link to="/" className="navbar-brand brand-gradient fw-semibold text-decoration-none">Primetrade</Link>
          <div className="d-flex align-items-center gap-2">
            {!token && (
              <>
                <Link className="btn btn-outline-primary btn-sm" to="/login">Login</Link>
                <Link className="btn btn-primary btn-sm" to="/register">Register</Link>
              </>
            )}
            {token && user && <span className="badge text-bg-primary">{user.email}</span>}
            {token && <button className="btn btn-outline-secondary btn-sm" onClick={logout}>Logout</button>}
          </div>
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<Navigate to={token ? '/dashboard' : '/login'} replace />} />
        <Route path="/login" element={<Login onLogin={onLogin} />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Protected><Dashboard token={token} /></Protected>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
