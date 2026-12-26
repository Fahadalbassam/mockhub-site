"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import dynamic from "next/dynamic"

/*
 * One call at a time, kept above every page (like Meet or Zoom):
 * - on its conversation the call covers only the chat (CallPanel inline);
 * - anywhere else on the site it shrinks to a floating card;
 * - "Pop out" opens it in its own always-on-top window (Document
 *   Picture-in-Picture, where the browser supports it), so it stays in view
 *   when you switch tabs or apps. Browsers only allow that on a click.
 * Ending the call posts a "call ended" line to its conversation.
 */

type Call = { name: string; video: boolean; href: string; startedAt: number; connectedAt: number | null }
type Ctx = {
  call: Call | null
  muted: boolean
  camera: boolean
  start: (c: { name: string; video: boolean; href: string }) => void
  end: () => void
  toggleMute: () => void
  toggleCamera: () => void
  /** The chat showing this call inline registers here, so the floating card hides. */
  inline: (on: boolean) => void
  popOut: () => void
  canPopOut: boolean
}

/* The call card (avatars, controls) only loads once a call starts. */
const CallFloating = dynamic(() => import("@/components/messages/call-panel").then((m) => m.CallFloating), { ssr: false })
const CallPanelLazy = dynamic(() => import("@/components/messages/call-panel").then((m) => m.CallPanel), { ssr: false })

const CallContext = React.createContext<Ctx | null>(null)
export const useCall = () => React.useContext(CallContext)
export const CALL_ENDED = "mockhub:call-ended"

export function useTick(on: boolean) {
  const [, set] = React.useState(0)
  React.useEffect(() => {
    if (!on) return
    const id = setInterval(() => set((n) => n + 1), 1000)
    return () => clearInterval(id)
  }, [on])
}

export function clock(call: Call | null) {
  if (!call?.connectedAt) return null
  const s = Math.max(0, Math.floor((Date.now() - call.connectedAt) / 1000))
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`
}

type PipWindow = Window & { document: Document }
declare global {
  interface Window {
    documentPictureInPicture?: { requestWindow: (o?: { width?: number; height?: number }) => Promise<PipWindow> }
  }
}

export function CallProvider({ children }: { children: React.ReactNode }) {
  const [call, setCall] = React.useState<Call | null>(null)
  const [muted, setMuted] = React.useState(false)
  const [camera, setCamera] = React.useState(false)
  const [inlineCount, setInlineCount] = React.useState(0)
  const [pip, setPip] = React.useState<PipWindow | null>(null)
  const canPopOut = typeof window !== "undefined" && "documentPictureInPicture" in window

  const end = React.useCallback(() => {
    setCall((c) => {
      if (c) {
        const seconds = c.connectedAt ? Math.floor((Date.now() - c.connectedAt) / 1000) : 0
        window.dispatchEvent(new CustomEvent(CALL_ENDED, { detail: { name: c.name, seconds } }))
      }
      return null
    })
    setPip((w) => {
      w?.close()
      return null
    })
  }, [])

  const start = React.useCallback((c: { name: string; video: boolean; href: string }) => {
    setMuted(false)
    setCamera(c.video)
    setCall({ ...c, startedAt: Date.now(), connectedAt: null })
  }, [])

  // Rings, then connects.
  React.useEffect(() => {
    if (!call || call.connectedAt) return
    const t = setTimeout(() => setCall((c) => (c ? { ...c, connectedAt: Date.now() } : c)), 1800)
    return () => clearTimeout(t)
  }, [call])

  const popOut = React.useCallback(async () => {
    if (!window.documentPictureInPicture || pip) return
    try {
      const w = await window.documentPictureInPicture.requestWindow({ width: 300, height: 380 })
      // Bring the site's styles and theme into the little window.
      document.querySelectorAll('link[rel="stylesheet"], style').forEach((n) => w.document.head.appendChild(n.cloneNode(true)))
      w.document.documentElement.className = document.documentElement.className
      w.document.documentElement.dir = document.documentElement.dir
      w.document.documentElement.lang = document.documentElement.lang
      w.document.body.style.margin = "0"
      w.addEventListener("pagehide", () => setPip(null))
      setPip(w)
    } catch {
      // The browser declined (no click, or not allowed): the floating card stays.
    }
  }, [pip])

  // Where supported, the browser may offer its own "enter picture-in-picture" when the tab is hidden during a call.
  React.useEffect(() => {
    if (!call || !("mediaSession" in navigator)) return
    try {
      navigator.mediaSession.setActionHandler("enterpictureinpicture" as MediaSessionAction, () => void popOut())
    } catch {}
    return () => {
      try {
        navigator.mediaSession.setActionHandler("enterpictureinpicture" as MediaSessionAction, null)
      } catch {}
    }
  }, [call, popOut])

  const value: Ctx = {
    call, muted, camera, start, end, canPopOut, popOut,
    toggleMute: () => setMuted((m) => !m),
    toggleCamera: () => setCamera((c) => !c),
    inline: React.useCallback((on: boolean) => setInlineCount((n) => Math.max(0, n + (on ? 1 : -1))), []),
  }

  return (
    <CallContext.Provider value={value}>
      {children}
      {call && !pip && inlineCount === 0 && <CallFloating />}
      {call && pip && createPortal(<CallPanelLazy mode="pip" />, pip.document.body)}
    </CallContext.Provider>
  )
}

/** The call's controls, sized for where it shows: inside the chat, floating, or in the pop-out window. */
