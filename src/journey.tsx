import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import { readHiddenData, type HiddenData } from './lib/hidden'
import { measureFingerprint, open, thumbnail } from './lib/image'
import type { Generation } from './lib/passes'

export interface Photo {
  name: string
  bytes: number
  canvas: HTMLCanvasElement
  /** The size of the picture in the file. Larger than the canvas when a very big photo was scaled down. */
  fileWidth: number
  fileHeight: number
  preview: string
  hidden: HiddenData
  fingerprint: string
  isSample: boolean
}

/** What a platform did to the photo at stop 2. */
export interface UploadResult {
  id: string
  name: string
  canvas: HTMLCanvasElement
  bytes: number
  width: number
  height: number
  detailLeft: number
  bitsChanged: number
  keepsHiddenData: boolean
}

export interface Findings {
  uploads: UploadResult[]
  chosenUpload: string
  faces: number | null
  lastPass: Generation | null
  /** Set when the photo was redrawn live by the program on this computer. */
  redrawn: { rounds: number; lastWords: string } | null
  /** True once the visitor asked for the real street map, which tells a map service the area. */
  mapAsked: boolean
}

const EMPTY: Findings = { uploads: [], chosenUpload: 'instagram', faces: null, lastPass: null, redrawn: null, mapAsked: false }

interface Journey {
  photo: Photo | null
  status: 'idle' | 'loading' | 'error'
  error: string | null
  findings: Findings
  board: (file: Blob, name: string, isSample: boolean) => Promise<void>
  leave: () => void
  fail: (message: string) => void
  note: (patch: Partial<Findings>) => void
}

const Ctx = createContext<Journey | null>(null)

export function JourneyProvider({ children }: { children: ReactNode }) {
  const [photo, setPhoto] = useState<Photo | null>(null)
  const [status, setStatus] = useState<Journey['status']>('idle')
  const [error, setError] = useState<string | null>(null)
  const [findings, setFindings] = useState<Findings>(EMPTY)

  // Counts requests, so a slow photo cannot replace one chosen after it.
  const latest = useRef(0)

  const fail = useCallback((message: string) => {
    latest.current++
    setStatus('error')
    setError(message)
  }, [])

  const board = useCallback(async (file: Blob, name: string, isSample: boolean) => {
    const mine = ++latest.current
    setStatus('loading')
    setError(null)
    try {
      const [{ canvas, fileWidth, fileHeight }, hidden] = await Promise.all([open(file), readHiddenData(file)])
      if (latest.current !== mine) return
      setFindings(EMPTY)
      setPhoto({
        name,
        bytes: file.size,
        canvas,
        fileWidth,
        fileHeight,
        preview: thumbnail(canvas, 1400),
        hidden,
        fingerprint: measureFingerprint(canvas),
        isSample,
      })
      setStatus('idle')
    } catch {
      if (latest.current !== mine) return
      setStatus('error')
      setError('That file could not be opened as a picture. Try a JPEG or PNG photo.')
    }
  }, [])

  const leave = useCallback(() => {
    latest.current++
    setPhoto(null)
    setFindings(EMPTY)
    setStatus('idle')
    setError(null)
  }, [])

  const note = useCallback((patch: Partial<Findings>) => setFindings((f) => ({ ...f, ...patch })), [])

  const value = useMemo(
    () => ({ photo, status, error, findings, board, leave, fail, note }),
    [photo, status, error, findings, board, leave, fail, note],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useJourney(): Journey {
  const j = useContext(Ctx)
  if (!j) throw new Error('useJourney must be used inside JourneyProvider')
  return j
}

export interface StopInfo {
  id: string
  name: string
  short: string
  line: string
}

/** The route. Colours are defined in styles.css as --line-1 to --line-6. */
export const STOPS: StopInfo[] = [
  { id: 'hidden', name: 'What’s hidden in the file', short: 'Hidden data', line: 'The file carries more than the picture.' },
  { id: 'upload', name: 'You upload it', short: 'Upload', line: 'Each platform shrinks it in its own way.' },
  { id: 'machine', name: 'A machine looks at it', short: 'Machine', line: 'Software reads it before any person does.' },
  { id: 'passed', name: 'It gets passed along', short: 'Passed along', line: 'Screenshots, crops and re-posts wear it down.' },
  { id: 'redrawn', name: 'AI describes it and redraws it', short: 'Redrawn', line: 'Words in, a different picture out.' },
  { id: 'receipt', name: 'Your receipt', short: 'Receipt', line: 'What was lost, and what was learned about you.' },
]
