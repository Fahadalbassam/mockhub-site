"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"
import { toast } from "@/lib/toast"
import { ArrowLeft, ArrowRight, Archive, BellOff, FileText, Mic, MoreVertical, Paperclip, Phone, Pin, Search, SendHorizontal, Video } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from "@/components/ui/input-group"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Message, MessageAvatar, MessageContent, MessageFooter } from "@/components/ui/message"
import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Marker, MarkerContent } from "@/components/ui/marker"
import { MessageScroller, MessageScrollerButton, MessageScrollerContent, MessageScrollerItem, MessageScrollerProvider, MessageScrollerViewport } from "@/components/ui/message-scroller"
import { Attachment, AttachmentContent, AttachmentDescription, AttachmentMedia, AttachmentTitle } from "@/components/ui/attachment"
import { ShimmeringText } from "@/components/animate-ui/primitives/texts/shimmering"
import { UserAvatar } from "@/components/shell/user-avatar"
import { CALL_ENDED, useCall } from "@/components/messages/call-provider"
import { CallPanel } from "@/components/messages/call-panel"
import { useLang, useT } from "@/components/providers/lang"
import { useAccount } from "@/lib/account"
import { useIsMobile } from "@/hooks/use-mobile"
import { useImmersive } from "@/components/shell/phone-chrome"
import { conversationsFor, type ChatMessage, type Conversation } from "@/lib/data"
import { cn } from "@/lib/utils"

const KINDS = [
  { id: "all", label: { ar: "الكل", en: "All" } },
  { id: "applications", label: { ar: "طلبات التوظيف", en: "Applications" } },
  { id: "teams", label: { ar: "الفرق المهنية", en: "Teams" } },
  { id: "coop", label: { ar: "التدريب", en: "Co-op" } },
] as const

type Local = ChatMessage & { id: string; mine?: boolean }

function ConversationList({ list, active, onPick }: { list: Conversation[]; active: string | null; onPick: (id: string) => void }) {
  const tr = useT()
  const [kind, setKind] = React.useState<string>("all")
  const [q, setQ] = React.useState("")
  const kinds = KINDS.filter((k) => k.id === "all" || list.some((c) => c.kind === k.id))
  const shown = list
    .filter((c) => (kind === "all" || c.kind === kind) && (!q || `${c.with.ar} ${c.with.en} ${c.role.ar} ${c.role.en}`.toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned))
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-col gap-3 border-b p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr({ ar: "ابحث في المحادثات", en: "Search conversations" })} className="h-11 rounded-xl ps-9" />
        </div>
        {kinds.length > 2 && (
          <div className="flex gap-1.5 overflow-x-auto [scrollbar-width:none]">
            {kinds.map((k) => (
              <button key={k.id} type="button" aria-pressed={kind === k.id} onClick={() => setKind(k.id)} className={cn("h-9 shrink-0 rounded-full border px-3 text-sm", kind === k.id ? "border-foreground bg-foreground text-background" : "hover:bg-muted")}>{tr(k.label)}</button>
            ))}
          </div>
        )}
      </div>
      <ul className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1.5">
        {shown.map((c) => (
          <li key={c.id}>
            <button type="button" onClick={() => onPick(c.id)} aria-current={active === c.id ? "true" : undefined} className={cn("flex w-full items-center gap-3 rounded-2xl p-3 text-start transition-colors", active === c.id ? "bg-muted" : "hover:bg-muted/60")}>
              <UserAvatar name={tr(c.with)} className="size-11" tone={c.kind === "teams" ? "muted" : "sand"} />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex items-center justify-between gap-2">
                  <span className={cn("truncate", c.unread ? "font-semibold" : "font-medium")}>{tr(c.with)}</span>
                  <span className="shrink-0 text-xs text-muted-foreground tabular">{tr(c.time)}</span>
                </span>
                <span className="flex items-center gap-2">
                  <span className={cn("truncate text-sm", c.unread ? "text-foreground" : "text-muted-foreground")}>{tr(c.last)}</span>
                  {c.pinned && <Pin className="size-3.5 shrink-0 text-muted-foreground" aria-label={tr({ ar: "مثبتة", en: "Pinned" })} />}
                  {c.unread > 0 && <span className="ms-auto size-2 shrink-0 rounded-full bg-foreground" aria-label={tr({ ar: "غير مقروءة", en: "Unread" })} />}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Thread({ c, onBack }: { c: Conversation; onBack: () => void }) {
  const tr = useT()
  const lang = useLang()
  const account = useAccount()
  const [extra, setExtra] = React.useState<Local[]>([])
  const [text, setText] = React.useState("")
  const [typing, setTyping] = React.useState(false)
  const calls = useCall()
  const Back = lang === "ar" ? ArrowRight : ArrowLeft
  const name = tr(c.with)
  const onThisCall = calls?.call?.name === name
  const startCall = (video: boolean) => calls?.start({ name, video, href: `${window.location.pathname}?c=${c.id}` })
  // While this chat shows its call, the floating card stays hidden.
  const register = calls?.inline
  React.useEffect(() => {
    if (!onThisCall || !register) return
    register(true)
    return () => register(false)
  }, [onThisCall, register])
  // A call that ends (here, floating or in the pop-out) leaves a line in its conversation.
  React.useEffect(() => {
    const onEnded = (e: Event) => {
      const { name: who, seconds: s } = (e as CustomEvent<{ name: string; seconds: number }>).detail
      if (who !== name) return
      setExtra((x) => [...x, { id: `c${Date.now()}`, from: "system", text: s > 0 ? { ar: `انتهت المكالمة · ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`, en: `Call ended · ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` } : { ar: "مكالمة لم يُرد عليها", en: "Missed call" }, time: "" }])
    }
    window.addEventListener(CALL_ENDED, onEnded)
    return () => window.removeEventListener(CALL_ENDED, onEnded)
  }, [name])
  const messages: Local[] = [...c.messages.map((m, i) => ({ ...m, id: `${c.id}-${i}` })), ...extra]

  React.useEffect(() => { setExtra([]); setText("") }, [c.id])

  const send = (body: string, attachment?: Local["attachment"]) => {
    if (!body.trim() && !attachment) return
    const now = new Date()
    const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`
    setExtra((x) => [...x, { id: `l${Date.now()}`, from: "me", text: { ar: body, en: body }, time, attachment }])
    setText("")
    setTimeout(() => setTyping(true), 700)
    setTimeout(() => {
      setTyping(false)
      setExtra((x) => [...x, { id: `r${Date.now()}`, from: "them", text: { ar: "تمام، وصلت. شكراً لك.", en: "Got it, thank you." }, time }])
    }, 2600)
  }

  return (
    <div className="relative flex h-full min-h-0 flex-col">
      {onThisCall && <CallPanel mode="inline" />}
      {/* On phones this header is the top of the screen (the portal's top bar is hidden while a chat is open). */}
      <header className="flex items-center gap-2 border-b px-2 py-2 max-lg:pt-[calc(0.5rem+env(safe-area-inset-top))] md:px-4">
        <Button variant="ghost" size="icon" className="size-11 rounded-full lg:hidden" onClick={onBack} aria-label={tr({ ar: "رجوع", en: "Back" })}><Back className="size-5" /></Button>
        <UserAvatar name={name} className="size-10" />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-semibold">{name}</span>
          <span className="truncate text-xs text-muted-foreground">{tr(c.role)}</span>
        </div>
        <Button variant="ghost" size="icon" className="size-10 rounded-full" onClick={() => startCall(false)} aria-label={tr({ ar: "مكالمة صوتية", en: "Voice call" })}><Phone className="size-5" /></Button>
        <Button variant="ghost" size="icon" className="size-10 rounded-full" onClick={() => startCall(true)} aria-label={tr({ ar: "مكالمة مرئية", en: "Video call" })}><Video className="size-5" /></Button>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-10 rounded-full" aria-label={tr({ ar: "المزيد", en: "More" })} />}><MoreVertical className="size-5" /></DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => toast(tr({ ar: "ثُبّتت المحادثة", en: "Conversation pinned" }))}><Pin /> {tr({ ar: "تثبيت", en: "Pin" })}</DropdownMenuItem>
            <DropdownMenuItem onClick={() => toast(tr({ ar: "كُتمت المحادثة", en: "Conversation muted" }))}><BellOff /> {tr({ ar: "كتم", en: "Mute" })}</DropdownMenuItem>
            <DropdownMenuItem onClick={() => toast(tr({ ar: "أُرشفت المحادثة", en: "Conversation archived" }))}><Archive /> {tr({ ar: "أرشفة", en: "Archive" })}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      <MessageScrollerProvider defaultScrollPosition="end" autoScroll>
        <MessageScroller className="min-h-0 flex-1">
          <MessageScrollerViewport className="px-3 md:px-6">
            <MessageScrollerContent className="gap-3 py-5">
              <MessageScrollerItem>
                <Marker variant="separator" className="py-1 text-xs"><MarkerContent>{tr({ ar: "اليوم", en: "Today" })}</MarkerContent></Marker>
              </MessageScrollerItem>
              {messages.map((m) => (
                <MessageScrollerItem key={m.id} messageId={m.id}>
                  {m.from === "system" ? (
                    <Marker className="justify-center text-xs"><MarkerContent>{tr(m.text)}</MarkerContent></Marker>
                  ) : (
                    <Message align={m.from === "me" ? "end" : "start"}>
                      {m.from === "them" && <MessageAvatar><UserAvatar name={name} className="size-8" /></MessageAvatar>}
                      <MessageContent>
                        {m.attachment && (
                          <Attachment className={cn("max-w-72 bg-card", m.from === "me" && "self-end")}>
                            <AttachmentMedia><FileText /></AttachmentMedia>
                            <AttachmentContent>
                              <AttachmentTitle dir="ltr">{m.attachment.name}</AttachmentTitle>
                              <AttachmentDescription>{m.attachment.size}</AttachmentDescription>
                            </AttachmentContent>
                          </Attachment>
                        )}
                        {(lang === "ar" ? m.text.ar : m.text.en) && (
                          <Bubble variant={m.from === "me" ? "default" : "secondary"} align={m.from === "me" ? "end" : "start"}>
                            <BubbleContent className="rounded-2xl px-3.5 py-2.5 text-[0.95rem]">{tr(m.text)}</BubbleContent>
                          </Bubble>
                        )}
                        <MessageFooter className="tabular">{m.time}{m.from === "me" && m.id === extra.filter((x) => x.from === "me").at(-1)?.id ? ` · ${tr({ ar: "تمت القراءة", en: "Seen" })}` : ""}</MessageFooter>
                      </MessageContent>
                    </Message>
                  )}
                </MessageScrollerItem>
              ))}
              {typing && (
                <MessageScrollerItem>
                  <ShimmeringText text={tr({ ar: `${name} يكتب…`, en: `${name} is typing…` })} className="px-11 text-sm" />
                </MessageScrollerItem>
              )}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton />
        </MessageScroller>
      </MessageScrollerProvider>

      <form
        className="border-t p-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] md:p-3"
        onSubmit={(e) => { e.preventDefault(); send(text) }}
      >
        {/* One compact line: attach and voice, the message (grows with what you write, up to 8rem), send. */}
        <InputGroup className="items-end rounded-[1.375rem] bg-card">
          <InputGroupAddon align="inline-start" className="gap-0.5 pb-1">
            <InputGroupButton size="icon-sm" className="size-9 rounded-full" aria-label={tr({ ar: "إرفاق ملف", en: "Attach a file" })} onClick={() => send("", { name: "portfolio-2026.pdf", size: "860 KB" })}><Paperclip /></InputGroupButton>
            <InputGroupButton size="icon-sm" className="size-9 rounded-full" aria-label={tr({ ar: "رسالة صوتية", en: "Voice note" })} onClick={() => toast(tr({ ar: "اضغط مطولاً للتسجيل", en: "Press and hold to record" }))}><Mic /></InputGroupButton>
          </InputGroupAddon>
          <InputGroupTextarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(text) } }}
            placeholder={tr({ ar: "اكتب رسالة", en: "Write a message" })}
            rows={1}
            enterKeyHint="send"
            className="max-h-32 min-h-10 py-2.5 text-base leading-snug md:text-sm"
            aria-label={tr({ ar: "الرسالة", en: "Message" })}
          />
          <InputGroupAddon align="inline-end" className="pb-1">
            <InputGroupButton type="submit" variant="default" size="icon-sm" className="size-9 rounded-full" disabled={!text.trim()} aria-label={tr({ ar: "إرسال", en: "Send" })}>
              <SendHorizontal className="rtl:rotate-180" />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </form>

      {account === null && null}
    </div>
  )
}

/**
 * One messages screen for every role: list and thread side by side on desktop, two screens on phones.
 * On phones an open chat is its own full screen with its own history entry (`?c=<id>`), so the
 * phone's back gesture returns to the list.
 */
export function MessagesScreen() {
  const account = useAccount()
  const params = useSearchParams()
  const tr = useT()
  const phone = useIsMobile()
  const list = conversationsFor(account?.role ?? "individual")
  const c = params.get("c")
  const [picked, setPicked] = React.useState<string | null>(c)
  // A chat opened from the URL (a link, the back / forward buttons) becomes the chosen one.
  const [prevC, setPrevC] = React.useState(c)
  if (c !== prevC) {
    setPrevC(c)
    if (c) setPicked(c)
  }
  const current = list.find((x) => x.id === picked) ?? list[0]
  const mobileThread = phone && !!c
  useImmersive(mobileThread)

  // Arriving on a phone straight into a chat: put the list under it, so back lands on the list.
  const seeded = React.useRef(false)
  React.useEffect(() => {
    if (!phone || seeded.current) return
    seeded.current = true
    const id = new URLSearchParams(window.location.search).get("c")
    if (!id) return
    const url = new URL(window.location.href)
    url.searchParams.delete("c")
    window.history.replaceState(null, "", url.pathname + url.search + url.hash)
    url.searchParams.set("c", id)
    window.history.pushState(null, "", url.pathname + url.search + url.hash)
  }, [phone])

  const open = (id: string) => {
    setPicked(id)
    if (!phone) return
    const url = new URL(window.location.href)
    url.searchParams.set("c", id)
    window.history.pushState(null, "", url.pathname + url.search + url.hash)
    window.scrollTo(0, 0)
  }
  const back = () => window.history.back()

  return (
    <div
      className={cn(
        "-mx-4 -mb-28 -mt-5 flex overflow-hidden border-y bg-background md:-mx-8 md:-mt-8 lg:-mb-12 lg:h-[calc(100dvh-4rem)]",
        mobileThread ? "h-dvh border-y-0" : "h-[calc(100dvh-4rem-var(--bottom-nav-h,calc(4.25rem+env(safe-area-inset-bottom))))]",
      )}
    >
      <div className={cn("h-full w-full shrink-0 border-e lg:block lg:w-80 xl:w-96", mobileThread ? "hidden" : "block")}>
        <ConversationList list={list} active={current?.id ?? null} onPick={open} />
      </div>
      <div className={cn("h-full min-w-0 flex-1 lg:block", mobileThread ? "block animate-in slide-in-from-end-8 fade-in duration-300 motion-reduce:animate-none lg:animate-none" : "hidden")}>
        {current ? <Thread c={current} onBack={back} /> : <p className="p-8 text-muted-foreground">{tr({ ar: "اختر محادثة", en: "Choose a conversation" })}</p>}
      </div>
    </div>
  )
}
