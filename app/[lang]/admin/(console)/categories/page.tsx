import { guardSection } from "@/lib/server/admin-guard"
import { NotForRole } from "@/components/admin/not-for-role"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"
import { AdminHeader } from "@/components/admin/parts"
import { CITIES, SECTORS, LEVELS } from "@/lib/data"

export const metadata = { title: "التصنيفات" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  if (!(await guardSection("categories"))) return <NotForRole lang={lang} />
  const groups = [
    { title: { ar: "القطاعات", en: "Sectors" }, items: Object.values(SECTORS) },
    { title: { ar: "المدن", en: "Cities" }, items: Object.values(CITIES) },
    { title: { ar: "المستويات", en: "Levels" }, items: Object.values(LEVELS) },
  ]
  return (
    <>
      <AdminHeader lang={lang} title={{ ar: "التصنيفات", en: "Categories" }} line={{ ar: "القوائم التي تستخدمها كل النماذج في المنصة.", en: "The lists every form on the platform uses." }} />
      <div className="grid gap-4 md:grid-cols-3">
        {groups.map((g) => (
          <section key={g.title.en} className="flex flex-col gap-3 rounded-3xl border bg-card p-5">
            <h2 className="font-semibold">{tx(lang, g.title)}</h2>
            <ul className="flex flex-wrap gap-1.5">{g.items.map((i) => <li key={i.en} className="rounded-full border px-3 py-1 text-sm">{tx(lang, i)}</li>)}</ul>
          </section>
        ))}
      </div>
    </>
  )
}
