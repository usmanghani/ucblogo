import { useCallback, useEffect, useRef, useState } from 'react'
import { accountApi, type AccountUser, type SavedProgram } from './api'

export const LOCAL_PROGRAMS_KEY = 'logo-teacher.programs.v1'
const MAX_LOCAL = 50

function readLocal(key = LOCAL_PROGRAMS_KEY): SavedProgram[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
    return Array.isArray(saved) ? saved.filter(item => item && typeof item.id === 'string' && typeof item.title === 'string' && typeof item.source === 'string') : []
  } catch { return [] }
}
function writeLocal(programs: SavedProgram[], key = LOCAL_PROGRAMS_KEY) {
  try {
    if (programs.length) localStorage.setItem(key, JSON.stringify(programs))
    else localStorage.removeItem(key)
  } catch { throw new Error('This browser would not save the program. Its storage may be full or blocked.') }
}

/**
 * The student's own example programs. Anonymous students keep them in this browser.
 * Signed-in students keep them in their account, and programs saved before signing in
 * move into the account the first time they do.
 */
export function usePrograms(user: AccountUser | null) {
  const [programs, setPrograms] = useState<SavedProgram[]>(readLocal)
  const [error, setError] = useState<string | null>(null)
  const email = user?.email ?? null
  const signedIn = useRef(email)
  signedIn.current = email

  useEffect(() => {
    if (!email) { setPrograms(readLocal()); return }
    let current = true
    const queue = LOCAL_PROGRAMS_KEY + ':' + email
    let busy = false
    const sync = async () => {
      if (busy) return
      busy = true
      try {
        // Oldest first, so the account lists them in the order they were made.
        for (const key of [LOCAL_PROGRAMS_KEY, queue]) {
          for (const program of readLocal(key).reverse()) {
            if (!current) return
            await accountApi.saveProgram(program.title, program.source)
            writeLocal(readLocal(key).filter(item => item.id !== program.id), key)
          }
        }
        const mine = await accountApi.listPrograms()
        if (current) { setPrograms([...readLocal(queue), ...mine]); setError(null) }
      } catch (problem) {
        if (current) setError(problem instanceof Error ? problem.message : 'Could not load your programs.')
      } finally { busy = false }
    }
    void sync()
    window.addEventListener('online', sync)
    return () => { current = false; window.removeEventListener('online', sync) }
  }, [email])

  const save = useCallback(async (title: string, source: string) => {
    const name = title.trim()
    if (!name) throw new Error('Give your program a name.')
    if (!source.trim()) throw new Error('There is no program to save yet.')
    if (signedIn.current && !navigator.onLine) {
      const key = LOCAL_PROGRAMS_KEY + ':' + signedIn.current
      const program = { id: crypto.randomUUID(), title: name.slice(0,80), source, updatedAt: new Date().toISOString() }
      writeLocal([program, ...readLocal(key)], key)
      setPrograms(previous => [program, ...previous])
      setError('Saved on this device. Waiting for connection.')
      return
    }
    if (signedIn.current) {
      const program = await accountApi.saveProgram(name, source)
      setPrograms(previous => [program, ...previous])
      return
    }
    const local = readLocal()
    if (local.length >= MAX_LOCAL) throw new Error(`This browser can keep ${MAX_LOCAL} programs. Delete one, or sign in to keep more.`)
    const next = [{ id: crypto.randomUUID(), title: name.slice(0, 80), source, updatedAt: new Date().toISOString() }, ...local]
    writeLocal(next)
    setPrograms(next)
  }, [])

  const remove = useCallback(async (id: string) => {
    const key = LOCAL_PROGRAMS_KEY + ':' + signedIn.current
    if (signedIn.current && readLocal(key).some(item => item.id === id)) {
      writeLocal(readLocal(key).filter(item => item.id !== id), key)
    } else if (signedIn.current) await accountApi.deleteProgram(id)
    else writeLocal(readLocal().filter(program => program.id !== id))
    setPrograms(previous => previous.filter(program => program.id !== id))
  }, [])

  return { programs, save, remove, error, where: email ? 'account' as const : 'browser' as const }
}

export type Programs = ReturnType<typeof usePrograms>
