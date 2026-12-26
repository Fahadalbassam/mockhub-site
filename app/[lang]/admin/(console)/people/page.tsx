import Link from "next/link"
import { guardSection } from "@/lib/server/admin-guard"
import { NotForRole } from "@/components/admin/not-for-role"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"
import { AdminHeader, SimpleTable } from "@/components/admin/parts"
import { PeopleAdmin } from "@/components/admin/people-admin"
import { PEOPLE, COMPANIES, CITIES, universityById } from "@/lib/data"
import { canSee } from "@/lib/data/admin-roles"

export const metadata = { title: "الأشخاص والمساحات" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  const session = await guardSection("people")
  if (!session) return <NotForRole lang={lang} />
  const people = PEOPLE.map((p) => ({
    id: p.id, name: p.name, headline: p.headline, city: CITIES[p.city], university: p.university ? universityById(p.university)?.short : undefined,
    major: p.major, years: p.years, skills: p.skills, open: p.open, username: p.username,
  }))
  return (
    <>
      <AdminHeader lang={lang} title={{ ar: "الأشخاص والمساحات", en: "People and workspaces" }} line={{ ar: "للاطلاع فقط. فتح ملف أي شخص يُسجّل في سجل التدقيق.", en: "Read only. Opening anyone's profile is written to the audit log." }} />
      <PeopleAdmin people={people} />
      <div className="mb-3 mt-8 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold">{tx(lang, { ar: "مساحات المنشآت", en: "Company workspaces" })}</h2>
        {canSee(session.role, "companies") && <Link href="/companies" className="text-sm underline underline-offset-4">{tx(lang, { ar: "افتح المنشآت", en: "Open companies" })}</Link>}
      </div>
      <SimpleTable head={[tx(lang, { ar: "المنشأة", en: "Company" }), tx(lang, { ar: "المدينة", en: "City" }), tx(lang, { ar: "الحالة", en: "Status" })]} rows={COMPANIES.map((c) => [tx(lang, c.name), tx(lang, CITIES[c.city]), c.verified ? tx(lang, { ar: "موثقة", en: "Verified" }) : tx(lang, { ar: "قيد التوثيق", en: "Being verified" })])} />
    </>
  )
}
