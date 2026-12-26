# MockHub

MockHub is a website mockup I made as a personal project. It shows a made-up Saudi group that works on jobs, careers and startups.

**It is not client work, and MockHub is only a placeholder name.** The company, its people, jobs, figures and partnerships are all made up.

Live: https://mockhub.space

| Hub (English) | Hub (Arabic) |
| --- | --- |
| ![The hub home page in English](docs/screenshots/hub-en.png) | ![The hub home page in Arabic](docs/screenshots/hub-ar.png) |
| **Jobs (Arabic)** | **Seerah card** |
| ![The Jobs home page in Arabic](docs/screenshots/jobs-ar.png) | ![The Seerah career card page](docs/screenshots/seerah-en.png) |

## The five sites

One Next.js app serves five sites, each on its own address.

| Site | Address | What it shows |
| --- | --- | --- |
| Hub | https://mockhub.space | The group, its products, consulting and an investor area |
| Jobs | https://jobs.mockhub.space | Job search and workspaces for people, companies and universities |
| Seerah | https://seerah.mockhub.space | A career card you tap, and a stand that reads it |
| Incubator | https://incubator.mockhub.space | Programmes, startups, research and applications |
| Admin | `admin.` subdomain | Staff screens for reviews, support and data |

## What you can do in it

- Use it in Arabic (right to left) or English, in light or dark mode, on a phone or a computer.
- Sign in as a job seeker, student, company, university, supervisor or investor. Each one has its own workspace.
- Search jobs, apply and follow each application. Companies move applicants along a board.
- Estimate a salary with the market value calculator.
- Keep co-op training logs, which supervisors review.
- Read a feed, and search from one box in the workspaces.
- Order a Seerah card, or apply to the incubator.
- Explore drawn scenes, such as the Jobs city. Press a cloud and it rains.

## What is simulated

- Accounts are saved in your browser. There is no user database, and there are no passwords.
- The student sign-in code accepts any 6 digits.
- The data is written by hand in `lib/data/`. It is not real market data.
- The career assistant gives prepared answers. It does not call an AI model.
- Calls are a screen design only. Messages, orders and payments do not reach anyone.
- Notes in the interface about where data is kept describe the idea, not how this demo works.

A small server part does exist. It handles staff sign-in (hashed password and authenticator code), staff roles, and a store for events and shared records. The store uses Upstash Redis if you connect it, and the server's memory if you do not.

## Built with

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, shadcn with Base UI, Motion and Recharts.

## Run it on your computer

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev:local
```

Then open:

- http://localhost:3000 (hub)
- http://jobs.localhost:3000
- http://seerah.localhost:3000
- http://incubator.localhost:3000
- http://admin.localhost:3000

You do not need any settings to start. Any email works for a job seeker. These example emails open other views:

| Email | View |
| --- | --- |
| `abdullah.alharbi@iau.example.com` | Student |
| `hind@namaa.example.com` | Company |
| `career@iau.example.com` | University office |
| `invest@sharqiyah.example.com` | Investor |

To check a production build, start it and request every page:

```bash
npm run build:local
npx next start -p 3100
node scripts/crawl-pages.mjs 3100
```

### Optional settings

Put these in `.env.local`, which git ignores.

| Variable | Use |
| --- | --- |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH` | The staff email and password hash. Make the hash with `node scripts/admin-hash.mjs "your password"` |
| `ADMIN_TOTP_SECRET` | The authenticator key, shown once on the setup page |
| `ADMIN_SESSION_SECRET` | A long random text that signs the staff session |
| `ADMIN_ALLOWED_IPS` | Addresses that can open the admin, separated by commas |
| `ADMIN_STAFF` | More staff, as `email:role`, separated by commas |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | The Upstash Redis store |
| `NEXT_PUBLIC_ROOT_DOMAIN` | Your own domain |

## Folders

| Folder | What is in it |
| --- | --- |
| `app/[lang]/` | Pages for the five sites: `hub`, `jobs`, `seerah`, `incubator`, `admin` |
| `app/api/` | Small server endpoints |
| `components/` | Interface parts, grouped by area |
| `lib/` | Shared logic. Made-up data is in `lib/data/`, server code in `lib/server/` |
| `hooks/` | React hooks |
| `public/scenes/` | Drawn scenes (SVG) |
| `scripts/` | Page checker, password hash and city scene builder |
| `docs/` | How it works, decisions and design boards |
| `proxy.ts` | Sends each address to the right site |

More detail: [platform logic](docs/PLATFORM-LOGIC.md), [decisions](docs/DECISIONS.md) and [design references](docs/design/README.md).
