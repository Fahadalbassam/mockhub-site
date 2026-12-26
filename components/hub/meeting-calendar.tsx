"use client"

import { arSA, enUS } from "date-fns/locale"
import { getDefaultClassNames } from "react-day-picker"
import { Calendar } from "@/components/ui/calendar"
import type { Lang } from "@/lib/i18n"

/** The meeting form's day picker, with its date library and locales: loaded when step 2 opens. */
export function MeetingCalendar({ lang, day, onSelect }: { lang: Lang; day: Date | undefined; onSelect: (d: Date | undefined) => void }) {
  const today = new Date()
  return (
    <Calendar
      mode="single"
      selected={day}
      onSelect={onSelect}
      locale={lang === "ar" ? arSA : enUS}
      dir={lang === "ar" ? "rtl" : "ltr"}
      numerals="latn"
      // Short day names (single Arabic letters), so the week fits the same roomy grid in both languages.
      formatters={{ formatWeekdayName: (d) => d.toLocaleDateString(lang === "ar" ? "ar-SA" : "en-GB", { weekday: lang === "ar" ? "narrow" : "short" }).slice(0, 2) }}
      disabled={[{ before: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1) }, { dayOfWeek: [5, 6] }]}
      // Phones: the month fills the card, so day cells grow to a 44px tap target. Desktop keeps its fitted grid.
      className="rounded-2xl border p-3 max-md:p-2 [--cell-size:--spacing(9)] max-md:[--cell-size:--spacing(11)]"
      classNames={{ root: `w-full md:w-fit ${getDefaultClassNames().root}` }}
    />
  )
}
