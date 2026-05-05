import { useState, useEffect } from 'react'
import { API } from './App.jsx'

export default function Feed({ token, onLogout }) {
  const [posts, setPosts] = useState([])
  const [title, setTitle] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [caption, setCaption] = useState('')
  const [error, setError] = useState('')

  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }

  async function loadPosts() {
    const res = await fetch(`${API}/api/posts`, { headers })
    if (res.status === 401) return onLogout()
    const data = await res.json()
    setPosts(data)
  }

  useEffect(() => { loadPosts() }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const res = await fetch(`${API}/api/posts`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ title, image_url: imageUrl, caption }),
    })
    const data = await res.json()
    if (!res.ok) return setError(data.error)
    setTitle('')
    setImageUrl('')
    setCaption('')
    loadPosts()
  }

  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>🐱 Cat Posts</h2>
        <button onClick={onLogout}>Log Out</button>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 8, margin: '16px 0' }}>
        <input placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} required />
        <input placeholder="Image URL" value={imageUrl} onChange={e => setImageUrl(e.target.value)} required />
        <input placeholder="Caption (optional)" value={caption} onChange={e => setCaption(e.target.value)} />
        {error && <p style={{ color: 'red' }}>{error}</p>}
        <button type="submit">Post</button>
      </form>

      <hr />

      {posts.length === 0 && <p>No posts yet. Add one above!</p>}
      {posts.map(post => (
        <div key={post.id} style={{ marginBottom: 24 }}>
          <strong>{post.title}</strong>
          <img src={post.image_url} alt={post.title} style={{ display: 'block', width: '100%', margin: '8px 0' }} />
          {post.caption && <p>{post.caption}</p>}
          <small style={{ color: 'gray' }}>{new Date(post.created_at).toLocaleString()}</small>
          <hr />
        </div>
      ))}
    </div>
  )
}