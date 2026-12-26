# Platform logic: accounts, access and journeys

How each kind of user moves through the concept. It is a design prototype: accounts live in the browser and the data is made up. Where a line describes something a real product would do, read it as the design, not as a working service.

## Core model

- **One account per person**, recognised on every site through a cookie on the parent domain.
- **Organisations are workspaces, not accounts.** People join a university or a company with a role, and one person can belong to several.
- **Staff** have their own roles and use a separate `admin.` subdomain.

## Roles

| Who | Joins by | Verified by (in the design) |
| --- | --- | --- |
| Visitor | No account; browses the public pages | n/a |
| Individual | Any email, then onboarding | Nobody |
| Student | University email and a 6-digit code | The email domain |
| Faculty | University email, asks to join or is invited | The university office |
| University office | Invited address | Staff |
| Company | Creates a workspace | Staff |
| Investor | Books a meeting first | Staff |

## Who sees what

| Area | Visitor | Individual | Student | Faculty | University office | Company |
| --- | --- | --- | --- | --- | --- | --- |
| Hub and public pages | Yes | Yes | Yes | Yes | Yes | Yes |
| Jobs workspace | No | Individual | Individual and co-op | Own trainees | University | Company |
| Apply, market value, CV | Sign-in prompt | Yes | Yes | No | No | No |
| Seerah | Browse, order | My card | My card | My card | My stands | My stands |
| Incubator | Browse | Apply | Apply, research | Submit research | Register startups | Partner requests |

## Privacy rules in the design

- Companies never see a person's market value or salary.
- A university sees its linked students' study and co-op details, and only totals for everything else. A figure shows only when at least 10 people are behind it.
- Faculty see their own trainees and nothing else.
- When staff open a private view, it goes to the audit log.

## Companies and universities in the admin

- **Companies:** search, tabs by state, CSV export, and one sheet per company with its registration, members, jobs and reports. Staff can verify, ask for more, suspend or restore.
- **Universities:** a list of Saudi universities with their public email domains, a status and invited admins.
- **At sign-in** the email domain is matched against that list. A listed domain offers student or faculty. "University office" is only for invited addresses. An unlisted `.edu.sa` address continues as an individual.
- **University team roles:** owner, admin, editor, co-op officer and viewer.

## Admin

- `admin.` is matched in `proxy.ts`. It can be limited to the addresses in `ADMIN_ALLOWED_IPS`; others get the normal 404.
- Sign-in is an email and password, then a 6-digit authenticator code. The session is a signed HttpOnly cookie that lasts two hours. Five wrong tries lock it for 15 minutes.
- Staff roles: super admin, moderator, data editor and support. Each decision checks the role on the server.
- The public site sends events to `/api/events`, and the admin shows them. Events and decisions use Upstash Redis when it is connected, and the server's memory when it is not.

## Career assistant

It opens from the workspace top bar as a chat panel, with requests that depend on the role. The answers are written in advance (`components/assistant/replies.ts`); no AI model is called.
