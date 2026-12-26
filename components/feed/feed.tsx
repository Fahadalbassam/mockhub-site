"use client"

import * as React from "react"
import Link from "next/link"
import dynamic from "next/dynamic"
import { useRouter } from "next/navigation"
import { BadgeCheck, Bookmark, BookmarkCheck, CalendarPlus, Check, EyeOff, Handshake, MessagesSquare, Plus, SlidersHorizontal, Trash2, UserRoundCheck } from "lucide-react"
import { toast } from "@/lib/toast"
import { Button } from "@/components/ui/button"
import { CompanyMark } from "@/components/jobs/job-row"
import { JobsMark } from "@/components/brand/logos"
import { UserAvatar } from "@/components/shell/user-avatar"
import { useSignInGate } from "@/components/auth/sign-in-gate"
import { useKept, useKeptIds } from "@/components/jobs-public/use-kept"
import { useLang, useT } from "@/components/providers/lang"
import { updateAccount, useAccount, type Account } from "@/lib/account"
import { useShared, writeShared, type FeedPost } from "@/lib/store"
import { ago } from "@/lib/data/core"
import { FEEDS, type FeedAct, type FeedAudience, type FeedCard, type FeedConfig, type FeedDo, type FeedItem } from "@/lib/data/feed"
import { sarRange, type Txt } from "@/lib/i18n"
import { cn } from "@/lib/utils"

/* The customise and publish panels (and the sheet library) load the first time one opens. */
const CustomisePanel = dynamic(() => import("@/components/feed/feed-panels").then((m) => m.CustomisePanel), { ssr: false })
const PublishPanel = dynamic(() => import("@/components/feed/feed-panels").then((m) => m.PublishPanel), { ssr: false })

/** Whose feed this is: the signed-in role where the feed has one, the public feed otherwise. */
export function audienceOf(account: Account | null | undefined, hub = false): FeedAudience {
  if (!account) return "guest"
  if (hub) return account.role === "investor" ? "investor" : "guest"
  return account.role === "individual" || account.role === "student" || account.role === "company" || account.role === "university" ? account.role : "guest"
}

const GATE: Record<Exclude<FeedDo, "open">, Txt> = {
  apply: { ar: "سجّل الدخول لتقدّم", en: "Sign in to apply" },
  save: { ar: "سجّل الدخول لتحفظ وتعود لاحقاً", en: "Sign in to save and come back" },
  register: { ar: "سجّل الدخول لتسجّل حضورك", en: "Sign in to register" },
  calendar: { ar: "سجّل الدخول لتضيفها إلى تقويمك", en: "Sign in to add it to your calendar" },
  message: { ar: "سجّل الدخول لتراسلهم", en: "Sign in to message them" },
  invite: { ar: "سجّل الدخول لترسل الدعوة", en: "Sign in to send the invitation" },
  share: { ar: "سجّل الدخول لتشاركها", en: "Sign in to share it" },
  partner: { ar: "سجّل الدخول لترسل طلب الشراكة", en: "Sign in to send a partnership request" },
  meeting: { ar: "سجّل الدخول لتطلب اجتماعاً", en: "Sign in to request a meeting" },
  place: { ar: "سجّل الدخول للمتابعة", en: "Sign in to continue" },
  offer: { ar: "سجّل الدخول لتعرضوا مقاعد", en: "Sign in to offer places" },
}
/** What the button says once the action is done, and the toast that confirms it. */
const DONE: Partial<Record<FeedDo, { label: Txt; toast: Txt }>> = {
  register: { label: { ar: "مسجّل", en: "Registered" }, toast: { ar: "سُجّل حضورك. تصلك التفاصيل في التنبيهات.", en: "You're registered. Details arrive in your notifications." } },
  calendar: { label: { ar: "في تقويمك", en: "In your calendar" }, toast: { ar: "أُضيفت إلى تقويمك", en: "Added to your calendar" } },
  invite: { label: { ar: "أُرسلت الدعوة", en: "Invitation sent" }, toast: { ar: "أُرسلت الدعوة. تظهر في لوحته الرئيسية، والقرار له.", en: "Invitation sent. It shows on their home, and the decision is theirs." } },
  share: { label: { ar: "شوركت مع الطلاب", en: "Shared with students" }, toast: { ar: "شوركت مع طلاب الأقسام المطابقة", en: "Shared with students in the matching departments" } },
  partner: { label: { ar: "أُرسل الطلب", en: "Request sent" }, toast: { ar: "أُرسل طلب الشراكة إلى الجامعة", en: "Your partnership request was sent to the university" } },
  offer: { label: { ar: "أُرسل العرض", en: "Offer sent" }, toast: { ar: "أُرسل عرض المقاعد إلى الجامعة", en: "Your offer of places was sent to the university" } },
}
const ICONS: Partial<Record<FeedDo, typeof Bookmark>> = { save: Bookmark, calendar: CalendarPlus, message: MessagesSquare, partner: Handshake, place: UserRoundCheck }

function postToCard(p: FeedPost, own: boolean): FeedCard {
  const event = p.type === "event"
  const same = (s: string): Txt => ({ ar: s, en: s })
  return {
    ty: "card", id: p.id, k: own ? "own" : event ? "events" : p.orgKind === "university" ? "unis" : "news", days: 0, src: same(p.org), verified: true,
    kind: own ? { ar: event ? "فعاليتكم" : "إعلانكم", en: event ? "Your event" : "Your announcement" } : event ? { ar: "فعالية", en: "Event" } : { ar: "إعلان", en: "Announcement" },
    title: same(p.title), meta: [p.when, p.city, p.line].filter(Boolean).map((x) => same(x!)),
    primary: event && !own ? { do: "register", label: { ar: "سجّل حضورك", en: "Register" } } : undefined,
  }
}

function Mark({ item, lang }: { item: FeedCard; lang: "ar" | "en" }) {
  if (item.tone === "mockhub") return <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground max-sm:size-10" aria-hidden><JobsMark className="size-6" /></span>
  if (item.tone === "person") return <UserAvatar name={item.src[lang].replace(/^(فريق |أ\. |د\. )/, "")} className="size-11 max-sm:size-10" />
  return <CompanyMark name={item.src[lang].replace(/^(جامعة |مجموعة |مكتب )/, "")} className="max-sm:size-10" />
}

export function FeedView({ hub = false }: { hub?: boolean }) {
  const account = useAccount()
  const tr = useT()
  const lang = useLang()
  const router = useRouter()
  const gate = useSignInGate(hub ? "hub" : "jobs")
  const shared = useShared()
  const audience = audienceOf(account, hub)
  const cfg: FeedConfig = FEEDS[audience]
  const signed = audience !== "guest"
  const org = audience === "company" || audience === "university"
  const approved = !account?.workspace || account.workspace.status === "approved"
  const [filter, setFilter] = React.useState("all")
  const [panel, setPanel] = React.useState<"customise" | "publish" | null>(null)
  const [used, setUsed] = React.useState<{ customise?: boolean; publish?: boolean }>({})
  const [hiddenHere, setHiddenHere] = React.useState<string[]>([])
  const src = useKept<Record<string, boolean>>(`feedSrc:${audience}`, NONE)
  const hidden = useKeptIds("feedHidden")
  const saved = useKeptIds("feedSaved")
  const done = useKeptIds("feedDone")

  const isOn = (id: string) => src.value[id] ?? cfg.sources.find((s) => s.id === id)?.on ?? true
  const orgName = account?.workspace?.name
  const posts = shared.feedPosts.map((p) => postToCard(p, org && p.org === orgName))
  // Signed in the list is authored best match first; the public feed is simply the newest first.
  const base: FeedItem[] = signed ? cfg.items : [...cfg.items].sort((a, b) => a.days - b.days)
  const all = [...posts, ...base]
    .filter((it) => it.k === "own" || it.k === "news" || !signed || isOn(it.k))
    // People are shown to verified companies only.
    .filter((it) => it.ty !== "person" || approved)
    .filter((it) => !hidden.has(it.id) && !hiddenHere.includes(it.id))
  const shown = all.filter((it) => filter === "all" || it.k === filter)
  const filters = cfg.filters.filter((f) => !signed || isOn(f.id))
  const peopleHeld = audience === "company" && !approved

  const openPanel = (which: "customise" | "publish") => {
    setUsed((u) => ({ ...u, [which]: true }))
    setPanel(which)
  }
  const hide = (it: FeedItem) => {
    if (it.k === "own") {
      writeShared((s) => ({ ...s, feedPosts: s.feedPosts.filter((p) => p.id !== it.id) }))
      return toast(tr({ ar: "حُذف من المستجدات", en: "Deleted from the feed" }))
    }
    if (account) hidden.toggle(it.id)
    else setHiddenHere((h) => [...h, it.id])
    toast(tr({ ar: "أُخفي من المستجدات", en: "Hidden from your feed" }), { action: { label: tr({ ar: "تراجع", en: "Undo" }), onClick: () => (account ? hidden.toggle(it.id) : setHiddenHere((h) => h.filter((x) => x !== it.id))) } })
  }
  const isSaved = (it: FeedItem) => (it.job ? !!account?.saved.includes(it.job) : saved.has(it.id))
  const run = (it: FeedItem, act: FeedAct) => {
    if (act.do === "open") return
    gate.require(() => {
      if (act.do === "apply" || act.do === "message" || act.do === "meeting" || act.do === "place") return router.push(act.href ?? "/")
      if (act.do === "save") {
        const was = isSaved(it)
        if (it.job) updateAccount((x) => ({ saved: was ? x.saved.filter((y) => y !== it.job) : [...x.saved, it.job!] }))
        else saved.toggle(it.id)
        return toast(was ? tr({ ar: "أُزيل من المحفوظات", en: "Removed from saved" }) : tr({ ar: "حُفظ في محفوظاتك", en: "Saved to your list" }))
      }
      const key = `${it.id}:${act.do}`
      if (!done.has(key)) {
        done.toggle(key)
        toast(tr(DONE[act.do]!.toast))
      }
    }, { title: GATE[act.do] })
  }

  const actions = (it: FeedItem) => {
    if (!it.primary && !it.more?.length) return null
    const button = (act: FeedAct, main: boolean) => {
      const finished = act.do === "save" ? isSaved(it) : done.has(`${it.id}:${act.do}`)
      const label = finished ? (act.do === "save" ? tr({ ar: "محفوظ", en: "Saved" }) : tr(DONE[act.do]?.label ?? act.label)) : tr(act.label)
      const Icon = finished ? (act.do === "save" ? BookmarkCheck : Check) : ICONS[act.do]
      const cls = main ? "h-10 rounded-full px-5 max-sm:flex-1" : "h-10 rounded-full px-3 max-sm:size-10 max-sm:px-0"
      const inner = main ? <>{finished && <Check className="size-4" />}{label}</> : <>{Icon && <Icon className="size-[1.125rem]" />}<span className={cn(Icon && "max-sm:sr-only")}>{label}</span></>
      if (act.do === "open") return <Button key={act.do + act.href} render={<Link href={act.href!} />} variant={main ? "default" : "ghost"} className={cls}>{inner}</Button>
      return <Button key={act.do} type="button" variant={main ? (finished ? "secondary" : "default") : "ghost"} aria-pressed={act.do === "save" ? finished : undefined} disabled={finished && act.do !== "save"} className={cls} onClick={() => run(it, act)}>{inner}</Button>
    }
    return <div className="flex flex-wrap items-center gap-1.5">{it.primary && button(it.primary, true)}{it.more?.map((a) => button(a, false))}</div>
  }
  const hideButton = (it: FeedItem) => (
    <Button type="button" variant="ghost" size="icon" className="-me-2 -mt-1 size-10 shrink-0 rounded-full text-muted-foreground" aria-label={it.k === "own" ? tr({ ar: "احذف من المستجدات", en: "Delete from the feed" }) : tr({ ar: "أخفِ هذا من المستجدات", en: "Hide this from the feed" })} onClick={() => hide(it)}>
      {it.k === "own" ? <Trash2 className="size-[1.125rem]" /> : <EyeOff className="size-[1.125rem]" />}
    </Button>
  )
  const why = (it: FeedItem) => signed && it.why && (
    <p className="flex gap-2 rounded-2xl bg-muted px-3 py-2 text-sm leading-snug text-muted-foreground max-sm:text-[0.8rem]">
      <Check className="mt-0.5 size-3.5 shrink-0" aria-hidden />
      <span><span className="sr-only">{tr({ ar: "لماذا تراه: ", en: "Why you see this: " })}</span>{tr(it.why)}</span>
    </p>
  )
  const tiles = (cells: { label: Txt; value: Txt; line?: Txt }[], big: boolean) => (
    <dl className={cn("grid divide-x overflow-hidden rounded-2xl border rtl:divide-x-reverse", cells.length === 3 ? "grid-cols-3" : "grid-cols-2")}>
      {cells.map((c) => (
        <div key={c.label.en} className="flex min-w-0 flex-col gap-0.5 px-3.5 py-2.5 max-sm:px-2.5 max-sm:py-2">
          <dt className="text-xs text-muted-foreground max-sm:text-[0.68rem]">{tr(c.label)}</dt>
          <dd className={cn("font-semibold tabular", big ? "text-xl leading-snug max-sm:text-base" : "text-sm max-sm:text-xs")}>{tr(c.value)}</dd>
          {c.line && <dd className="text-xs text-muted-foreground max-sm:text-[0.68rem]">{tr(c.line)}</dd>}
        </div>
      ))}
    </dl>
  )
  const CARD = "flex flex-col gap-3 rounded-3xl border bg-card p-5 max-sm:gap-2.5 max-sm:p-4"

  const render = (it: FeedItem) => {
    if (it.ty === "strip")
      return (
        <li key={it.id} className={CARD}>
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold">{tr(it.title)}</h2>
            <Link href={it.all.href} className="shrink-0 text-sm text-muted-foreground hover:text-foreground">{tr(it.all.label)}</Link>
          </div>
          <ul className="grid grid-cols-3 gap-2.5 max-sm:gap-1.5">
            {it.tiles.map((c) => (
              <li key={c.href}>
                <Link href={c.href} className="flex h-full flex-col gap-2 rounded-2xl border p-3 transition-colors hover:border-stone max-sm:p-2">
                  <CompanyMark name={tr(c.name)} className="size-9 text-xs" />
                  <span className="text-sm leading-snug font-medium max-sm:text-xs">{tr(c.name)}</span>
                  <span className="text-xs text-muted-foreground max-sm:text-[0.68rem]">{tr(c.line)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </li>
      )
    if (it.ty === "person")
      return (
        <li key={it.id} className={CARD}>
          <div className="flex items-start gap-3">
            <UserAvatar name={tr(it.name)} className="size-11 max-sm:size-10" />
            <div className="flex min-w-0 flex-1 flex-col leading-snug">
              <Link href={it.href} className="font-semibold hover:underline hover:underline-offset-4">{tr(it.name)}</Link>
              <span className="text-sm text-muted-foreground">{tr(it.head)}</span>
              <span className="text-sm text-muted-foreground">{tr(it.trig)} · {tr(ago(it.days))}</span>
            </div>
            {hideButton(it)}
          </div>
          {tiles(it.facts, false)}
          {why(it)}
          {actions(it)}
        </li>
      )
    return (
      <li key={it.id} className={CARD}>
        <div className="flex items-start gap-3">
          <Mark item={it} lang={lang} />
          <div className="flex min-w-0 flex-1 flex-col leading-snug">
            <span className="flex items-center gap-1.5 text-[0.95rem] font-medium">
              <span className="truncate">{tr(it.src)}</span>
              {it.verified && <BadgeCheck className="size-4 shrink-0 text-muted-foreground" aria-label={tr({ ar: "جهة موثقة", en: "Verified organisation" })} />}
            </span>
            <span className="text-sm text-muted-foreground">{tr(it.kind)} · {tr(it.date ?? ago(it.days))}</span>
          </div>
          {hideButton(it)}
        </div>
        <h2 className="text-[1.05rem] leading-snug font-semibold text-balance max-sm:text-base">
          {it.href ? <Link href={it.href} className="hover:underline hover:underline-offset-4">{tr(it.title)}</Link> : tr(it.title)}
        </h2>
        {(it.meta?.length || it.pay) && (
          <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-muted-foreground max-sm:text-[0.8rem]">
            {it.meta?.map((m, i) => <React.Fragment key={m.en}>{i > 0 && <span aria-hidden className="text-border">·</span>}<span>{tr(m)}</span></React.Fragment>)}
            {it.pay && <span className="ms-auto font-medium text-foreground tabular">{sarRange(lang, it.pay[0], it.pay[1])}</span>}
          </p>
        )}
        {it.tiles && tiles(it.tiles, true)}
        {why(it)}
        {actions(it)}
      </li>
    )
  }

  const chip = (id: string, label: Txt) => (
    <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)} className={cn("h-10 shrink-0 rounded-full border px-4 text-sm whitespace-nowrap", filter === id ? "border-foreground bg-foreground text-background" : "bg-card hover:bg-muted")}>
      {tr(label)}
    </button>
  )
  const box = "flex flex-col gap-3 rounded-3xl border bg-card p-5"
  const customise = () => (signed ? openPanel("customise") : gate.require(() => {}, { title: { ar: "سجّل الدخول لتخصّص المستجدات", en: "Sign in to customise your feed" } }))

  return (
    <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex items-center gap-2">
          <div className="-mx-4 flex min-w-0 flex-1 gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0" role="group" aria-label={tr({ ar: "تصفية المستجدات", en: "Filter the feed" })}>
            {chip("all", { ar: "الكل", en: "All" })}
            {filters.map((f) => chip(f.id, f.label))}
          </div>
          {org && approved && (
            <Button type="button" variant="outline" className="h-10 shrink-0 rounded-full px-0 max-xl:w-10 xl:hidden" aria-label={tr({ ar: "انشر", en: "Publish" })} onClick={() => openPanel("publish")}><Plus className="size-4" /></Button>
          )}
          <Button type="button" variant="outline" className="h-10 shrink-0 rounded-full px-4 max-sm:w-10 max-sm:px-0" onClick={customise} aria-haspopup="dialog">
            <SlidersHorizontal className="size-4" /><span className="max-sm:sr-only">{tr({ ar: "خصّص", en: "Customise" })}</span>
          </Button>
        </div>

        {peopleHeld && (
          <p className="rounded-3xl border border-dashed p-4 text-sm text-muted-foreground">{tr({ ar: "تظهر هنا الكفاءات المطابقة لوظائفكم بعد توثيق المنشأة.", en: "People who fit your jobs show here once your company is verified." })}</p>
        )}
        {account === undefined ? (
          <div className="h-[36rem] rounded-3xl border bg-card" aria-hidden />
        ) : shown.length ? (
          <ul className="flex flex-col gap-3">{shown.map(render)}</ul>
        ) : (
          <p className="rounded-3xl border border-dashed p-8 text-center text-muted-foreground">{tr({ ar: "لا شيء هنا بهذا الاختيار. غيّر التصفية أو شغّل مصدراً من «خصّص».", en: "Nothing here with this choice. Change the filter or switch a source on in Customise." })}</p>
        )}
      </div>

      <aside className="hidden min-w-0 flex-col gap-4 xl:flex" aria-label={tr({ ar: "عن المستجدات", en: "About the feed" })}>
        {!signed ? (
          <>
            <section className={box}>
              <h2 className="font-semibold">{tr({ ar: "سجّل الدخول لترى ما يطابقك", en: "Sign in to see what fits you" })}</h2>
              <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
                {[{ ar: "ترتيب حسب مطابقتك أنت", en: "Ordered by your own match" }, { ar: "سبب ظهور كل عنصر لك", en: "Why each item is shown to you" }, { ar: "قدّم واحفظ وسجّل حضورك", en: "Apply, save and register" }].map((x) => (
                  <li key={x.en} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />{tr(x)}</li>
                ))}
              </ul>
              {account === null && <Button type="button" className="h-10 self-start rounded-full px-5" onClick={() => gate.require(() => {})}>{tr({ ar: "تسجيل الدخول", en: "Sign in" })}</Button>}
            </section>
            <section className={box}>
              <h2 className="font-semibold">{tr({ ar: "من ينشر هنا", en: "Who publishes here" })}</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">{tr({ ar: "منشآت وجامعات موثقة فقط، وبأنواع محددة: وظيفة، تدريب، فعالية، إعلان. الأفراد لا ينشرون، وملفاتهم لا تظهر هنا.", en: "Verified companies and universities only, in set types: a job, co-op, an event, an announcement. Individuals don't post, and their profiles are not shown here." })}</p>
              <p className="text-sm text-muted-foreground">{tr({ ar: "الترتيب: الأحدث أولاً.", en: "Order: newest first." })}</p>
            </section>
          </>
        ) : (
          <>
            <section className={box}>
              <h2 className="font-semibold">{tr({ ar: "ما يظهر لك", en: "What you see" })}</h2>
              <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
                {cfg.sources.filter((s) => isOn(s.id)).map((s) => <li key={s.id} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />{tr(s.label)}</li>)}
              </ul>
              <Button type="button" variant="outline" className="h-10 self-start rounded-full px-4" onClick={customise}><SlidersHorizontal className="size-4" />{tr({ ar: "خصّص", en: "Customise" })}</Button>
            </section>
            <section className={box}>
              <h2 className="font-semibold">{tr({ ar: "كيف نرتّب", en: "How it is ordered" })}</h2>
              <ol className="flex flex-col gap-2 text-sm text-muted-foreground">
                {[{ ar: "المطابقة لك أولاً", en: "Best match for you first" }, { ar: "ثم الأحدث ومن الجهات الموثقة", en: "Then the newest, from verified organisations" }, { ar: "النشاط يحسم التساوي فقط", en: "Activity only breaks ties" }].map((x, i) => (
                  <li key={x.en} className="flex gap-2.5"><span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-secondary text-xs text-secondary-foreground tabular" aria-hidden>{i + 1}</span>{tr(x)}</li>
                ))}
              </ol>
              <p className="text-sm text-muted-foreground">{tr(cfg.basis.line)} <Link href={cfg.basis.href} className="text-foreground underline underline-offset-4">{tr(cfg.basis.link)}</Link></p>
            </section>
            {org ? (
              <section className={box}>
                <h2 className="font-semibold">{audience === "company" ? tr({ ar: "انشر لمتابعيكم", en: "Publish to your followers" }) : tr({ ar: "انشروا لطلابكم وللمنشآت", en: "Publish to students and companies" })}</h2>
                <p className="text-sm leading-relaxed text-muted-foreground">{approved ? tr({ ar: "الجهات الموثقة تنشر أنواعاً محددة فقط: وظيفة، حملة، فعالية، إعلان.", en: "Verified organisations publish set types only: a job, a campaign, an event, an announcement." }) : tr({ ar: "يُفتح النشر بعد توثيق الجهة.", en: "Publishing opens once your organisation is verified." })}</p>
                {approved && <Button type="button" className="h-10 self-start rounded-full px-5" onClick={() => openPanel("publish")}><Plus className="size-4" />{tr({ ar: "انشر", en: "Publish" })}</Button>}
              </section>
            ) : audience === "investor" ? (
              <section className={box}>
                <h2 className="font-semibold">{tr({ ar: "كل فرصة تبدأ باجتماع", en: "Every opportunity starts with a meeting" })}</h2>
                <p className="text-sm leading-relaxed text-muted-foreground">{tr({ ar: "اطلب اجتماعاً، وفريق موك هب يرتبه مع المؤسسين.", en: "Request a meeting and MockHub's team arranges it with the founders." })}</p>
                <Button render={<Link href="/investor/meetings" />} variant="outline" className="h-10 self-start rounded-full px-4">{tr({ ar: "الاجتماعات", en: "Meetings" })}</Button>
              </section>
            ) : (
              <section className={box}>
                <h2 className="font-semibold">{tr({ ar: "ملفك هو منشورك", en: "Your profile is your post" })}</h2>
                <p className="text-sm leading-relaxed text-muted-foreground">{tr({ ar: "لا تحتاج إلى كتابة منشورات. حين توثّق شهادة أو تنهي مشروعاً أو تعلن أنك متاح للعمل، يظهر ذلك للمنشآت الموثقة التي تطابقها.", en: "You don't write posts. When you verify a degree, finish a project or mark yourself open to work, verified companies that match see it." })}</p>
                <Button render={<Link href="/me/campaigns" />} variant="outline" className="h-10 self-start rounded-full px-4">{tr({ ar: "حملاتي", en: "My campaigns" })}</Button>
              </section>
            )}
          </>
        )}
      </aside>

      {used.customise && signed && (
        <CustomisePanel open={panel === "customise"} onOpenChange={(o) => setPanel(o ? "customise" : null)} sources={cfg.sources} isOn={isOn} basis={cfg.basis}
          onToggle={(id) => { const next = !isOn(id); src.set((p) => ({ ...p, [id]: next })); if (!next && filter === id) setFilter("all") }}
          onReset={() => { src.set({}); setFilter("all") }} />
      )}
      {used.publish && org && <PublishPanel open={panel === "publish"} onOpenChange={(o) => setPanel(o ? "publish" : null)} kind={audience === "company" ? "company" : "university"} org={orgName ?? ""} />}
    </div>
  )
}

const NONE: Record<string, boolean> = {}
