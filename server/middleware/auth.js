import jwt from 'jsonwebtoken'

export function requireAuth(req, res, next) {
  const hdr = req.headers.authorization || ''
  const token = hdr.startsWith('Bearer ') ? hdr.slice(7) : null
  const qToken = req.query?.token || null
  const finalToken = token || qToken
  if (!finalToken) return res.status(401).json({ error: 'unauthorized' })
  try {
    const payload = jwt.verify(finalToken, process.env.JWT_SECRET || 'devsecret')
    req.user = payload
    next()
  } catch {
    return res.status(401).json({ error: 'unauthorized' })
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    const r = req.user?.role
    if (!r || !roles.includes(r)) return res.status(403).json({ error: 'forbidden' })
    next()
  }
}