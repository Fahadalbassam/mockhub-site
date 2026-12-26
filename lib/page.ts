import { asLang, type Lang } from "@/lib/i18n"

/** Read the language from a page's params. */
export async function langOf(params: Promise<{ lang: string }>): Promise<Lang> {
  return asLang((await params).lang)
}
