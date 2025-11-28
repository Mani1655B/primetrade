import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { apiPost, API_BASE } from '../api'

export default function Login({ onLogin }){
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')
  const [type, setType] = useState('info')
  const nav = useNavigate()

  async function submit(e){
    e.preventDefault()
    const data = new URLSearchParams()
    data.append('username', email)
    data.append('password', password)
    const r = await apiPost('/auth/token', data, undefined, true)
    const d = await r.json()
    if(r.ok && d.access_token){
      onLogin(d.access_token)
      setType('success'); setMsg('Welcome back!')
      nav('/dashboard')
    } else { setType('danger'); setMsg(d?.detail || 'Login failed') }
  }

  return (
    <div className="container my-4" style={{maxWidth: 720}}>
      {msg && <div className={`alert alert-${type}`}>{msg}</div>}
      <div className="card card-shadow">
        <div className="card-body">
          <h5 className="card-title">Sign in</h5>
          <form className="mt-3" onSubmit={submit}>
            <div className="mb-3">
              <label className="form-label">Email</label>
              <input className="form-control" type="email" value={email} onChange={e=>setEmail(e.target.value)} required />
            </div>
            <div className="mb-3">
              <label className="form-label">Password</label>
              <input className="form-control" type="password" value={password} onChange={e=>setPassword(e.target.value)} required />
            </div>
            <button className="btn btn-success w-100" type="submit">Login</button>
          </form>
          <div className="mt-3 small text-muted">API base: {API_BASE}</div>
          <div className="mt-2">No account? <Link to="/register">Register</Link></div>
        </div>
      </div>
    </div>
  )
}
