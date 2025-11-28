import React, { useEffect, useState } from 'react'
import { apiGet, apiPost, apiPut, apiDelete } from '../api'

export default function Dashboard({ token }){
  const [user, setUser] = useState(null)
  const [tasks, setTasks] = useState([])
  const [editId, setEditId] = useState(null)
  const [editTitle, setEditTitle] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [msg, setMsg] = useState('')
  const [type, setType] = useState('info')

  useEffect(()=>{ if(token){ loadUser(); loadTasks(); } }, [token])

  function note(m, t='info'){ setType(t); setMsg(m) }

  async function loadUser(){
    const r = await apiGet('/users/me', token)
    if(r.ok){ const d = await r.json(); setUser(d) }
  }
  async function loadTasks(){
    const r = await apiGet('/tasks', token)
    const d = await r.json()
    if(Array.isArray(d)) setTasks(d); else note(d?.detail || 'Failed to load tasks', 'danger')
  }

  async function createTask(e){
    e.preventDefault()
    const title = e.target.title.value
    const description = e.target.description.value
    const r = await apiPost('/tasks', { title, description }, token)
    const d = await r.json()
    if(r.ok){ note('Task created','success'); e.target.reset(); loadTasks() }
    else { note(d?.detail || 'Failed to create task','danger') }
  }

  function startEdit(t){ setEditId(t.id); setEditTitle(t.title); setEditDescription(t.description || '') }
  function cancelEdit(){ setEditId(null); setEditTitle(''); setEditDescription('') }

  async function saveEdit(e){
    e.preventDefault()
    const r = await apiPut(`/tasks/${editId}`, { title: editTitle, description: editDescription }, token)
    const d = await r.json()
    if(r.ok){ note('Task updated','success'); cancelEdit(); loadTasks() }
    else { note(d?.detail || 'Update failed','danger') }
  }

  async function remove(id){
    const r = await apiDelete(`/tasks/${id}`, token)
    if(r.ok){ note('Task deleted','success'); loadTasks() }
    else { const d = await r.json(); note(d?.detail || 'Delete failed','danger') }
  }

  return (
    <div className="container my-4" style={{maxWidth: 960}}>
      {msg && <div className={`alert alert-${type}`}>{msg}</div>}
      <div className="row g-4">
        <div className="col-md-5">
          <div className="card card-shadow">
            <div className="card-body">
              <h5 className="card-title">New Task</h5>
              <form className="mt-3" onSubmit={createTask}>
                <div className="mb-3">
                  <label className="form-label">Title</label>
                  <input name="title" className="form-control" placeholder="Task title" required />
                </div>
                <div className="mb-3">
                  <label className="form-label">Description</label>
                  <input name="description" className="form-control" placeholder="Optional details" />
                </div>
                <button type="submit" className="btn btn-primary w-100">Create Task</button>
              </form>
            </div>
          </div>
        </div>
        <div className="col-md-7">
          <div className="card card-shadow">
            <div className="card-body">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <h5 className="card-title mb-0">Tasks</h5>
                {user && <span className="badge text-bg-light">{user.email} · {user.is_admin ? 'Admin' : 'User'}</span>}
              </div>
              <ul className="list-group">
                {tasks.map(t => (
                  <li key={t.id} className="list-group-item d-flex align-items-center justify-content-between">
                    {editId === t.id ? (
                      <form onSubmit={saveEdit} className="d-flex w-100 gap-2">
                        <input value={editTitle} onChange={e=>setEditTitle(e.target.value)} className="form-control" />
                        <input value={editDescription} onChange={e=>setEditDescription(e.target.value)} className="form-control" />
                        <button type="submit" className="btn btn-sm btn-primary">Save</button>
                        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={cancelEdit}>Cancel</button>
                      </form>
                    ) : (
                      <>
                        <div className="me-2">
                          <div className="fw-semibold">{t.title}</div>
                          {t.description && <div className="muted small">{t.description}</div>}
                        </div>
                        <div className="d-flex gap-2">
                          <button className="btn btn-sm btn-outline-primary" onClick={()=>startEdit(t)}>Edit</button>
                          <button className="btn btn-sm btn-outline-danger" onClick={()=>remove(t.id)}>Delete</button>
                        </div>
                      </>
                    )}
                  </li>
                ))}
                {tasks.length === 0 && (
                  <li className="list-group-item text-center text-muted">No tasks yet</li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
