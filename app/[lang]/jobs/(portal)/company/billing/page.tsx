import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { Billing } from "@/components/company/billing"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "الاشتراك والفوترة" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "الاشتراك والفوترة", en: "Plan and billing" })} description={tx(lang, { ar: "الخطة وطريقة الدفع والفواتير الضريبية.", en: "Your plan, payment method and tax invoices." })} />
      <Billing />
    </>
  )
}
