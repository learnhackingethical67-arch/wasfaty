const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000'

function getToken() {
  return localStorage.getItem('auth_token') || ''
}

export function setToken(t) {
  if (t) localStorage.setItem('auth_token', t)
  else localStorage.removeItem('auth_token')
}

export async function apiPost(path, body) {
  const res = await fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
    body: JSON.stringify(body)
  })
  return res.json()
}

export async function apiGet(path) {
  const res = await fetch(`${baseUrl}${path}`, {
    headers: { Authorization: `Bearer ${getToken()}` }
  })
  return res.json()
}

export async function apiPatch(path, body) {
  const res = await fetch(`${baseUrl}${path}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
    body: JSON.stringify(body)
  })
  return res.json()
}

export { baseUrl }