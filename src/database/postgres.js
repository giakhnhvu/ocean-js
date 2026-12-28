import { Pool } from 'pg'

export const postgres_pool = new Pool({
  connectionString: process.env.POSTGRES_URL,
})
