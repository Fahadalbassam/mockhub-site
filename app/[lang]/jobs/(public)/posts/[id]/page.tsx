import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { POSTS } from "@/lib/data/posts"
import { UserAvatar } from "@/components/shell/user-avatar"
import { ShareLink } from "@/components/jobs-public/share-link"
import { SavePostButton } from "@/components/jobs-public/keep-buttons"
import Link from "next/link"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { readTime } from "@/lib/count"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"
import { ago } from "@/lib/data"

export function generateStaticParams() {
  return POSTS.map((p) => ({ id: p.id }))
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id: key } = await params
  const p = POSTS.find((x) => x.id === key)
  return { title: p ? p.title.ar : "مقال" }
}

export default async function PostPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const lang = await langOf(params)
  const { id: key } = await params
  const p = POSTS.find((x) => x.id === key)
  if (!p) notFound()
  const Back = lang === "ar" ? ArrowRight : ArrowLeft
  const more = POSTS.filter((x) => x.id !== p.id).sort((x, y) => Number(y.audience === p.audience) - Number(x.audience === p.audience)).slice(0, 2)
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-12 px-4 py-10 md:py-16">
      <article className="flex flex-col gap-6">
        <Link href="/posts" className="-mb-2 flex min-h-11 w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><Back className="size-4" aria-hidden />{tx(lang, { ar: "الحملات والمحتوى", en: "Campaigns and content" })}</Link>
        <span className="text-sm text-muted-foreground">{tx(lang, p.kind)} · <span className="tabular">{readTime(lang, p.minutes)}</span></span>
        <h1 className="-mt-2 text-3xl font-semibold leading-tight md:text-4xl">{tx(lang, p.title)}</h1>
        <div className="flex items-center justify-between gap-4 border-y py-4">
          <span className="flex items-center gap-3">
            <UserAvatar name={tx(lang, p.author)} />
            <span className="flex flex-col">
              <span className="font-medium">{tx(lang, p.author)}</span>
              <span className="text-sm text-muted-foreground">{tx(lang, ago(p.days))}</span>
            </span>
          </span>
          <span className="flex items-center gap-2"><SavePostButton id={p.id} withLabel /><ShareLink path={`/posts/${p.id}`} /></span>
        </div>
        <p className="text-xl leading-relaxed text-ink-soft">{tx(lang, p.excerpt)}</p>
        {p.body.map((b, i) => <p key={i} className="text-lg leading-[1.9]">{tx(lang, b)}</p>)}
      </article>
      <section className="flex flex-col gap-4 border-t pt-8">
        <h2 className="text-lg font-semibold">{tx(lang, { ar: "اقرأ أيضاً", en: "Read next" })}</h2>
        <ul className="flex flex-col divide-y">
          {more.map((m) => (
            <li key={m.id}>
              <Link href={`/posts/${m.id}`} className="group flex flex-col gap-1 py-4">
                <span className="font-semibold leading-snug group-hover:underline group-hover:decoration-stone group-hover:underline-offset-4">{tx(lang, m.title)}</span>
                <span className="text-sm text-muted-foreground">{tx(lang, m.author)} · <span className="tabular">{readTime(lang, m.minutes)}</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
