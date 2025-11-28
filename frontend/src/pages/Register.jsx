import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { apiPost } from '../api'

export default function Register(){
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')
  const [type, setType] = useState('info')
  const nav = useNavigate()

  async function submit(e){
    e.preventDefault()
    const r = await apiPost('/auth/register', { email, password })
    const d = await r.json()
    if(r.ok){ setType('success'); setMsg('Registered! You can now login.'); setTimeout(()=>nav('/login'), 600) }
    else { setType('danger'); setMsg(d?.detail || 'Registration failed') }
  }

  return (
    <div className="container my-4" style={{maxWidth: 720}}>
      {msg && <div className={`alert alert-${type}`}>{msg}</div>}
      <div className="card card-shadow">
        <div className="card-body">
          <h5 className="card-title">Create an account</h5>
          <form className="mt-3" onSubmit={submit}>
            <div className="mb-3">
              <label className="form-label">Email</label>
              <input className="form-control" type="email" value={email} onChange={e=>setEmail(e.target.value)} required />
            </div>
            <div className="mb-3">
              <label className="form-label">Password</label>
              <input className="form-control" type="password" value={password} onChange={e=>setPassword(e.target.value)} required />
            </div>
            <button className="btn btn-primary w-100" type="submit">Register</button>
          </form>
          <div className="mt-2">Already have an account? <Link to="/login">Login</Link></div>
        </div>
      </div>
    </div>
  )
}
