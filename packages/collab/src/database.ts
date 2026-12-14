import { Pool } from 'pg'
import dotenv from 'dotenv'
import * as Y from 'yjs'

dotenv.config()

export type DB = {
  fetch: (documentName: string) => Promise<Uint8Array | null>
  store: (documentName: string, state: Uint8Array, document: Y.Doc) => Promise<void>
}

export function createDB(): DB {
  const dbType = process.env.DB_PROVIDER || 'postgresql'

  const toNoteId = (documentName: string) => documentName.replace(/^note@/, '')
  const getMetadata = (document: Y.Doc) => {
    const metaMap = document.getMap('metadata')
    return {
      title: metaMap.get('title') || '',
      icon: metaMap.get('icon') || null,
      cover: metaMap.get('cover') || null,
      role: metaMap.get('role') || null,
      properties: metaMap.get('properties') || null,
    }
  }
  const buildMetaUpdate = (document: Y.Doc) => {
    const metaMap = document.getMap('metadata')
    const fields: string[] = []
    const values: unknown[] = []

    const push = (col: string, val: unknown) => {
      fields.push(col)
      values.push(val)
    }

    if (metaMap.has('title')) push('title', metaMap.get('title') ?? '')
    if (metaMap.has('icon')) push('icon', metaMap.get('icon') ?? null)
    if (metaMap.has('cover')) push('cover', metaMap.get('cover') ?? null)
    if (metaMap.has('role')) push('role', metaMap.get('role') ?? null)
    if (metaMap.has('properties')) push('properties', metaMap.get('properties') ?? null)

    return { fields, values }
  }

  const database = process.env.DB_DATABASE
  const user = process.env.DB_USERNAME
  const password = process.env.DB_PASSWORD
  const host = process.env.DB_HOST
  const port = process.env.DB_PORT

  const url = `postgres://${user}:${password}@${host}:${port}/${database}`
  const pool = new Pool({ connectionString: url })

  return {
    fetch: async (documentName) => {
      const id = toNoteId(documentName)
      const { rows } = await pool.query(
        'SELECT doc FROM note WHERE id = $1',
        [id],
      )
      return rows[0]?.doc ?? null
    },
    store: async (documentName, state, document) => {
      const id = toNoteId(documentName)
      const { fields, values } = buildMetaUpdate(document)
      console.log('fields', fields)
      console.log('values', values)

      const setClauses = ['doc = $2']
      const params: unknown[] = [id, Buffer.from(state)]

      fields.forEach((col, i) => {
        setClauses.push(`${col} = $${i + 3}`)
        params.push(values[i])
      })
      setClauses.push('update_time = NOW()')

      try {
        const { rowCount } = await pool.query(
          `UPDATE note SET ${setClauses.join(', ')} WHERE id = $1`,
          params,
        )
        if (rowCount === 0) {
          console.warn(`[DB.store] note row not found: ${id}, state dropped`)
        }
      } catch (err) {
        console.error(`[DB.store] failed for ${id}`, err)
        throw err
      }
    }
  }
}

