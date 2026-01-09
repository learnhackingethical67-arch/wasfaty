import dotenv from 'dotenv'
import mysql from 'mysql2/promise'

dotenv.config()

const host = process.env.DB_HOST || '127.0.0.1'
const user = process.env.DB_USER || 'root'
const password = process.env.DB_PASSWORD || ''
const database = process.env.DB_NAME || 'wasfaty'

try {
  const conn = await mysql.createConnection({ host, user, password })
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${database}\``)
  await conn.end()
} catch {}

const pool = mysql.createPool({
  host,
  user,
  password,
  database,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
})

export async function query(sql, params) {
  const [rows] = await pool.execute(sql, params)
  return rows
}

export default pool