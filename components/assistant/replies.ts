import {
  APP_STAGES, CANDIDATES, CITIES, COMPANY_JOBS, CONTACTS, COOP, DEMANDED_SKILLS, DEPARTMENTS, EMERGING_SKILLS, JOBS, MARKET_TIERS,
  ROLE_SALARIES, SALARY_BY_CITY, UNIVERSITY_KPIS, companyById, jobById, marketValue, personById, t,
  type Application, type Job, type MvAnswers,
} from "@/lib/data"
import { CV_FEEDBACK, PENDING_LOGS, PROFILE, TRAINEES } from "@/lib/data/personal"
import { num, type Txt } from "@/lib/i18n"
import type { Role } from "@/lib/routes"

/*
 * The career assistant's answers. No model behind it: every reply is written
 * here from the seed data in lib/data and the signed-in person's own records,
 * so it reads as specific to them. The chat adds the closing line
 * "الذكاء يقترح، والقرار لك" under every answer.
 */

/* ---------- Shapes ---------- */

export type Block =
  | { kind: "p"; text: Txt }
  | { kind: "list"; items: Txt[]; ordered?: boolean }
  | { kind: "figure"; value: Txt; label: Txt }
  | { kind: "draft"; title?: Txt; lines: Txt[] }

/** A quick reply: shows `label` as the person's message, then runs `payload`. */
export type Chip = { label: Txt; payload: string }
/** A way into the portal. */
export type LinkChip = { label: Txt; href: string }
export type Reply = { blocks: Block[]; chips?: Chip[]; links?: LinkChip[] }

export type ChatMsg =
  | { id: string; from: "me"; text: Txt }
  | ({ id: string; from: "assistant" } & Reply)

/** A guided exchange waiting for something the person types. */
export type Flow =
  | { kind: "interview"; job: string; q: number; strong: number }
  | { kind: "log" }
  | { kind: "jd" }
  | null

export type RequestId =
  | "cv" | "interview" | "advice" | "value" | "jobs" | "letter" | "log"
  | "jd" | "screen" | "questions" | "salary"
  | "outcomes" | "update" | "partners"
  | "review" | "evaluation"

/** What the assistant knows about the person it is talking to. */
export type Ctx = {
  role: Role
  /** First name, as written in the account. */
  name: string
  apps: Application[]
  mvAnswers: Partial<MvAnswers>
  /** True once the person has worked out their market value in the calculator. */
  mvDone: boolean
  cvFixed: string[]
  /** The company or university the person works for. */
  org: Txt
  /** A co-op file has started (a provider took the student on). */
  coop: boolean
}

export const SIGN_OFF: Txt = t("الذكاء يقترح، والقرار لك", "AI suggests, you decide")

/* ---------- Requests in the "+" menu ---------- */

export const REQUESTS: Record<RequestId, { label: Txt; prompt: Txt }> = {
  cv: { label: t("حلّل سيرتي الذاتية", "Analyse my CV"), prompt: t("حلّل سيرتي الذاتية", "Analyse my CV") },
  interview: { label: t("تمرّن على مقابلة", "Practise an interview"), prompt: t("أريد أن أتمرّن على مقابلة", "I'd like to practise an interview") },
  advice: { label: t("نصيحة مهنية", "Career advice"), prompt: t("أحتاج نصيحة مهنية", "I need some career advice") },
  value: { label: t("اشرح قيمتي السوقية", "Explain my market value"), prompt: t("اشرح لي قيمتي السوقية", "Explain my market value") },
  jobs: { label: t("وظائف تناسبني", "Find matching jobs"), prompt: t("ما الوظائف التي تناسبني؟", "Which jobs match me?") },
  letter: { label: t("اكتب خطاب تقديم", "Write a cover letter"), prompt: t("اكتب لي خطاب تقديم", "Write me a cover letter") },
  log: { label: t("ساعدني في السجل الأسبوعي", "Help with my weekly log"), prompt: t("ساعدني في كتابة السجل الأسبوعي", "Help me write my weekly log") },
  jd: { label: t("اكتب وصفاً وظيفياً", "Write a job description"), prompt: t("اكتب وصفاً وظيفياً", "Write a job description") },
  screen: { label: t("افرز المتقدمين لوظيفة", "Screen applicants for a job"), prompt: t("افرز المتقدمين لإحدى وظائفنا", "Screen the applicants for one of our jobs") },
  questions: { label: t("اقترح أسئلة مقابلة", "Suggest interview questions"), prompt: t("اقترح أسئلة للمقابلة", "Suggest interview questions") },
  salary: { label: t("مقارنة راتب لدور", "Salary benchmark for a role"), prompt: t("قارن راتب دور بالسوق", "Benchmark a role's salary") },
  outcomes: { label: t("لخّص نتائج التوظيف", "Summarise employment outcomes"), prompt: t("لخّص نتائج توظيف خريجينا", "Summarise our graduates' employment outcomes") },
  update: { label: t("صُغ تحديثاً للطلاب", "Draft an update to students"), prompt: t("صُغ تحديثاً للطلاب", "Draft an update to students") },
  partners: { label: t("اقترح شركات شريكة", "Find partner companies"), prompt: t("اقترح شركات نتشارك معها", "Suggest companies to partner with") },
  review: { label: t("راجع سجلاً أسبوعياً", "Review a weekly log"), prompt: t("راجع معي سجلاً أسبوعياً", "Review a weekly log with me") },
  evaluation: { label: t("صُغ ملاحظة تقييم", "Draft an evaluation note"), prompt: t("صُغ ملاحظة تقييم لمتدرب", "Draft an evaluation note for a trainee") },
}

export function menuFor(role: Role): RequestId[] {
  switch (role) {
    case "individual": return ["cv", "interview", "advice", "value", "jobs", "letter"]
    case "student": return ["cv", "interview", "advice", "value", "jobs", "letter", "log"]
    case "company": return ["jd", "screen", "questions", "salary"]
    case "university": return ["outcomes", "update", "partners"]
    case "faculty": return ["review", "evaluation"]
    default: return []
  }
}

/** The 3–4 chips under the greeting. */
function startersFor(role: Role): RequestId[] {
  switch (role) {
    case "individual": return ["cv", "interview", "value", "jobs"]
    case "student": return ["log", "interview", "jobs", "cv"]
    case "company": return ["screen", "jd", "questions", "salary"]
    case "university": return ["outcomes", "partners", "update"]
    case "faculty": return ["review", "evaluation"]
    default: return []
  }
}

const reqChip = (id: RequestId): Chip => ({ label: REQUESTS[id].label, payload: `req:${id}` })

/* ---------- Small helpers ---------- */

const sarT = (v: number): Txt => t(`${num("ar", v)} ر.س`, `SAR ${num("en", v)}`)
const rangeT = (a: number, b: number): Txt => t(`${num("ar", a)} – ${num("ar", b)} ر.س`, `SAR ${num("en", a)} – ${num("en", b)}`)
const join = (...parts: Txt[]): Txt => ({ ar: parts.map((p) => p.ar).join(""), en: parts.map((p) => p.en).join("") })
const p = (text: Txt): Block => ({ kind: "p", text })
const list = (items: Txt[], ordered = false): Block => ({ kind: "list", items, ordered })
const same = (s: string): Txt => ({ ar: s, en: s })

const companyOf = (job: Job) => companyById(job.company).name
const jobLine = (job: Job) => join(job.title, t(" · ", " · "), companyOf(job), t(" · ", " · "), CITIES[job.city])

/** Same scoring the jobs list uses, so the numbers agree. */
function matchFor(job: Job, field?: string) {
  const map: Record<string, string[]> = {
    software: ["j101", "j106", "j111", "j113"], data: ["j102", "j110"], security: ["j103"], engineering: ["j104", "j108", "j112"],
    finance: ["j114", "j102"], hr: ["j105"], marketing: ["j109"], health: ["j110"],
  }
  const hit = field && map[field]?.includes(job.id)
  return hit ? 84 + (job.id.charCodeAt(3) % 12) : 58 + (job.id.charCodeAt(3) % 20)
}

const student = (c: Ctx) => c.role === "student"
const field = (c: Ctx) => c.mvAnswers.field ?? (student(c) ? "data" : "software")
const mvInput = (c: Ctx): Partial<MvAnswers> => (c.mvDone ? c.mvAnswers : { field: field(c), city: c.mvAnswers.city ?? "khobar", degree: "bachelor", years: student(c) ? 0 : 3 })
const cvScore = (c: Ctx) => Math.min(97, 82 + c.cvFixed.length * 6)
const live = (a: Application) => ["submitted", "review", "shortlisted", "interview"].includes(a.stage)
const STAGE_RANK: Record<string, number> = { interview: 0, shortlisted: 1, review: 2, submitted: 3 }

/** Jobs the person is in the middle of, most advanced first. */
function activeJobs(c: Ctx): Job[] {
  return c.apps
    .filter(live)
    .sort((a, b) => (STAGE_RANK[a.stage] ?? 9) - (STAGE_RANK[b.stage] ?? 9))
    .map((a) => jobById(a.job))
    .filter((j): j is Job => !!j)
}

function matchingJobs(c: Ctx, count = 3): Job[] {
  const applied = new Set(c.apps.map((a) => a.job))
  return JOBS
    .filter((j) => (student(c) ? j.type === "coop" || j.level === "entry" || j.level === "junior" : j.type !== "coop") && !applied.has(j.id))
    .sort((a, b) => matchFor(b, field(c)) - matchFor(a, field(c)))
    .slice(0, count)
}

/* ---------- Greeting ---------- */

export function greeting(c: Ctx): Reply {
  const hello = c.name ? t(`أهلاً ${c.name}.`, `Hello ${c.name}.`) : t("أهلاً بك.", "Hello.")
  const what: Record<string, Txt> = {
    individual: t(" أساعدك في سيرتك ومقابلاتك وقيمتك السوقية، وأقرأ من طلباتك وملفك في موك هب.", " I can help with your CV, interviews and market value, using your applications and profile on MockHub."),
    student: t(" أساعدك في تدريبك التعاوني وسيرتك ومقابلاتك، وأقرأ من سجلاتك وطلباتك في موك هب.", " I can help with your co-op, CV and interviews, using your logs and applications on MockHub."),
    company: join(t(" أساعدك في التوظيف لدى ", " I can help with hiring at "), c.org, t(": الوصف الوظيفي، وفرز المتقدمين، والمقابلات، والرواتب.", ": job descriptions, screening, interviews and salaries.")),
    university: join(t(" أساعدك في متابعة توظيف خريجي ", " I can help you follow the employment of "), c.org, t("، والتواصل مع الطلاب، والشراكات.", " graduates, talk to students and find partners.")),
    faculty: t(" أساعدك في مراجعة سجلات المتدربين وكتابة ملاحظات التقييم.", " I can help you review trainees' logs and write evaluation notes."),
  }
  return {
    blocks: [p(join(hello, what[c.role] ?? t("", ""))), p(t("اختر طلباً، أو اكتب سؤالك، أو افتح قائمة + للمزيد.", "Pick a request, write your question, or open the + menu for more."))],
    chips: startersFor(c.role).map(reqChip),
  }
}

/* ---------- Person: CV ---------- */

function cvReply(c: Ctx): Reply {
  const score = cvScore(c)
  const open = CV_FEEDBACK.filter((f) => f.level !== "good" && !c.cvFixed.includes(f.id))
  const target = activeJobs(c)[0] ?? matchingJobs(c, 1)[0]
  const missing = target ? target.skills.filter((s) => !PROFILE.skills.includes(s)) : []
  const blocks: Block[] = [
    { kind: "figure", value: same(`${score}%`), label: t("جاهزية سيرتك لأنظمة الفرز", "CV readiness for screening systems") },
  ]
  if (target) blocks.push(p(join(t("قارنت سيرتك بإعلان «", "I compared your CV with the "), target.title, t("» لدى ", " post at "), companyOf(target), t(".", "."))))
  if (open.length) {
    blocks.push(p(t(`${open.length === 1 ? "بند واحد" : `${num("ar", open.length)} بنود`} ترفع الجاهزية إلى نحو ${Math.min(97, score + open.length * 6)}%:`, `${open.length === 1 ? "One change takes" : `${open.length} changes take`} it to about ${Math.min(97, score + open.length * 6)}%:`)))
    blocks.push(list(open.map((f) => join(f.title, t(": ", ": "), f.fix)), true))
  } else {
    blocks.push(p(t("عالجت كل ملاحظات الفرز. سيرتك جاهزة، ويبقى أن تخصص سطر النبذة لكل وظيفة تتقدم لها.", "You've fixed every screening note. Your CV is ready; just tailor the summary line to each job you apply for.")))
  }
  if (missing.length) blocks.push(p(t(`الإعلان يطلب ${missing.join("، ")} ولا تظهر في سيرتك. إن كنت تعرفها فاذكرها نصاً.`, `The post asks for ${missing.join(", ")}, which your CV doesn't show. If you know them, list them in plain text.`)))
  return {
    blocks,
    links: [{ label: t("افتح سيرتي", "Open my CV"), href: "/me/cv" }],
    chips: [{ label: t("أعد كتابة نبذتي", "Rewrite my summary"), payload: "x:summary" }, reqChip("interview")],
  }
}

function summaryReply(c: Ctx): Reply {
  const x = PROFILE.experience[0]
  const target = activeJobs(c)[0]
  return {
    blocks: [
      p(t("نبذة من سطرين، تبدأ بما تجيده وتنتهي بنتيجة بالأرقام:", "A two-line summary that opens with what you do and ends with a result in numbers:")),
      { kind: "draft", lines: [
        join(x.title, t(` بخبرة ${num("ar", 3)} سنوات في React وTypeScript، أبني واجهات عربية سريعة وسهلة الوصول.`, ` with 3 years of React and TypeScript, building fast, accessible Arabic interfaces.`)),
        join(t("في ", "At "), x.org, t("، ", ", "), x.note ?? t("", ""), t("، وأبحث عن دور هجين في الشرقية أو الرياض.", ", and looking for a hybrid role in the Eastern Province or Riyadh.")),
      ] },
      ...(target ? [p(join(t("لإعلان «", "For the "), target.title, t("» اذكر Next.js في السطر الأول، فهو في متطلباته.", " post, name Next.js in the first line; it's in the requirements.")))] : []),
    ],
    links: [{ label: t("عدّل الملف المهني", "Edit my profile"), href: "/me/profile" }],
    chips: [reqChip("letter"), reqChip("jobs")],
  }
}

/* ---------- Person: interview practice ---------- */

function interviewStart(c: Ctx): Reply {
  const jobs = [...activeJobs(c), ...matchingJobs(c, 2)].filter((j, i, a) => a.findIndex((x) => x.id === j.id) === i).slice(0, 3)
  const next = c.apps.find((a) => a.stage === "interview")
  const note = next?.history.at(-1)?.note
  return {
    blocks: [
      p(t("أطرح عليك ثلاثة أسئلة واحداً بعد الآخر، كما تطرحها لجنة المقابلة، وأعطيك ملاحظة بعد كل إجابة.", "I'll ask three questions one at a time, the way an interview panel would, with feedback after each answer.")),
      ...(next && note ? [p(join(t("لديك مقابلة قادمة: ", "You have one coming up: "), note, t(". أقترح أن نبدأ بها.", ". I suggest we start there.")))] : []),
      p(t("لأي وظيفة نتمرّن؟", "Which job shall we practise for?")),
    ],
    chips: jobs.map((j) => ({ label: join(j.title, t(" · ", " · "), companyOf(j)), payload: `iv:${j.id}` })),
  }
}

function interviewQuestions(job: Job): Txt[] {
  const co = companyOf(job)
  return [
    join(t("حدّثنا عن مشروع يجعلك مناسباً لوظيفة «", "Tell us about a project that makes you right for the "), job.title, t("». ماذا فعلت أنت تحديداً؟", " role. What did you do yourself?")),
    t(`الإعلان يطلب ${job.skills.slice(0, 2).join(" و")}. صف مشكلة حقيقية حللتها بإحداهما.`, `The post asks for ${job.skills.slice(0, 2).join(" and ")}. Describe a real problem you solved with one of them.`),
    join(t("لماذا ", "Why "), co, t(" تحديداً، وأين تريد أن تكون بعد ثلاث سنوات؟", " in particular, and where do you want to be in three years?")),
  ]
}

const IV_CHIPS: Chip[] = [
  { label: t("تخطَّ هذا السؤال", "Skip this question"), payload: "iv:skip" },
  { label: t("أنهِ التمرين", "End the practice"), payload: "iv:stop" },
]

function interviewAsk(job: Job, q: number, lead: Block[]): Reply {
  return {
    blocks: [...lead, p(t(`السؤال ${num("ar", q + 1)} من 3`, `Question ${q + 1} of 3`)), p(interviewQuestions(job)[q])],
    chips: IV_CHIPS,
  }
}

function interviewFeedback(answer: string): { strong: boolean; text: Txt } {
  const words = answer.trim().split(/\s+/).filter(Boolean).length
  const hasNumber = /[\d٠-٩]/.test(answer)
  if (words < 12) return { strong: false, text: t("إجابة قصيرة. احكِ الموقف، وما فعلته أنت، والنتيجة. ثلاث إلى خمس جمل تكفي.", "A short answer. Give the situation, what you did yourself, and the result. Three to five sentences is enough.") }
  if (!hasNumber) return { strong: false, text: t("بناء واضح. أضف رقماً للنتيجة (وقت، نسبة، عدد مستخدمين) ليصدقها من يسمعها.", "Clear structure. Add a number to the result (time, percentage, users) so the panel believes it.") }
  return { strong: true, text: t("إجابة قوية: موقف، ودور واضح، ونتيجة بالأرقام. اختمها بما تعلمته في جملة واحدة.", "A strong answer: a situation, a clear role and a result in numbers. Close with what you learned, in one sentence.") }
}

function interviewEnd(c: Ctx, job: Job, strong: number): Reply {
  const app = c.apps.find((a) => a.job === job.id)
  return {
    blocks: [
      p(t(`انتهى التمرين. ${num("ar", strong)} من 3 إجابات كانت قوية.`, `That's the practice done. ${strong} of 3 answers were strong.`)),
      list([
        t("أقوى ما عندك قصص بنتيجة بالأرقام؛ جهّز اثنتين منها.", "Your strongest material is stories with a result in numbers; have two ready."),
        join(t("اقرأ صفحة ", "Read "), companyOf(job), t(" وجهّز سؤالاً واحداً عن الفريق.", "'s page and prepare one question about the team.")),
        t("قل إجابة السؤال الأول بصوت مسموع مرة قبل المقابلة.", "Say your first answer out loud once before the interview."),
      ]),
    ],
    links: [app ? { label: t("افتح الطلب", "Open the application"), href: `/me/applications/${app.id}` } : { label: t("افتح الوظيفة", "Open the job"), href: `/me/jobs/${job.id}` }],
    chips: [{ label: t("تمرّن مرة أخرى", "Practise again"), payload: `iv:${job.id}` }, { label: REQUESTS.letter.label, payload: `cl:${job.id}` }],
  }
}

/* ---------- Person: advice ---------- */

const ADVICE_TOPICS: { id: string; label: Txt }[] = [
  { id: "salary", label: t("كيف أرفع راتبي خلال سنة؟", "How do I raise my salary within a year?") },
  { id: "move", label: t("هل أنتقل إلى مدينة أخرى؟", "Should I move to another city?") },
  { id: "learn", label: t("ماذا أتعلم بعد ذلك؟", "What should I learn next?") },
  { id: "replies", label: t("لماذا لا تصلني ردود؟", "Why am I not hearing back?") },
]

function adviceStart(): Reply {
  return {
    blocks: [p(t("بكل سرور. ما الذي يشغلك الآن؟", "Happy to. What's on your mind?"))],
    chips: ADVICE_TOPICS.map((a) => ({ label: a.label, payload: `adv:${a.id}` })),
  }
}

function adviceReply(c: Ctx, topic: string): Reply {
  const a = mvInput(c)
  const v = marketValue(a)
  const others = ADVICE_TOPICS.filter((x) => x.id !== topic).slice(0, 2).map((x) => ({ label: x.label, payload: `adv:${x.id}` }))
  if (topic === "salary") {
    const cert = marketValue({ ...a, certs: (a.certs ?? 0) + 1 }).mid - v.mid
    const years = marketValue({ ...a, years: (a.years ?? 0) + 2 }).mid - v.mid
    return {
      blocks: [
        p(join(t("قيمتك السوقية اليوم نحو ", "Your market value today is about "), sarT(v.mid), t(" شهرياً. أسرع ما يرفعها خلال سنة:", " a month. The quickest lifts within a year:"))),
        list([
          join(t("شهادة مهنية واحدة يطلبها السوق في مجالك: نحو +", "One professional certificate the market asks for: about +"), sarT(cert), t(" شهرياً.", " a month.")),
          t("مشروع تقيس نتيجته بالأرقام وتضعه في ملفك؛ يرفع ردود الشركات قبل الراتب.", "A project with a measured result on your profile; it lifts replies before it lifts pay."),
          join(t("للمقارنة، سنتان إضافيتان من الخبرة تضيفان نحو +", "For comparison, two more years of experience add about +"), sarT(years), t(".", ".")),
        ]),
      ],
      links: [{ label: t("افتح قيمتي السوقية", "Open my market value"), href: "/me/market-value" }],
      chips: others,
    }
  }
  if (topic === "move") {
    const here = a.city ?? "khobar"
    const hereAvg = SALARY_BY_CITY.find((x) => x.city.en === CITIES[here as keyof typeof CITIES]?.en)
    const top = [...SALARY_BY_CITY].sort((x, y) => y.salary - x.salary).slice(0, 2)
    return {
      blocks: [
        p(join(t("متوسط الرواتب في ", "Average pay in "), CITIES[here as keyof typeof CITIES] ?? CITIES.khobar, t(" ", " "), hereAvg ? join(t("نحو ", "is about "), sarT(hereAvg.salary)) : t("", ""), t(". الأعلى:", ". The highest:"))),
        list(top.map((x) => join(x.city, t(": ", ": "), sarT(x.salary)))),
        p(t("الفرق حقيقي، لكن السكن في الرياض أغلى. الوظائف الهجينة وعن بُعد في الشرقية خيار وسط يستحق البحث أولاً.", "The gap is real, but housing in Riyadh costs more. Hybrid and remote jobs in the Eastern Province are a middle path worth checking first.")),
      ],
      links: [{ label: t("وظائف هجينة وعن بُعد", "Hybrid and remote jobs"), href: "/me/jobs" }],
      chips: others,
    }
  }
  if (topic === "learn") {
    const gaps = DEMANDED_SKILLS.filter((s) => !PROFILE.skills.includes(s.skill)).slice(0, 2)
    return {
      blocks: [
        p(t("من مؤشرات السوق هذا الشهر:", "From this month's market indicators:")),
        list([
          ...gaps.map((g) => t(`${g.skill}: تطلبه ${g.share}% من الإعلانات، وليس في ملفك بعد.`, `${g.skill}: asked for in ${g.share}% of posts, and not on your profile yet.`)),
          join(t("الأسرع نمواً: ", "Fastest-growing: "), EMERGING_SKILLS[0].skill, t(` (+${EMERGING_SKILLS[0].growth}%)`, ` (+${EMERGING_SKILLS[0].growth}%)`)),
        ]),
        p(t("اختر ما يقرّبك من الوظائف التي حفظتها، لا الأكثر رواجاً فقط.", "Pick whichever brings you closer to the jobs you saved, not just the most popular.")),
      ],
      links: [{ label: t("مؤشرات السوق", "Market indicators"), href: "/market" }],
      chips: others,
    }
  }
  // replies
  const sent = c.apps.filter((x) => x.stage !== "draft").length
  const rejected = c.apps.find((x) => x.stage === "rejected")
  const reason = rejected?.history.at(-1)?.note
  return {
    blocks: [
      p(t(`أرسلت ${num("ar", sent)} طلبات، ووصل أحدها إلى المقابلة. هذا معدل جيد، والفرق في التفاصيل:`, `You've sent ${sent} applications and one reached interview. That's a good rate; the difference is in the details:`)),
      list([
        ...(reason ? [join(t("سبب الرفض الوحيد: ", "The one rejection said: "), reason)] : []),
        t("قدّم خلال أول ثلاثة أيام من النشر؛ بعدها يتضاعف عدد المتقدمين.", "Apply within three days of a post going up; after that the applicant count doubles."),
        t(`جاهزية سيرتك ${cvScore(c)}%؛ فوق 90% تمر من أنظمة الفرز بسهولة أكبر.`, `Your CV readiness is ${cvScore(c)}%; above 90% passes screening more easily.`),
      ]),
    ],
    links: [{ label: t("طلباتي", "My applications"), href: "/me/applications" }],
    chips: [reqChip("cv"), ...others.slice(0, 1)],
  }
}

/* ---------- Person: market value, jobs, applications ---------- */

function tierOf(mid: number) {
  return MARKET_TIERS.find((x) => mid <= x.max) ?? MARKET_TIERS[MARKET_TIERS.length - 1]
}

function valueReply(c: Ctx): Reply {
  const a = mvInput(c)
  const v = marketValue(a)
  const want = PROFILE.preferences.salary
  const cert = marketValue({ ...a, certs: (a.certs ?? 0) + 1 }).mid - v.mid
  const gap = want - v.mid
  return {
    blocks: [
      { kind: "figure", value: rangeT(v.min, v.max), label: t("نطاقك العادل شهرياً", "Your fair monthly range") },
      p(join(t("المنتصف ", "The midpoint is "), sarT(v.mid), t("، وشريحتك في السوق: ", ". Your market tier: "), tierOf(v.mid).label, t(".", "."))),
      p(c.mvDone
        ? t("بنيته من إجاباتك في الحاسبة، لذلك النطاق ضيق نسبياً.", "It's built from your answers in the calculator, so the range is fairly narrow.")
        : t("هذا تقدير أولي من ملفك. ستة أسئلة قصيرة في الحاسبة تضيّق النطاق.", "This is an early estimate from your profile. Six short questions in the calculator narrow it.")),
      list([
        Math.abs(gap) < 300
          ? join(t("الراتب الذي تطلبه في تفضيلاتك (", "The salary in your preferences ("), sarT(want), t(") مطابق تقريباً لقيمتك.", ") is close to your value."))
          : gap > 0
            ? join(t("تطلب ", "You ask for "), sarT(want), t(" في تفضيلاتك، أعلى من المنتصف بـ ", " in your preferences, "), sarT(gap), t(". ابدأ التفاوض من الحد الأعلى للنطاق.", " above the midpoint. Open negotiations from the top of the range."))
            : join(t("تطلب ", "You ask for "), sarT(want), t(" في تفضيلاتك، أقل من قيمتك بـ ", " in your preferences, "), sarT(-gap), t(". لا تبدأ بأقل من المنتصف.", " below your value. Don't start below the midpoint.")),
        join(t("أكبر رافع لك الآن: شهادة مهنية، نحو +", "Your biggest lift now: a professional certificate, about +"), sarT(cert), t(" شهرياً.", " a month.")),
      ]),
    ],
    links: [{ label: t("افتح قيمتي السوقية", "Open my market value"), href: "/me/market-value" }],
    chips: [reqChip("jobs"), { label: ADVICE_TOPICS[0].label, payload: "adv:salary" }],
  }
}

function jobsReply(c: Ctx): Reply {
  const jobs = matchingJobs(c)
  const mid = marketValue(mvInput(c)).mid
  return {
    blocks: [
      p(t("أقرب الوظائف لملفك ولم تتقدم لها بعد:", "The closest jobs to your profile that you haven't applied for yet:")),
      list(jobs.map((j) => join(jobLine(j), t(` · تطابق ${matchFor(j, field(c))}% · `, ` · ${matchFor(j, field(c))}% match · `), rangeT(j.salary[0], j.salary[1])))),
      p(jobs[0] && jobs[0].salary[1] >= mid
        ? join(t("الأولى تدفع حتى ", "The first pays up to "), sarT(jobs[0].salary[1]), t("، فوق منتصف قيمتك السوقية.", ", above your market value midpoint."))
        : t("قارن نطاق كل وظيفة بقيمتك السوقية قبل التقديم.", "Compare each job's range with your market value before applying.")),
    ],
    links: [
      ...jobs.slice(0, 2).map((j) => ({ label: join(t("افتح: ", "Open: "), j.title), href: `/me/jobs/${j.id}` })),
      { label: t("كل الوظائف", "All jobs"), href: "/me/jobs" },
    ],
    chips: jobs[0] ? [{ label: join(t("خطاب تقديم لـ", "Cover letter for "), jobs[0].title), payload: `cl:${jobs[0].id}` }] : [],
  }
}

function appsReply(c: Ctx): Reply {
  const shown = c.apps.filter((a) => a.stage !== "draft").slice(0, 4)
  const iv = c.apps.find((a) => a.stage === "interview")
  return {
    blocks: [
      p(t("وضع طلباتك الآن:", "Where your applications stand:")),
      list(shown.map((a) => {
        const j = jobById(a.job)
        return j ? join(j.title, t(" · ", " · "), companyOf(j), t(": ", ": "), APP_STAGES[a.stage]) : APP_STAGES[a.stage]
      })),
      ...(iv?.history.at(-1)?.note ? [p(join(t("الأقرب: ", "Next up: "), iv.history.at(-1)!.note!, t(".", ".")))] : []),
    ],
    links: [{ label: t("طلباتي", "My applications"), href: "/me/applications" }],
    chips: iv ? [{ label: REQUESTS.interview.label, payload: `iv:${iv.job}` }] : [reqChip("jobs")],
  }
}

/* ---------- Person: cover letter ---------- */

function letterStart(c: Ctx): Reply {
  const jobs = [...activeJobs(c), ...matchingJobs(c, 2)].filter((j, i, a) => a.findIndex((x) => x.id === j.id) === i).slice(0, 3)
  return {
    blocks: [p(t("لأي وظيفة أكتب الخطاب؟ أكتبه من ملفك، ثم تعدّله كما تشاء.", "Which job is the letter for? I'll write it from your profile, then you edit it as you like."))],
    chips: jobs.map((j) => ({ label: join(j.title, t(" · ", " · "), companyOf(j)), payload: `cl:${j.id}` })),
  }
}

function letterReply(c: Ctx, job: Job): Reply {
  const x = PROFILE.experience[0]
  const overlap = job.skills.filter((s) => PROFILE.skills.includes(s))
  const name = c.name
  return {
    blocks: [
      p(join(t("مسودة خطاب لوظيفة «", "A draft for the "), job.title, t("»، في أقل من 150 كلمة:", " role, under 150 words:"))),
      {
        kind: "draft",
        title: join(t("إلى فريق التوظيف في ", "Dear "), companyOf(job), t("،", " hiring team,")),
        lines: [
          join(t("أتقدم لوظيفة ", "I'm applying for the "), job.title, t(" في ", " role in "), CITIES[job.city], t(". ", ". "), job.summary),
          join(t("أعمل ", "I work as a "), x.title, t(" في ", " at "), x.org, t("، حيث ", ", where I "), x.note ?? t("", ""), t(".", ".")),
          overlap.length
            ? t(`أعمل يومياً بـ ${overlap.join(" و")}، وهي في صلب متطلبات الإعلان.`, `I use ${overlap.join(" and ")} every day, which sit at the heart of the post.`)
            : t("أتعلم بسرعة، وأقيس أثر عملي بالأرقام.", "I learn quickly and measure the impact of my work in numbers."),
          t("يسعدني أن أشرح كيف أضيف لفريقكم في مقابلة قصيرة.", "I'd be glad to explain how I'd add to your team in a short interview."),
          ...(name ? [same(name)] : []),
        ],
      },
    ],
    links: [{ label: t("افتح الوظيفة", "Open the job"), href: `/me/jobs/${job.id}` }],
    chips: [{ label: REQUESTS.interview.label, payload: `iv:${job.id}` }],
  }
}

/* ---------- Student: weekly log ---------- */

function coopNotStarted(): Reply {
  return {
    blocks: [
      p(t("لم يبدأ تدريبك التعاوني بعد، فلا سجل أسبوعي الآن.", "Your co-op hasn't started yet, so there's no weekly log for now.")),
      p(t("قدّم على فرص التدريب المفتوحة لجامعتك من صفحة التدريب التعاوني. حين تقبلك جهة التدريب، أساعدك في كتابة كل سجل أسبوعي.", "Apply to the co-op openings for your university from the co-op page. Once a provider takes you on, I'll help you write every weekly log.")),
    ],
  }
}

function logStart(): Reply {
  const sup = CONTACTS.academicSupervisor.name
  return {
    blocks: [
      p(t(`سجل الأسبوع ${num("ar", COOP.currentWeek)} مستحق الخميس 11 ديسمبر.`, `Your week ${COOP.currentWeek} log is due Thursday 11 December.`)),
      p(join(t("اكتب في سطر أو سطرين ما عملت عليه هذا الأسبوع، وأصوغه بالشكل الذي يعتمده ", "Tell me in a line or two what you worked on this week, and I'll shape it the way "), sup, t(".", " approves it."))),
    ],
    chips: [{ label: t("استخدم سجل الأسبوع الماضي مثالاً", "Use last week's log as an example"), payload: "log:example" }],
  }
}

function logDraft(text: string): Reply {
  const hasNumber = /[\d٠-٩]/.test(text)
  const provider = companyById(COOP.provider).name
  const last = COOP.logs.find((l) => l.state === "approved")
  return {
    blocks: [
      p(t("هذه مسودة سجلك، بالترتيب الذي يقرأ به المشرف:", "Here's a draft of your log, in the order your supervisor reads it:")),
      {
        kind: "draft",
        title: join(t(`الأسبوع ${num("ar", COOP.currentWeek)} · `, `Week ${COOP.currentWeek} · `), provider, t(" · 40 ساعة", " · 40 hours")),
        lines: [
          join(t("ما أنجزته: ", "What I did: "), same(text.trim())),
          hasNumber ? t("النتيجة: كما في الأرقام أعلاه.", "Result: as in the numbers above.") : t("النتيجة: (أضف رقماً: ساعات وفّرتها، سجلات نظّفتها، مستخدمون استفادوا)", "Result: (add a number: hours saved, records cleaned, people who used it)"),
          t("ما تعلمته: مهارة واحدة بجملة واحدة.", "What I learned: one skill, in one sentence."),
          t("الأسبوع القادم: مهمة واحدة واضحة.", "Next week: one clear task."),
        ],
      },
      p(hasNumber
        ? t("فيه رقم للنتيجة، وهذا ما طلبه مشرفك بعد سجل الأسبوع الخامس.", "It has a number for the result, which is what your supervisor asked for after week 5.")
        : join(t("أُعيد سجل الأسبوع الخامس لغياب الأرقام، فأضف رقماً قبل الإرسال. مثال معتمد: «", "Your week 5 log came back for missing numbers, so add one before you send. An approved example: \""), last?.summary ?? t("", ""), t("».", "\"."))),
    ],
    links: [{ label: t("افتح السجل الأسبوعي", "Open the weekly log"), href: "/me/coop?log=new" }],
    chips: [{ label: t("اكتب مسودة أخرى", "Write another draft"), payload: "req:log" }],
  }
}

/* ---------- Company ---------- */

const JD_ROLES: Record<string, { title: Txt; city: string; type: Txt; salary: [number, number]; duties: Txt[]; reqs: Txt[] }> = {
  ux: {
    title: t("مصمم تجربة مستخدم", "UX designer"), city: "riyadh", type: t("هجين", "Hybrid"), salary: [12000, 16000],
    duties: [t("إجراء مقابلات مع المستخدمين وتحويلها إلى قرارات تصميم", "Interview users and turn what you learn into design decisions"), t("تصميم رحلات الخدمات الحكومية من البداية للنهاية", "Design government service journeys end to end"), t("بناء نظام التصميم العربي مع المطورين", "Build the Arabic design system with developers")],
    reqs: [t("3 سنوات في تصميم المنتجات الرقمية", "3 years designing digital products"), t("إتقان Figma ونماذج تفاعلية", "Strong Figma and interactive prototypes"), t("ملف أعمال بواجهات عربية", "A portfolio with Arabic interfaces")],
  },
  devops: {
    title: t("مهندس DevOps", "DevOps engineer"), city: "khobar", type: t("دوام كامل", "Full-time"), salary: [15000, 20000],
    duties: [t("بناء خطوط النشر الآلي وصيانتها", "Build and run automated deployment pipelines"), t("مراقبة الأنظمة وخفض زمن التعافي", "Monitor systems and cut recovery time"), t("استضافة البيانات داخل المملكة وفق الضوابط", "Keep data hosted in the Kingdom, within the rules")],
    reqs: [t("4 سنوات في Kubernetes وCI/CD", "4 years with Kubernetes and CI/CD"), t("خبرة في سحابة محلية", "Experience with a local cloud"), t("معرفة بضوابط الهيئة الوطنية للأمن السيبراني", "Knowledge of NCA controls")],
  },
  data: {
    title: t("مهندس بيانات", "Data engineer"), city: "riyadh", type: t("دوام كامل", "Full-time"), salary: [14000, 19000],
    duties: [t("بناء خطوط البيانات من أنظمة العملاء", "Build data pipelines from client systems"), t("تجهيز البيانات للوحات المتابعة", "Prepare data for dashboards"), t("توثيق مصادر البيانات وجودتها", "Document data sources and quality")],
    reqs: [t("3 سنوات في SQL وPython", "3 years of SQL and Python"), t("خبرة في أدوات ETL", "Experience with ETL tools"), t("بكالوريوس في علوم الحاسب أو ما يعادله", "A degree in computer science or equivalent")],
  },
}

function jdStart(): Reply {
  return {
    blocks: [p(t("لأي دور؟ عندكم مسودتان مفتوحتان، أو اكتب اسم دور آخر.", "Which role? You have two open drafts, or name another role."))],
    chips: [
      { label: t("مصمم تجربة مستخدم (قيد المراجعة)", "UX designer (in review)"), payload: "jd:ux" },
      { label: t("مهندس DevOps (مسودة)", "DevOps engineer (draft)"), payload: "jd:devops" },
      { label: t("مهندس بيانات", "Data engineer"), payload: "jd:data" },
      { label: t("دور آخر", "Another role"), payload: "jd:other" },
    ],
  }
}

function jdReply(c: Ctx, key: string, custom?: string): Reply {
  const r = JD_ROLES[key]
  const title = r ? r.title : same(custom ?? "")
  const city = CITIES[(r?.city ?? "riyadh") as keyof typeof CITIES]
  const salary = r?.salary ?? [11000, 15000]
  return {
    blocks: [
      p(t("مسودة قصيرة؛ الإعلانات بثلاث مهام حقيقية وراتب معلن تجذب نحو ضعف المتقدمين.", "A short draft; posts with three real duties and a published salary draw about twice the applicants.")),
      {
        kind: "draft",
        title: join(title, t(" · ", " · "), city, t(" · ", " · "), r?.type ?? t("دوام كامل", "Full-time")),
        lines: [
          join(t("عن الدور: تنضم إلى فريق ", "About the role: join "), c.org, t(" لبناء منصات رقمية للجهات الحكومية والقطاع المالي.", " building digital platforms for government and finance.")),
          join(t("المهام: ", "What you'll do: "), ...(r?.duties ?? [t("قيادة مهام الدور اليومية", "Own the role's day-to-day work"), t("العمل مع فريق المنتج", "Work with the product team"), t("قياس أثر عملك", "Measure the impact of your work")]).flatMap((d, i) => (i ? [t("؛ ", "; "), d] : [d]))),
          join(t("المتطلبات: ", "What you bring: "), ...(r?.reqs ?? [t("3 سنوات خبرة في المجال", "3 years in the field"), t("مثال عمل منشور", "Published work to show")]).flatMap((d, i) => (i ? [t("؛ ", "; "), d] : [d]))),
          join(t("الراتب: ", "Salary: "), rangeT(salary[0], salary[1]), t(" شهرياً.", " a month.")),
        ],
      },
    ],
    links: [{ label: t("انشر وظيفة", "Post a job"), href: "/company/jobs/new" }],
    chips: [reqChip("salary"), reqChip("questions")],
  }
}

const SCREEN_JOBS = ["j101", "j111", "j113"]

function pickCompanyJob(intro: Txt, prefix: string): Reply {
  return {
    blocks: [p(intro)],
    chips: SCREEN_JOBS.map((id) => {
      const j = COMPANY_JOBS.find((x) => x.id === id)!
      const count = CANDIDATES.filter((x) => x.job === id).length
      return { label: join(j.title, t(` · ${num("ar", count)} مرشحين`, ` · ${count} candidates`)), payload: `${prefix}:${id}` }
    }),
  }
}

function screenReply(jobId: string): Reply {
  const job = jobById(jobId)!
  const pool = CANDIDATES.filter((x) => x.job === jobId && x.stage !== "rejected" && x.stage !== "hired").sort((a, b) => b.match - a.match)
  const top = pool.filter((x) => x.match >= 80 && (x.stage === "new" || x.stage === "review"))
  return {
    blocks: [
      p(join(t("المرشحون على «", "Candidates for "), job.title, t("» مرتبين بالتطابق:", ", by match:"))),
      list(pool.map((x) => {
        const person = personById(x.person)
        const shared = job.skills.filter((s) => person.skills.includes(s))
        return join(person.name, t(` · ${x.match}% · `, ` · ${x.match}% · `), BOARD_LABEL[x.stage], shared.length ? t(` · ${shared.join("، ")}`, ` · ${shared.join(", ")}`) : t("", ""))
      }), true),
      p(top.length
        ? join(t("أقترح نقل ", "I'd move "), ...top.flatMap((x, i) => (i ? [t(" و", " and "), personById(x.person).name] : [personById(x.person).name])), t(" إلى القائمة المختصرة؛ التطابق فوق 80% ولم يُراجعوا بعد.", " to the shortlist; they match above 80% and haven't been reviewed yet."))
        : t("أعلى المرشحين في مراحل متقدمة بالفعل. ركّز على جدولة المقابلات.", "Your top candidates are already moving. Focus on scheduling interviews.")),
    ],
    links: [{ label: t("افتح المتقدمين", "Open applicants"), href: "/company/applicants" }],
    chips: [{ label: join(t("أسئلة مقابلة لـ", "Interview questions for "), job.title), payload: `q:${jobId}` }],
  }
}

const BOARD_LABEL: Record<string, Txt> = {
  new: t("جديد", "New"), review: t("قيد المراجعة", "Under review"), shortlisted: t("القائمة المختصرة", "Shortlisted"),
  interview: t("مقابلة", "Interview"), hired: t("تم التوظيف", "Hired"), rejected: t("مستبعد", "Rejected"),
}

function questionsReply(jobId: string): Reply {
  const job = jobById(jobId)!
  return {
    blocks: [
      p(join(t("خمسة أسئلة لوظيفة «", "Five questions for "), job.title, t("»، مع ما تبحث عنه في الإجابة:", ", with what to listen for:"))),
      list([
        join(t(`صف مشروعاً استخدمت فيه ${job.skills[0]}. ما الذي قررته أنت؟`, `Describe a project where you used ${job.skills[0]}. What did you decide yourself?`), t(" (دور واضح لا «نحن»)", " (a clear role, not \"we\")")),
        t(`كيف تتعامل مع ${job.skills[1] ?? job.skills[0]} حين يتغير المطلوب في منتصف العمل؟`, `How do you handle ${job.skills[1] ?? job.skills[0]} work when requirements change mid-way?`),
        join(t("المهمة الأولى في الدور: «", "The first duty is \""), job.duties[0], t("». كيف تبدأ أسبوعك الأول فيها؟", "\". How would you start your first week on it?")),
        t("حدّثنا عن خلاف مع زميل، وكيف انتهى.", "Tell us about a disagreement with a colleague, and how it ended."),
        t("ما النتيجة التي تفخر بها وتستطيع قياسها برقم؟", "Which result are you proud of that you can put a number on?"),
      ], true),
      p(t("قيّم كل المرشحين بالأسئلة نفسها ومن 1 إلى 5، لتكون المقارنة عادلة.", "Score every candidate on the same questions from 1 to 5, so the comparison is fair.")),
    ],
    links: [{ label: t("افتح المتقدمين", "Open applicants"), href: "/company/applicants" }],
    chips: [{ label: REQUESTS.screen.label, payload: `scr:${jobId}` }],
  }
}

function salaryStart(): Reply {
  return {
    blocks: [p(t("لأي دور تريد المقارنة؟", "Which role should I benchmark?"))],
    chips: ROLE_SALARIES.map((r, i) => ({ label: r.role, payload: `sal:${i}` })),
  }
}

function salaryReply(i: number): Reply {
  const r = ROLE_SALARIES[i] ?? ROLE_SALARIES[0]
  const growth = Math.round(((r.y2026 - r.y2024) / r.y2024) * 100)
  const riyadh = SALARY_BY_CITY.find((x) => x.city.en === "Riyadh")!.salary
  const cities = SALARY_BY_CITY.slice(0, 4).map((x) => join(x.city, t(": ", ": "), sarT(Math.round((r.y2026 * x.salary) / riyadh / 100) * 100)))
  const ours = i === 0 ? JOBS.find((j) => j.id === "j101") : undefined
  return {
    blocks: [
      { kind: "figure", value: sarT(r.y2026), label: join(t("متوسط راتب ", "Median monthly pay, "), r.role, t(" في 2026", ", 2026")) },
      p(t(`ارتفع ${growth}% منذ 2024. حسب المدينة:`, `Up ${growth}% since 2024. By city:`)),
      list(cities),
      ...(ours ? [p(join(t("إعلانكم «", "Your "), ours.title, t("» يدفع ", " post pays "), rangeT(ours.salary[0], ours.salary[1]), t("؛ الحد الأعلى دون المتوسط، فتوقّع انسحاباً أكثر في مرحلة العرض.", "; the top is below the median, so expect more drop-outs at offer stage.")))] : []),
      p(join(t("المصدر: الهيئة العامة للإحصاء وبيانات المنصة. ", "Source: GASTAT and platform data. "), t("للمقارنة الدقيقة حدّد المستوى والمدينة في الإعلان.", "For a closer match, set the level and city in the post."))),
    ],
    links: [{ label: t("مؤشرات السوق", "Market indicators"), href: "/market" }, { label: t("وظائفنا", "Our jobs"), href: "/company/jobs" }],
    chips: [reqChip("jd")],
  }
}

/* ---------- University ---------- */

function weakest(count = 2) {
  return DEPARTMENTS.filter((d) => !d.archived).sort((a, b) => a.employed - b.employed).slice(0, count)
}

function outcomesReply(c: Ctx): Reply {
  const k = UNIVERSITY_KPIS
  return {
    blocks: [
      { kind: "figure", value: same(`${k.employmentRate}%`), label: join(t("نسبة توظيف خريجي ", "Graduate employment, "), c.org) },
      p(t(`ارتفعت من ${k.employmentRatePrev}% العام الماضي، والمستهدف في رؤية 2030 هو ${k.vision2030Target}%.`, `Up from ${k.employmentRatePrev}% last year; the Vision 2030 target is ${k.vision2030Target}%.`)),
      list([
        t(`${k.inField}% يعملون في مجال تخصصهم.`, `${k.inField}% work in their field.`),
        join(t("متوسط راتب البداية ", "Average starting salary "), sarT(k.startingSalary), t(`، وأول وظيفة بعد ${k.monthsToJob} أشهر.`, `; first job after ${k.monthsToJob} months.`)),
        join(t("الأقل توظيفاً: ", "Lowest: "), ...weakest().flatMap((d, i) => [...(i ? [t("، ", ", ")] : []), d.name, t(` (${d.employed}%)`, ` (${d.employed}%)`)])),
        join(t("أكبر الجهات توظيفاً: ", "Top employers: "), ...k.topEmployers.slice(0, 3).flatMap((e, i) => [...(i ? [t("، ", ", ")] : []), companyById(e.id).name, t(` (${e.hires})`, ` (${e.hires})`)])),
      ]),
      p(t("أسرع طريق إلى المستهدف: شراكة تدريب تعاوني لكل قسم من القسمين الأضعف.", "The quickest way to the target: one co-op partnership for each of the two weakest departments.")),
    ],
    links: [{ label: t("لوحة الأداء", "Performance dashboard"), href: "/university" }, { label: t("الأقسام", "Departments"), href: "/university/departments" }],
    chips: [reqChip("partners"), reqChip("update")],
  }
}

const UPDATE_TOPICS: { id: string; label: Txt }[] = [
  { id: "coop", label: t("فرص تدريب تعاوني الفصل القادم", "Co-op places next term") },
  { id: "outcomes", label: t("نتائج التوظيف هذا العام", "This year's employment results") },
  { id: "verify", label: t("توثيق الشهادات عبر موك هب", "Verifying degrees on MockHub") },
]

function updateStart(): Reply {
  return {
    blocks: [p(t("عن ماذا التحديث؟", "What's the update about?"))],
    chips: UPDATE_TOPICS.map((u) => ({ label: u.label, payload: `upd:${u.id}` })),
  }
}

function updateReply(c: Ctx, id: string): Reply {
  const k = UNIVERSITY_KPIS
  const drafts: Record<string, { title: Txt; lines: Txt[] }> = {
    coop: {
      title: t("فرص تدريب تعاوني في الخبر للفصل القادم", "Co-op places in Khobar next term"),
      lines: [
        join(t("أكّدت ", ""), companyById("namaa").name, t(" استقبال 6 متدربين من طلابنا الفصل القادم في الخبر.", " has confirmed 6 co-op places for our students next term in Khobar.")),
        t("الأولوية لطلاب علوم الحاسب ونظم المعلومات في السنة الأخيرة.", "Priority goes to final-year Computer Science and Information Systems students."),
        t("قدّم من صفحة الفرص في وظائف موك هب قبل نهاية ديسمبر، وأرفق خطاب الجامعة.", "Apply from the opportunities page on MockHub Jobs before the end of December, with your university letter."),
      ],
    },
    outcomes: {
      title: t(`${k.employmentRate}% من خريجينا يعملون`, `${k.employmentRate}% of our graduates are in work`),
      lines: [
        t(`ارتفعت نسبة توظيف الخريجين من ${k.employmentRatePrev}% إلى ${k.employmentRate}% هذا العام.`, `Graduate employment rose from ${k.employmentRatePrev}% to ${k.employmentRate}% this year.`),
        join(t("أكثر الجهات توظيفاً لخريجينا: ", "Our graduates' top employers: "), companyById("ofoq").name, t(" و", " and "), companyById("namaa").name, t(".", ".")),
        t("أكمل ملفك في وظائف موك هب ليصلك ما يناسب تخصصك أولاً.", "Complete your MockHub Jobs profile so openings in your field reach you first."),
      ],
    },
    verify: {
      title: t("وثّق شهادتك إلكترونياً", "Verify your degree online"),
      lines: [
        join(t("يمكنك الآن طلب توثيق شهادتك أو إفادة قيدك من ", "You can now ask "), c.org, t(" عبر وظائف موك هب.", " to verify your degree or enrolment through MockHub Jobs.")),
        t("تظهر علامة التوثيق في ملفك، وتراها الشركات عند التقديم.", "The verified mark shows on your profile, and employers see it when you apply."),
        t("قدّم الطلب من الملف المهني › توثيق الشهادة.", "Request it from Profile › Credential verification."),
      ],
    },
  }
  const d = drafts[id] ?? drafts.coop
  return {
    blocks: [p(t("مسودة قصيرة تُقرأ على الجوال في أقل من دقيقة:", "A short draft that reads on a phone in under a minute:")), { kind: "draft", title: d.title, lines: d.lines }],
    links: [{ label: t("التحديثات والمناهج", "Updates and curricula"), href: "/university/updates" }],
    chips: UPDATE_TOPICS.filter((u) => u.id !== id).slice(0, 1).map((u) => ({ label: u.label, payload: `upd:${u.id}` })),
  }
}

function partnersReply(): Reply {
  const pairs: { dept: string; company: string; why: Txt }[] = [
    { dept: "d6", company: "tamkeen", why: t("توظّف أخصائيي موارد بشرية الآن في الرياض", "hiring HR specialists now in Riyadh") },
    { dept: "d4", company: "rawasi", why: t("تبحث عن مهندس مدني موقع في الدمام", "looking for a site civil engineer in Dammam") },
    { dept: "d5", company: "masar", why: t("تبحث عن محاسب أول، ولديها أكثر من 1000 موظف", "hiring a senior accountant, with 1,000+ staff") },
  ]
  return {
    blocks: [
      p(t("شركات تناسب أقسامكم الأضعف توظيفاً، ولها وظائف مفتوحة على موك هب الآن:", "Companies that fit your lowest-employment departments, with jobs open on MockHub now:")),
      list(pairs.map((x) => {
        const d = DEPARTMENTS.find((y) => y.id === x.dept)!
        return join(d.name, t(` (${d.employed}%) ← `, ` (${d.employed}%) → `), companyById(x.company).name, t(": ", ": "), x.why)
      })),
      p(join(t("وشراكة قائمة تستحق التوسعة: ", "And one to grow: "), companyById("ofoq").name, t(" طلبت ترخيص براءة الطلاء النانوي، وهي أكبر جهة توظيفاً لخريجيكم.", " asked to license the nano-coating patent, and is your graduates' top employer."))),
    ],
    links: [{ label: t("الفرص والشراكات", "Opportunities"), href: "/university/opportunities" }],
    chips: [{ label: UPDATE_TOPICS[0].label, payload: "upd:coop" }],
  }
}

/* ---------- Faculty ---------- */

function reviewStart(): Reply {
  return {
    blocks: [p(t(`لديك ${num("ar", PENDING_LOGS.length)} سجلات بانتظار المراجعة. أيها نبدأ به؟`, `You have ${PENDING_LOGS.length} logs waiting. Which one first?`))],
    chips: PENDING_LOGS.map((l) => {
      const tr = TRAINEES.find((x) => x.id === l.trainee)!
      return { label: join(personById(tr.person).name, t(` · الأسبوع ${num("ar", l.week)}`, ` · week ${l.week}`)), payload: `rev:${l.id}` }
    }),
  }
}

function reviewReply(id: string): Reply {
  const l = PENDING_LOGS.find((x) => x.id === id) ?? PENDING_LOGS[0]
  const tr = TRAINEES.find((x) => x.id === l.trainee)!
  const person = personById(tr.person)
  const hasNumber = /\d/.test(l.summary.en.replace(/week \d+/i, ""))
  const late = l.days > 7
  return {
    blocks: [
      p(join(person.name, t(" · ", " · "), companyById(tr.provider).name, t(` · الأسبوع ${num("ar", l.week)} · ${num("ar", l.hours)} ساعة`, ` · week ${l.week} · ${l.hours} hours`))),
      { kind: "draft", lines: [l.summary] },
      list([
        hasNumber ? t("فيه نتيجة قابلة للقياس.", "It has a measurable result.") : t("لا توجد نتيجة بالأرقام.", "There's no result in numbers."),
        l.hours >= 38 ? t("الساعات مكتملة تقريباً.", "The hours are close to full.") : t("الساعات أقل من المعتاد؛ اسأل عن السبب.", "Hours are lower than usual; ask why."),
        ...(late ? [t(`أُرسل قبل ${l.days} أيام؛ المراجعة متأخرة.`, `Sent ${l.days} days ago; the review is overdue.`)] : []),
      ]),
      p(hasNumber ? t("أقترح الاعتماد، مع ملاحظة:", "I'd approve it, with a note:") : t("أقترح إعادته بملاحظة:", "I'd return it with a note:")),
      { kind: "draft", lines: [hasNumber
        ? t("عمل واضح ونتيجة مقاسة. في السجل القادم اذكر ما تعلمته في جملة واحدة.", "Clear work and a measured result. In your next log, add what you learned in one sentence.")
        : t("أضف نتيجة عملك برقم (وقت، نسبة، عدد) ثم أعد الإرسال.", "Add the result of your work as a number (time, percentage, count) and send it again.")] },
    ],
    links: [{ label: t("افتح السجلات", "Open logs"), href: "/supervisor/logs" }],
    chips: PENDING_LOGS.filter((x) => x.id !== l.id).slice(0, 1).map((x) => ({ label: t("السجل التالي", "Next log"), payload: `rev:${x.id}` })),
  }
}

function evaluationStart(): Reply {
  return {
    blocks: [p(t("لأي متدرب؟", "For which trainee?"))],
    chips: TRAINEES.map((x) => ({ label: join(personById(x.person).name, t(" · ", " · "), companyById(x.provider).name), payload: `ev:${x.id}` })),
  }
}

function evaluationReply(id: string): Reply {
  const x = TRAINEES.find((y) => y.id === id) ?? TRAINEES[0]
  const person = personById(x.person)
  const share = Math.round((x.hours / x.required) * 100)
  const ok = x.status === "on-track"
  return {
    blocks: [
      p(join(person.name, t(` · الأسبوع ${num("ar", x.week)} · ${num("ar", x.hours)} من ${num("ar", x.required)} ساعة (${share}%)`, ` · week ${x.week} · ${x.hours} of ${x.required} hours (${share}%)`))),
      {
        kind: "draft",
        title: t("ملاحظة تقييم منتصف التدريب", "Mid-term evaluation note"),
        lines: [
          join(t("يتدرب ", ""), person.name, t(" لدى ", " is training at "), companyById(x.provider).name, t(` وأتمّ ${share}% من الساعات المطلوبة.`, ` and has completed ${share}% of the required hours.`)),
          ok
            ? t("يسلّم سجلاته في وقتها، ويظهر تقدماً واضحاً في المهام الموكلة.", "Logs arrive on time, with clear progress on assigned tasks.")
            : t(`عليه ${num("ar", x.pending)} سجلات متأخرة؛ نتفق على موعد لاستكمالها قبل التقييم النهائي.`, `${x.pending} logs are overdue; we'll agree a date to complete them before the final evaluation.`),
          t("نقطة للتطوير: ذكر أثر العمل بالأرقام في كل سجل.", "One thing to develop: state the impact of the work in numbers in every log."),
          join(t("الخطوة التالية: ", "Next step: "), x.next, t(".", ".")),
        ],
      },
    ],
    links: [{ label: t("تقييمات التدريب", "Co-op evaluations"), href: "/supervisor/evaluations" }],
    chips: [reqChip("review")],
  }
}

/* ---------- Routing ---------- */

function start(c: Ctx, id: RequestId): { reply: Reply; flow: Flow } {
  switch (id) {
    case "cv": return { reply: cvReply(c), flow: null }
    case "interview": return { reply: interviewStart(c), flow: null }
    case "advice": return { reply: adviceStart(), flow: null }
    case "value": return { reply: valueReply(c), flow: null }
    case "jobs": return { reply: jobsReply(c), flow: null }
    case "letter": return { reply: letterStart(c), flow: null }
    case "log": return c.coop ? { reply: logStart(), flow: { kind: "log" } } : { reply: coopNotStarted(), flow: null }
    case "jd": return { reply: jdStart(), flow: null }
    case "screen": return { reply: pickCompanyJob(t("أي وظيفة نفرز متقدميها؟", "Which job's applicants shall we screen?"), "scr"), flow: null }
    case "questions": return { reply: pickCompanyJob(t("لأي وظيفة؟", "For which job?"), "q"), flow: null }
    case "salary": return { reply: salaryStart(), flow: null }
    case "outcomes": return { reply: outcomesReply(c), flow: null }
    case "update": return { reply: updateStart(), flow: null }
    case "partners": return { reply: partnersReply(), flow: null }
    case "review": return { reply: reviewStart(), flow: null }
    case "evaluation": return { reply: evaluationStart(), flow: null }
  }
}

/** Keyword routes for typed questions, checked in order. */
const ROUTES: [RequestId | "apps", RegExp][] = [
  ["letter", /خطاب|رسالة تغطية|cover/i],
  ["questions", /أسئلة|اسئلة|questions/i],
  ["interview", /مقابل|interview/i],
  ["screen", /فرز|متقدم|مرشح|screen|applicant|candidate|shortlist/i],
  ["jd", /وصف|إعلان|اعلان|description|\bjd\b|job post/i],
  ["cv", /سير[ةت]|السيرة|\bcv\b|resume|ats/i],
  ["log", /سجل|أسبوع|اسبوع|\blog\b|weekly|co-?op|تعاوني/i],
  ["review", /سجل|\blogs?\b|review|راجع/i],
  ["evaluation", /تقييم|evaluat/i],
  ["value", /قيمت|راتب|رواتب|salary|worth|market value|\bpay\b/i],
  ["salary", /راتب|رواتب|salary|benchmark|\bpay\b|أجر/i],
  ["outcomes", /توظيف|نسبة|مؤشر|outcome|employment|rate|kpi/i],
  ["update", /تحديث|اعلان|إعلان|update|announce/i],
  ["partners", /شراك|شركاء|شركات|partner/i],
  ["apps", /طلبات|طلبي|application/i],
  ["jobs", /وظائف|وظيفة|فرص|\bjobs?\b|opening|match/i],
  ["advice", /نصيح|انتقل|أتعلم|اتعلم|مهار|advice|learn|move|career|skill|مدينة|city/i],
]

function fallback(c: Ctx): Reply {
  return {
    blocks: [p(t("لم أفهم طلبك تماماً. هذه أمور أستطيع مساعدتك فيها الآن:", "I didn't quite catch that. Here's what I can help with right now:"))],
    chips: menuFor(c.role).map(reqChip),
  }
}

function routeText(c: Ctx, text: string): { reply: Reply; flow: Flow } {
  const s = text.trim()
  if (/^(شكرا|شكراً|مشكور|يعطيك العافية|thanks|thank you|thx)/i.test(s))
    return { reply: { blocks: [p(t("العفو. أنا هنا متى احتجت.", "You're welcome. I'm here whenever you need me."))], chips: startersFor(c.role).slice(0, 2).map(reqChip) }, flow: null }
  if (/^(مرحبا|مرحباً|السلام|أهلا|اهلا|hi|hello|hey)(?=\s|$|[،,.!؟?])/i.test(s) && s.length < 24) return { reply: greeting(c), flow: null }
  const menu = menuFor(c.role)
  const person = c.role === "individual" || c.role === "student"
  for (const [id, re] of ROUTES) {
    if (!re.test(s)) continue
    if (id === "apps") {
      if (person) return { reply: appsReply(c), flow: null }
      continue
    }
    if (menu.includes(id)) return start(c, id)
  }
  return { reply: fallback(c), flow: null }
}

/**
 * The next reply. `payload` comes from a chip or the "+" menu; `text` is what
 * the person typed. Returns the reply and the exchange that is now open.
 */
export function respond(c: Ctx, flow: Flow, input: { payload?: string; text?: string }): { reply: Reply; flow: Flow } {
  const { payload, text } = input

  if (payload) {
    const [kind, arg = ""] = payload.split(":")
    switch (kind) {
      case "req": return start(c, arg as RequestId)
      case "x": return { reply: summaryReply(c), flow: null }
      case "adv": return { reply: adviceReply(c, arg), flow: null }
      case "cl": {
        const job = jobById(arg)
        return { reply: job ? letterReply(c, job) : letterStart(c), flow: null }
      }
      case "iv": {
        if (arg === "stop" || arg === "skip") {
          if (flow?.kind !== "interview") return { reply: interviewStart(c), flow: null }
          const job = jobById(flow.job)!
          if (arg === "stop" || flow.q >= 2) return { reply: interviewEnd(c, job, flow.strong), flow: null }
          return { reply: interviewAsk(job, flow.q + 1, [p(t("لا بأس، ننتقل.", "No problem, moving on."))]), flow: { ...flow, q: flow.q + 1 } }
        }
        const job = jobById(arg)
        if (!job) return { reply: interviewStart(c), flow: null }
        return {
          reply: interviewAsk(job, 0, [p(join(t("لنبدأ. تخيّل أنك أمام لجنة ", "Let's begin. Picture yourself in front of the "), companyOf(job), t("، وأجب كما ستتكلم.", " panel, and answer as you'd speak.")))]),
          flow: { kind: "interview", job: job.id, q: 0, strong: 0 },
        }
      }
      case "log": {
        const last = COOP.logs.find((l) => l.state === "approved")!
        return { reply: logDraft(last.summary.ar), flow: null }
      }
      case "jd":
        if (arg === "other") return { reply: { blocks: [p(t("اكتب اسم الدور، مثل: محلل أعمال أو مهندس شبكات.", "Write the role's name, for example: business analyst or network engineer."))] }, flow: { kind: "jd" } }
        return { reply: jdReply(c, arg), flow: null }
      case "scr": return { reply: screenReply(arg), flow: null }
      case "q": return { reply: questionsReply(arg), flow: null }
      case "sal": return { reply: salaryReply(Number(arg)), flow: null }
      case "upd": return { reply: updateReply(c, arg), flow: null }
      case "rev": return { reply: reviewReply(arg), flow: null }
      case "ev": return { reply: evaluationReply(arg), flow: null }
    }
    return { reply: fallback(c), flow: null }
  }

  const s = (text ?? "").trim()
  if (!s) return { reply: fallback(c), flow }

  // An open exchange takes what the person types first.
  if (flow?.kind === "interview") {
    if (/^(توقف|أنهِ|انه|إنهاء|stop|quit|end)(?=\s|$|[،,.!؟?])/i.test(s)) return respond(c, flow, { payload: "iv:stop" })
    const job = jobById(flow.job)!
    const fb = interviewFeedback(s)
    const strong = flow.strong + (fb.strong ? 1 : 0)
    if (flow.q >= 2) {
      const end = interviewEnd(c, job, strong)
      return { reply: { ...end, blocks: [p(fb.text), ...end.blocks] }, flow: null }
    }
    return { reply: interviewAsk(job, flow.q + 1, [p(fb.text)]), flow: { ...flow, q: flow.q + 1, strong } }
  }
  if (flow?.kind === "log") return { reply: logDraft(s), flow: null }
  if (flow?.kind === "jd") return { reply: jdReply(c, "", s), flow: null }

  return routeText(c, s)
}

/** Every piece of text in a reply, for working out a natural typing pause. */
export function replyLength(r: Reply) {
  let len = 0
  for (const b of r.blocks) {
    if (b.kind === "p") len += b.text.en.length
    else if (b.kind === "list") len += b.items.reduce((s, x) => s + x.en.length, 0)
    else if (b.kind === "figure") len += 20
    else len += b.lines.reduce((s, x) => s + x.en.length, 0)
  }
  return len
}

