// Requests every page of a running build on every product, both languages and every role, and reports failures.
// Usage: npm run build:local && npx next start -p 3100   then   node scripts/crawl-pages.mjs 3100
// For the admin in open preview, start with ADMIN_EMAIL= ADMIN_PASSWORD_HASH= so staff sign-in is off.
import http from "node:http"
const PORT = +process.argv[2] || 3100
const STUDENT = process.argv[3] || "s1"
const sess = (o) => "mockhub_session=" + encodeURIComponent(JSON.stringify(o))
const roles = {
  me: sess({ e: "noura@example.com", n: "نورة السالم", r: "individual", o: 1 }),
  company: sess({ e: "hind@namaa.example.com", n: "هند السالم", r: "company", o: 1, w: { i: "namaa", n: "نماء", k: "c", r: "owner", s: "approved" } }),
  university: sess({ e: "office@iau.example.com", n: "مكتب التوظيف", r: "university", u: "iau", o: 1, w: { i: "iau", n: "IAU", k: "u", r: "admin", s: "approved" } }),
  supervisor: sess({ e: "dr.khalid@iau.example.com", n: "د. خالد", r: "faculty", u: "iau", o: 1 }),
  investor: sess({ e: "investor@alsharq.example.com", n: "مستثمر", r: "investor", o: 1 }),
}
const pages = {
  // The hub: its pages, plus the investor space (moved from Jobs) and the onboarding for it.
  "localhost": ["/", "/about", "/contact", "/investors", "/signin", "/welcome", "/rihlati", "/no-such-page",
    "/investor", "/investor/documents", "/investor/meetings", "/investor/messages", "/investor/settings", "/investor/updates"],
  "jobs.localhost": ["/", "/jobs", "/jobs/j101", "/companies", "/companies/ahsafood", "/feed", "/posts", "/posts/p-coop-guide", "/market", "/market-value", "/teams", "/teams/t1", "/universities/iau", "/portfolio/sara.alghamdi", "/signin", "/welcome", "/no-such-page",
    "/me", "/me/feed", "/me/applications", "/me/applications/a1", "/me/campaigns", "/me/coop", "/me/cv", "/me/jobs", "/me/jobs/j101", "/me/market-value", "/me/messages", "/me/profile", "/me/saved", "/me/settings", "/me/teams", "/me/teams/t1", "/me/verification", "/me/viewers",
    "/company", "/company/feed", "/company/applicants", "/company/billing", "/company/campaigns", "/company/campaigns/cp5", "/company/jobs", "/company/jobs/new", "/company/members", "/company/messages", "/company/profile", "/company/settings", "/company/talent", "/company/teams",
    "/university", "/university/feed", "/university/campaigns", "/university/campaigns/cp13", "/university/campaigns/cp9", "/university/coop", "/university/departments", "/university/departments/d2", "/university/departments/d1", "/university/incubator", "/university/messages", "/university/opportunities", "/university/profile", "/university/settings", "/university/students", `/university/students/${STUDENT}`, "/university/team", "/university/updates", "/university/verifications",
    "/supervisor", "/supervisor/evaluations", "/supervisor/logs", "/supervisor/messages", "/supervisor/research", "/supervisor/settings", "/supervisor/visits"],
  "seerah.localhost": ["/", "/stand", "/order", "/my-card", "/my-card/collected", "/signin", "/no-such-page"],
  "incubator.localhost": ["/", "/apply", "/my", "/partners", "/portfolio", "/portfolio/daleel", "/research", "/research/cp13", "/research/cp9", "/research/submit", "/signin", "/no-such-page"],
}
function get(host, path, cookie) {
  return new Promise((res) => {
    const req = http.request({ host: "127.0.0.1", port: PORT, path, headers: { host: `${host}:${PORT}`, cookie: cookie ?? "" } }, (r) => {
      let b = ""; r.on("data", (d) => (b += d)); r.on("end", () => res({ status: r.statusCode, loc: r.headers.location, body: b }))
    })
    req.on("error", (e) => res({ status: 0, body: String(e) }))
    req.end()
  })
}
let fails = 0, n = 0
for (const lang of ["ar", "en"]) {
  for (const [host, list] of Object.entries(pages)) {
    for (const p of list) {
      const portal = p.split("/")[1]
      const cookie = [roles[portal], `mockhub_lang=${lang}`].filter(Boolean).join("; ")
      const r = await get(host, p, cookie)
      n++
      const expect404 = p === "/no-such-page"
      const bad = expect404 ? r.status !== 404 : (r.status !== 200 || /Application error|__next_error__|Internal Server Error/.test(r.body))
      if (bad) { fails++; console.log(`FAIL ${lang} ${host}${p} -> ${r.status} ${r.loc ?? ""} ${r.body.slice(0, 120).replace(/\s+/g, " ")}`) }
    }
  }
}
// signed-out portal pages must send people to sign-in (Jobs portals, and the hub's investor space)
for (const [host, p] of [["jobs.localhost", "/me"], ["jobs.localhost", "/company"], ["jobs.localhost", "/university"], ["jobs.localhost", "/supervisor"], ["localhost", "/investor"]]) {
  const r = await get(host, p, "")
  n++
  if (r.status !== 307 || !String(r.loc).includes("/signin")) { fails++; console.log(`FAIL signed-out ${host}${p} -> ${r.status} ${r.loc}`) }
}
// moved pages forward to their new home (locally a tiny forwarding page; a 308 on the real domain)
for (const [host, p, to] of [["localhost", "/universities", `jobs.localhost:${PORT}/#universities`], ["jobs.localhost", "/investor", `localhost:${PORT}/investor`], ["jobs.localhost", "/investor/documents", `localhost:${PORT}/investor/documents`]]) {
  const r = await get(host, p, roles.investor)
  n++
  const ok = (r.status === 308 && String(r.loc).includes(to)) || (r.status === 200 && r.body.includes(`location.replace("http://${to}")`))
  if (!ok) { fails++; console.log(`FAIL moved ${host}${p} -> ${r.status} ${r.loc ?? ""} ${r.body.slice(0, 120)}`) }
}
console.log(`checked ${n} requests, ${fails} failures`)
