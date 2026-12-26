import { IncubatorMark } from "@/components/brand/logos"
import { tx, type Lang, type Txt } from "@/lib/i18n"
import { cn } from "@/lib/utils"

/*
 * «هرم الغذاء»: the same loop as layers. Universities produce, Seerah and Jobs
 * carry, companies consume and give ratings back, and MockHub, at the top,
 * breaks what comes out down and returns it to the base (the dashed navy line).
 */

type Row = { name: Txt; sub: Txt; eats: Txt; tone: "navy" | "ink" | "sand" | "paper"; cells: (Txt & { note?: Txt; soft?: boolean })[] }
const ROWS: Row[] = [
  { name: { ar: "المحلّلون", en: "Decomposers" }, sub: { ar: "موك هب تقرأ", en: "MockHub reads" }, eats: { ar: "تتغذى على ما تقوله الشركات عن المتدربين، وتعيده إلى الجامعات", en: "Feed on what companies say about trainees, and return it to universities" }, tone: "navy", cells: [{ ar: "تقييمات التدريب", en: "Co-op ratings" }, { ar: "الفجوات", en: "Gaps" }, { ar: "المقررات المقترحة", en: "Suggested courses" }, { ar: "مؤشرات الجامعة", en: "University figures" }] },
  { name: { ar: "المستهلكون", en: "Consumers" }, sub: { ar: "الشركات", en: "Companies" }, eats: { ar: "تستهلك المواهب: تختار وتدرّب وتوظّف", en: "Consume talent: choose, train and hire" }, tone: "ink", cells: [{ ar: "نماء الرقمية", en: "Namaa Digital" }, { ar: "مجموعة الواحة", en: "Al Waha Group" }, { ar: "مسار", en: "Masar" }, { ar: "رحلاتي", en: "Rihlati", note: { ar: "موك هب شريك 50%", en: "MockHub 50% partner" }, soft: true }, { ar: "رَيّ", en: "Rayy", note: { ar: "من مشروع تخرج", en: "From a graduation project" }, soft: true }] },
  { name: { ar: "الناقلون", en: "Carriers" }, sub: { ar: "سيرة موك هب ووظائف موك هب", en: "MockHub Seerah and MockHub Jobs" }, eats: { ar: "تحمل الطالب من الجامعة إلى الشركة", en: "Carry the student from university to company" }, tone: "sand", cells: [{ ar: "بطاقة سيرة", en: "Seerah card" }, { ar: "ستاند موك هب", en: "MockHub Stand" }, { ar: "الملف الموثّق", en: "Verified profile" }, { ar: "المطابقة", en: "Matching" }, { ar: "القيمة السوقية", en: "Market value" }, { ar: "الرسائل والمكالمات", en: "Messages and calls" }] },
  { name: { ar: "المنتجون", en: "Producers" }, sub: { ar: "الجامعات", en: "Universities" }, eats: { ar: "تنتج المعرفة: طلاب وخريجون وأبحاث", en: "Produce knowledge: students, graduates and research" }, tone: "paper", cells: [{ ar: "الإمام عبدالرحمن", en: "Imam Abdulrahman" }, { ar: "الملك فهد", en: "King Fahd" }, { ar: "الملك سعود", en: "King Saud" }, { ar: "الملك عبدالعزيز", en: "King Abdulaziz" }, { ar: "الأميرة نورة", en: "Princess Nourah" }, { ar: "أم القرى", en: "Umm Al-Qura" }, { ar: "الملك فيصل", en: "King Faisal" }] },
]
const UP: Txt[] = [{ ar: "تقييمات وقرارات توظيف", en: "Ratings and hiring decisions" }, { ar: "سِيَر موثّقة ومطابقة", en: "Verified, matched CVs" }, { ar: "طلاب وخريجون", en: "Students and graduates" }]
const TONE = {
  navy: "bg-[#3A4560] text-[#F5F2EC]",
  ink: "bg-[#1F1D1A] text-[#F5F2EC] dark:bg-[#F5F2EC] dark:text-[#1F1D1A]",
  sand: "bg-[#E6DBC7] text-[#1F1D1A]",
  paper: "bg-card text-foreground",
}
const hex = "[clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)]"

export function FoodWeb({ lang, className }: { lang: Lang; className?: string }) {
  return (
    <div className={cn("grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-center", className)}>
      <div className="flex flex-col gap-2">
        <p className="mx-auto max-w-md text-center text-sm leading-relaxed text-muted-foreground"><b className="font-semibold text-foreground">{tx(lang, { ar: "الأثر الخارج:", en: "What comes out:" })}</b> {tx(lang, { ar: "وظائف في التخصص، ورواتب أقرب إلى قيمة أصحابها، ومؤشرات تقترب من مستهدفات رؤية 2030.", en: "Jobs in the field, salaries closer to people's worth, and figures nearer the Vision 2030 targets." })}</p>
        <div className="relative pe-6 md:pe-10">
          {/* the returning food: from the top, down the side, back into the base */}
          <div aria-hidden className="absolute end-0 top-[9%] bottom-[9%] w-4 rounded-e-2xl border-y-2 border-e-2 border-dashed border-[#3A4560] md:w-8 dark:border-[#8C97B5]" />
          {ROWS.map((r, i) => (
            <div key={r.name.en}>
              <div className="grid items-center gap-1.5 md:grid-cols-[8rem_minmax(0,1fr)] md:gap-4">
                <div className="flex items-baseline gap-2 md:flex-col md:items-start md:gap-0">
                  <span className="text-sm font-semibold md:text-base">{tx(lang, r.name)}</span>
                  <span className="text-[0.7rem] text-muted-foreground md:text-xs">{tx(lang, r.sub)}</span>
                  <span className="hidden text-xs leading-snug text-muted-foreground md:block">{tx(lang, r.eats)}</span>
                </div>
                <ul className="flex justify-center gap-[1%]">
                  {r.cells.map((c) => (
                    <li key={c.en} className={cn("relative flex aspect-[106/122] w-[13.6%] flex-col items-center justify-center px-[1.5%] text-center", hex, c.soft ? "bg-[#A39E92] text-white" : TONE[r.tone])}>
                      {r.tone === "paper" && <svg viewBox="0 0 106 122" className="pointer-events-none absolute inset-0 size-full" aria-hidden><polygon points="53,1 105,31 105,91 53,121 1,91 1,31" fill="none" stroke="var(--border)" strokeWidth="2" /></svg>}
                      <span className="text-[0.6rem] font-medium leading-tight sm:text-[0.7rem] md:text-xs">{tx(lang, c)}</span>
                      {c.note && <span className="hidden text-[0.6rem] leading-tight opacity-85 md:block">{tx(lang, c.note)}</span>}
                    </li>
                  ))}
                </ul>
              </div>
              {i < UP.length && (
                <p className="grid gap-2 py-1.5 md:grid-cols-[8rem_minmax(0,1fr)] md:gap-4">
                  <span className="hidden md:block" />
                  <span className="flex items-center justify-center gap-1.5 text-[0.7rem] text-muted-foreground md:text-xs"><span aria-hidden className={i === 0 ? "text-success" : ""}>▲</span>{tx(lang, UP[i])}</span>
                </p>
              )}
            </div>
          ))}
        </div>
        <p className="mx-auto max-w-md text-center text-sm leading-relaxed text-muted-foreground"><b className="font-semibold text-foreground">{tx(lang, { ar: "الطاقة الداخلة:", en: "What goes in:" })}</b> {tx(lang, { ar: "وقت الطالب وجهده، وأساتذته، وأبحاث جامعته.", en: "The student's time and effort, their professors, and their university's research." })}</p>
      </div>

      <div className="flex flex-col gap-5 leading-relaxed">
        <p><b className="font-semibold">{tx(lang, { ar: "الخط الأزرق المتقطع هو الغذاء العائد:", en: "The dashed blue line is the food that returns:" })}</b> <span className="text-muted-foreground">{tx(lang, { ar: "فجوات مثبتة ومقررات مقترحة تنزل من القمة إلى الأقسام، فتنبت الدفعة التالية أقوى.", en: "proven gaps and suggested courses go down from the top to the departments, so the next class grows stronger." })}</span></p>
        <p><b className="font-semibold">{tx(lang, { ar: "ما يحدث لو انقطعت طبقة.", en: "If a layer breaks." })}</b> <span className="text-muted-foreground">{tx(lang, { ar: "بلا ناقلين تصل السِّيَر متأخرة وغير موثّقة. بلا محلّلين تبقى التقييمات في أدراج الشركات، ويبقى المقرر كما هو لسنوات.", en: "Without carriers, CVs arrive late and unverified. Without decomposers, ratings stay in company drawers and courses stay the same for years." })}</span></p>
        <p><b className="font-semibold">{tx(lang, { ar: "لماذا الهرم أعرض من تحت.", en: "Why the base is widest." })}</b> <span className="text-muted-foreground">{tx(lang, { ar: "سبع جامعات تغذّي خمس جهات توظيف، لأن كل شركة تستقبل متدربين من أكثر من جامعة، وهذا ما يجعل المقارنة بين الدفعات ممكنة.", en: "Seven universities feed five employers, because each company takes trainees from more than one university, which is what makes comparing classes possible." })}</span></p>
        <div className="flex gap-3 border-t pt-5">
          <IncubatorMark className="size-8 shrink-0" aria-hidden />
          <p><b className="font-semibold">{tx(lang, { ar: "الحاضنة.", en: "The incubator." })}</b> <span className="text-muted-foreground">{tx(lang, { ar: "بحث أو مشروع تخرج يصير شركة تستهلك المواهب هي أيضاً، كما في الخليتين الرماديتين.", en: "Research or a graduation project becomes a company that consumes talent too, like the two grey cells." })}</span></p>
        </div>
      </div>
    </div>
  )
}
