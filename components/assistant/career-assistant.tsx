"use client"

import * as React from "react"
import Link from "next/link"
import { useReducedMotion } from "motion/react"
import { toast } from "@/lib/toast"
import {
  ArrowLeft, ArrowRight, BarChart3, Banknote, ClipboardCheck, ClipboardList, Compass, Copy, FileSearch, FileText, Handshake,
  LineChart, ListChecks, Megaphone, MessageCircleQuestion, Mic, NotebookPen, PenLine, Plus, RotateCcw, Search, SendHorizontal, Shrink, X,
  type LucideIcon,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from "@/components/ui/input-group"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Message, MessageAvatar, MessageContent, MessageFooter } from "@/components/ui/message"
import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { MessageScroller, MessageScrollerButton, MessageScrollerContent, MessageScrollerItem, MessageScrollerProvider, MessageScrollerViewport } from "@/components/ui/message-scroller"
import { ShimmeringText } from "@/components/animate-ui/primitives/texts/shimmering"
import { useLang, useT } from "@/components/providers/lang"
import { menuFor, REQUESTS, SIGN_OFF, type Block, type Chip, type LinkChip, type RequestId } from "@/components/assistant/replies"
import { useAssistantChat } from "@/components/assistant/use-assistant-chat"
import type { Txt } from "@/lib/i18n"
import type { Role } from "@/lib/routes"
import { cn } from "@/lib/utils"

/*
 * المساعد المهني (docs/PLATFORM-LOGIC.md, "Career assistant"): opened from the
 * portal top bar and the phone "more" sheet; no floating launcher of its own.
 * A chat card that can be moved by its header on desktop, and a full-height
 * sheet above the bottom navigation on phones. Replies are written from the
 * person's own data (replies.ts); every answer ends with
 * "الذكاء يقترح، والقرار لك".
 */

const TITLE: Txt = { ar: "المساعد المهني", en: "Career assistant" }

const ICONS: Record<RequestId, LucideIcon> = {
  cv: FileSearch, interview: Mic, advice: Compass, value: LineChart, jobs: Search, letter: PenLine, log: NotebookPen,
  jd: FileText, screen: ListChecks, questions: MessageCircleQuestion, salary: Banknote,
  outcomes: BarChart3, update: Megaphone, partners: Handshake,
  review: ClipboardList, evaluation: ClipboardCheck,
}

export { AssistantButton } from "@/components/assistant/assistant-button"

/* ---------- Moving the card ---------- */

type Offset = { x: number; y: number }
const POS_KEY = "mockhub:assistant-pos"
const ZERO: Offset = { x: 0, y: 0 }
const EDGE = 8

function readPos(): Offset {
  try {
    const v = JSON.parse(sessionStorage.getItem(POS_KEY) ?? "null")
    return v && typeof v.x === "number" && typeof v.y === "number" ? v : ZERO
  } catch {
    return ZERO
  }
}

/** True where the card floats (wider screens with a mouse or pen); phones get the sheet. */
function useFloating() {
  return React.useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia("(min-width: 640px) and (pointer: fine)")
      m.addEventListener("change", cb)
      return () => m.removeEventListener("change", cb)
    },
    () => window.matchMedia("(min-width: 640px) and (pointer: fine)").matches,
    () => false,
  )
}

/** Keeps an offset so the card (at `rect`, drawn with `current`) stays on screen. */
function clamp(rect: DOMRect, current: Offset, next: Offset): Offset {
  const baseLeft = rect.left - current.x
  const baseTop = rect.top - current.y
  const minX = EDGE - baseLeft
  const maxX = window.innerWidth - EDGE - (baseLeft + rect.width)
  const minY = EDGE - baseTop
  const maxY = window.innerHeight - EDGE - (baseTop + rect.height)
  return { x: Math.min(maxX, Math.max(minX, next.x)), y: Math.min(maxY, Math.max(minY, next.y)) }
}

function useDrag(card: React.RefObject<HTMLElement | null>, enabled: boolean) {
  const [offset, setOffset] = React.useState<Offset>(ZERO)
  const drag = React.useRef<{ id: number; sx: number; sy: number; start: Offset; rect: DOMRect } | null>(null)

  // The position is remembered for the session.
  React.useEffect(() => {
    if (!enabled) return
    const saved = readPos()
    const el = card.current
    if (el && (saved.x || saved.y)) setOffset((o) => clamp(el.getBoundingClientRect(), o, saved))
  }, [enabled, card])

  React.useEffect(() => {
    if (!enabled) return
    const onResize = () => {
      const el = card.current
      if (el) setOffset((o) => clamp(el.getBoundingClientRect(), o, o))
    }
    window.addEventListener("resize", onResize)
    return () => window.removeEventListener("resize", onResize)
  }, [enabled, card])

  const save = (o: Offset) => {
    try {
      sessionStorage.setItem(POS_KEY, JSON.stringify(o))
    } catch {}
  }

  const reset = () => {
    setOffset(ZERO)
    save(ZERO)
  }

  const handlers = {
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      if (!enabled || e.button !== 0 || e.pointerType === "touch" || (e.target as HTMLElement).closest("button,a")) return
      const el = card.current
      if (!el) return
      drag.current = { id: e.pointerId, sx: e.clientX, sy: e.clientY, start: offset, rect: el.getBoundingClientRect() }
      e.currentTarget.setPointerCapture(e.pointerId)
      e.preventDefault()
    },
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      const d = drag.current
      if (!d || d.id !== e.pointerId) return
      setOffset(clamp(d.rect, d.start, { x: d.start.x + e.clientX - d.sx, y: d.start.y + e.clientY - d.sy }))
    },
    onPointerUp: (e: React.PointerEvent<HTMLElement>) => {
      const d = drag.current
      if (!d || d.id !== e.pointerId) return
      drag.current = null
      e.currentTarget.releasePointerCapture(e.pointerId)
      setOffset((o) => {
        save(o)
        return o
      })
    },
    onDoubleClick: (e: React.MouseEvent<HTMLElement>) => {
      if (!enabled || (e.target as HTMLElement).closest("button,a")) return
      reset()
    },
  }
  return { offset: enabled ? offset : ZERO, handlers, reset, moved: enabled && (offset.x !== 0 || offset.y !== 0) }
}

/* ---------- Pieces of a message ---------- */

function BlockView({ block }: { block: Block }) {
  const tr = useT()
  switch (block.kind) {
    case "p":
      return <p>{tr(block.text)}</p>
    case "list": {
      const L = block.ordered ? "ol" : "ul"
      return (
        <L className={cn("flex flex-col gap-1.5 ps-5", block.ordered ? "list-decimal" : "list-disc")}>
          {block.items.map((x, i) => <li key={i}>{tr(x)}</li>)}
        </L>
      )
    }
    case "figure":
      return (
        <p className="flex flex-col gap-0.5">
          <span className="text-2xl font-semibold leading-tight tabular" dir="auto">{tr(block.value)}</span>
          <span className="text-xs text-muted-foreground">{tr(block.label)}</span>
        </p>
      )
    case "draft": {
      const text = [block.title, ...block.lines].filter(Boolean).map((x) => tr(x!)).join("\n")
      return (
        <div className="flex flex-col gap-2 rounded-xl border bg-background p-3">
          {block.title && <p className="font-medium">{tr(block.title)}</p>}
          {block.lines.map((l, i) => <p key={i}>{tr(l)}</p>)}
          <Button
            variant="ghost"
            className="-mb-1 -ms-2 h-11 w-fit gap-1.5 rounded-full px-3 text-xs text-muted-foreground"
            onClick={() => {
              navigator.clipboard?.writeText(text).then(
                () => toast(tr({ ar: "نُسخ النص", en: "Text copied" })),
                () => toast(tr({ ar: "تعذّر النسخ", en: "Couldn't copy" })),
              )
            }}
          >
            <Copy className="size-3.5" aria-hidden /> {tr({ ar: "انسخ", en: "Copy" })}
          </Button>
        </div>
      )
    }
  }
}

const chipClass = "inline-flex min-h-11 items-center gap-1.5 rounded-full border bg-background px-4 py-2 text-start text-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"

function Chips({ chips, onPick, disabled }: { chips: Chip[]; onPick: (c: Chip) => void; disabled: boolean }) {
  const tr = useT()
  if (!chips.length) return null
  return (
    <div className="flex flex-wrap gap-2">
      {chips.map((c) => (
        <button key={c.payload} type="button" className={chipClass} disabled={disabled} onClick={() => onPick(c)}>
          {tr(c.label)}
        </button>
      ))}
    </div>
  )
}

function Links({ links, onFollow }: { links: LinkChip[]; onFollow: () => void }) {
  const tr = useT()
  const lang = useLang()
  const Go = lang === "ar" ? ArrowLeft : ArrowRight
  if (!links.length) return null
  return (
    <div className="flex flex-wrap gap-2">
      {links.map((l) => (
        <Link key={l.href + l.label.en} href={l.href} onClick={onFollow} className={cn(chipClass, "border-foreground/25 font-medium")}>
          {tr(l.label)} <Go className="size-4 shrink-0" aria-hidden />
        </Link>
      ))}
    </div>
  )
}

function AssistantAvatar() {
  return (
    <MessageAvatar className="size-8 bg-secondary text-secondary-foreground">
      <Compass className="size-4" aria-hidden />
    </MessageAvatar>
  )
}

/** "Writing a reply…": shimmers in English; Arabic letters must stay joined, so only the dots move there. */
function Thinking() {
  const tr = useT()
  const lang = useLang()
  const still = useReducedMotion()
  const colours = { color: "var(--muted-foreground)", shimmeringColor: "var(--foreground)" }
  return (
    <Message align="start">
      <AssistantAvatar />
      <MessageContent>
        <span className="flex min-h-8 items-center text-sm text-muted-foreground" role="status">
          {still ? (
            tr({ ar: "يكتب الرد…", en: "Writing a reply…" })
          ) : lang === "ar" ? (
            <>
              <span>يكتب الرد</span>
              <ShimmeringText text="···" {...colours} />
            </>
          ) : (
            <ShimmeringText text="Writing a reply…" {...colours} />
          )}
        </span>
      </MessageContent>
    </Message>
  )
}

/* ---------- The card ---------- */

export function CareerAssistant({ open, onOpenChange, role }: { open: boolean; onOpenChange: (o: boolean) => void; role: Role }) {
  const tr = useT()
  const { msgs, typing, send, reset, greeting } = useAssistantChat(role)
  const [text, setText] = React.useState("")
  const card = React.useRef<HTMLElement>(null)
  const input = React.useRef<HTMLTextAreaElement>(null)
  const returnTo = React.useRef<HTMLElement | null>(null)
  const floating = useFloating()
  const { offset, handlers, reset: resetPos, moved } = useDrag(card, floating && open)
  const menu = menuFor(role)
  const lastAssistant = [...msgs].reverse().find((m) => m.from === "assistant")?.id

  // Focus the message box on open (not on phones, where it would pop the keyboard); give focus back on close.
  React.useEffect(() => {
    if (!open) return
    returnTo.current = document.activeElement as HTMLElement | null
    if (window.matchMedia("(pointer: fine)").matches) input.current?.focus({ preventScroll: true })
    return () => {
      const back = returnTo.current
      if (back && document.contains(back)) back.focus({ preventScroll: true })
    }
  }, [open])

  if (!open) return null

  const close = () => onOpenChange(false)
  const closeOnPhone = () => {
    if (!window.matchMedia("(min-width: 640px)").matches) close()
  }
  const submit = () => {
    const body = text.trim()
    if (!body || typing) return
    send({ text: body, label: { ar: body, en: body } })
    setText("")
  }
  const pick = (c: Chip) => send({ payload: c.payload, label: c.label })
  const ask = (id: RequestId) => send({ payload: `req:${id}`, label: REQUESTS[id].prompt })

  return (
    <>
    {/* Phones: the same backdrop as the drawers; tapping it closes the sheet. */}
    <div className="fixed inset-0 z-50 bg-black/10 animate-in fade-in-0 duration-200 supports-backdrop-filter:backdrop-blur-xs motion-reduce:animate-none sm:hidden" onClick={close} aria-hidden />
    <section
      ref={card}
      id="career-assistant"
      role="dialog"
      aria-modal="false"
      aria-labelledby="career-assistant-title"
      onKeyDown={(e) => {
        // Escape inside a menu belongs to the menu (it renders in a portal, outside this element).
        if (e.key === "Escape" && e.currentTarget.contains(e.target as Node)) {
          e.stopPropagation()
          close()
        }
      }}
      style={offset.x || offset.y ? { transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` } : undefined}
      className={cn(
        "fixed z-50 flex flex-col overflow-hidden border bg-background text-foreground shadow-lg",
        // Phones: a full-height sheet from the bottom, over the bottom navigation.
        "inset-x-0 top-[calc(env(safe-area-inset-top)+0.75rem)] bottom-0 rounded-t-3xl border-b-0",
        // Tablets and up: a card in the end corner, above the bottom navigation until it goes away.
        "sm:inset-x-auto sm:top-auto sm:end-4 sm:bottom-[calc(5.25rem+env(safe-area-inset-bottom))] sm:h-[min(36rem,calc(100dvh-10rem))] sm:w-96 sm:rounded-3xl sm:border-b",
        "lg:end-6 lg:bottom-6 lg:h-[min(36rem,calc(100dvh-6rem))]",
        "animate-in fade-in-0 slide-in-from-bottom-4 duration-200 motion-reduce:animate-none",
      )}
    >
      {/* Header: also the handle for moving the card. */}
      <header
        {...handlers}
        className={cn("relative flex shrink-0 items-center gap-2.5 border-b px-3 py-2 select-none", floating && "cursor-grab touch-none active:cursor-grabbing")}
        title={floating ? tr({ ar: "اسحب لتحريك النافذة، وانقر مرتين لإعادتها", en: "Drag to move, double-click to put it back" }) : undefined}
      >
        <span className="absolute inset-x-0 top-1.5 mx-auto h-1 w-10 rounded-full bg-border sm:hidden" aria-hidden />
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
          <Compass className="size-4" aria-hidden />
        </span>
        <div className="flex min-w-0 flex-1 flex-col">
          <h2 id="career-assistant-title" className="truncate text-sm font-semibold">{tr(TITLE)}</h2>
          <p className="truncate text-xs text-muted-foreground">{tr({ ar: "يجيب من بياناتك في موك هب", en: "Answers from your MockHub data" })}</p>
        </div>
        {moved && (
          <Button variant="ghost" size="icon" className="size-11 rounded-full" onClick={resetPos} aria-label={tr({ ar: "أعِد النافذة إلى مكانها", en: "Put the window back in its corner" })} title={tr({ ar: "أعِد النافذة إلى مكانها", en: "Put the window back in its corner" })}>
            <Shrink className="size-4" />
          </Button>
        )}
        {msgs.length > 0 && (
          <Button variant="ghost" size="icon" className="size-11 rounded-full" onClick={() => { reset(); setText("") }} aria-label={tr({ ar: "محادثة جديدة", en: "New conversation" })} title={tr({ ar: "محادثة جديدة", en: "New conversation" })}>
            <RotateCcw className="size-4" />
          </Button>
        )}
        <Button variant="ghost" size="icon" className="size-11 rounded-full" onClick={close} aria-label={tr({ ar: "إغلاق", en: "Close" })}>
          <X className="size-5" />
        </Button>
      </header>

      <MessageScrollerProvider defaultScrollPosition="end" autoScroll>
        <MessageScroller className="min-h-0 flex-1">
          <MessageScrollerViewport className="px-3">
            <MessageScrollerContent className="gap-4 py-4" role="log" aria-live="polite" aria-label={tr(TITLE)}>
              <MessageScrollerItem messageId="greeting">
                <Message align="start">
                  <AssistantAvatar />
                  <MessageContent>
                    <Bubble variant="muted" className="max-w-full">
                      <BubbleContent className="flex flex-col gap-2 rounded-2xl rounded-ss-md px-3.5 py-2.5">
                        {greeting.blocks.map((b, i) => <BlockView key={i} block={b} />)}
                      </BubbleContent>
                    </Bubble>
                    {msgs.length === 0 && <Chips chips={greeting.chips ?? []} onPick={pick} disabled={typing} />}
                    <MessageFooter className="px-1 font-normal">{tr(SIGN_OFF)}</MessageFooter>
                  </MessageContent>
                </Message>
              </MessageScrollerItem>

              {msgs.map((m) => (
                <MessageScrollerItem key={m.id} messageId={m.id}>
                  {m.from === "me" ? (
                    <Message align="end">
                      <MessageContent>
                        <Bubble variant="default" align="end">
                          <BubbleContent className="rounded-2xl rounded-se-md px-3.5 py-2.5 whitespace-pre-line" dir="auto">{tr(m.text)}</BubbleContent>
                        </Bubble>
                      </MessageContent>
                    </Message>
                  ) : (
                    <Message align="start">
                      <AssistantAvatar />
                      <MessageContent>
                        <Bubble variant="muted" className="max-w-full">
                          <BubbleContent className="flex flex-col gap-2 rounded-2xl rounded-ss-md px-3.5 py-2.5">
                            {m.blocks.map((b, i) => <BlockView key={i} block={b} />)}
                          </BubbleContent>
                        </Bubble>
                        <Links links={m.links ?? []} onFollow={closeOnPhone} />
                        {m.id === lastAssistant && <Chips chips={m.chips ?? []} onPick={pick} disabled={typing} />}
                        <MessageFooter className="px-1 font-normal">{tr(SIGN_OFF)}</MessageFooter>
                      </MessageContent>
                    </Message>
                  )}
                </MessageScrollerItem>
              ))}

              {typing && (
                <MessageScrollerItem messageId="typing">
                  <Thinking />
                </MessageScrollerItem>
              )}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton />
        </MessageScroller>
      </MessageScrollerProvider>

      <form
        className="shrink-0 border-t p-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] sm:pb-2.5"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        {/* One compact line: ready requests, the question (grows up to 8rem), send. */}
        <InputGroup className="items-end rounded-[1.375rem] bg-card">
          <InputGroupAddon align="inline-start" className="pb-0.5">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={<InputGroupButton size="icon-sm" className="size-11 rounded-full" aria-label={tr({ ar: "طلبات جاهزة", en: "Ready requests" })} disabled={typing} />}
              >
                <Plus className="size-5" />
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="start" sideOffset={8} className="w-72">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="px-2 py-1.5">{tr({ ar: "طلبات جاهزة", en: "Ready requests" })}</DropdownMenuLabel>
                  {menu.map((id) => {
                    const Icon = ICONS[id]
                    return (
                      <DropdownMenuItem key={id} className="min-h-11 gap-2.5 px-2" onClick={() => ask(id)}>
                        <Icon className="text-muted-foreground" />
                        {tr(REQUESTS[id].label)}
                      </DropdownMenuItem>
                    )
                  })}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </InputGroupAddon>
          <InputGroupTextarea
            ref={input}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault()
                submit()
              }
            }}
            placeholder={tr({ ar: "اسأل عن عملك أو مسارك", en: "Ask about your work or career" })}
            rows={1}
            enterKeyHint="send"
            className="max-h-32 min-h-11 py-3 text-base leading-snug md:text-sm"
            aria-label={tr({ ar: "سؤالك", en: "Your question" })}
          />
          <InputGroupAddon align="inline-end" className="pb-0.5">
            <InputGroupButton type="submit" variant="default" size="icon-sm" className="size-11 rounded-full" disabled={!text.trim() || typing} aria-label={tr({ ar: "إرسال", en: "Send" })}>
              <SendHorizontal className="size-5 rtl:rotate-180" />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </form>
    </section>
    </>
  )
}
