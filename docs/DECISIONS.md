# Decisions

The main technical and design choices, and why I made them.

## Structure

- One Next.js app serves every site. `proxy.ts` turns the host and the language cookie into hidden path segments (`jobs.<domain>/x` becomes `/ar/jobs/x`), so addresses stay clean and public pages can still be prerendered.
- Links between sites are absolute and come from one helper (`lib/sites.ts`).
- One typed route list (`lib/routes.ts`) drives the sidebars, breadcrumbs and search, so they always agree.
- Sign-in actions return the next address instead of redirecting, because redirects from server actions skip `proxy.ts`.
- Local builds use webpack (`npm run build:local`), because Turbopack hit the Windows path-length limit.

## Accounts and data

- Accounts, drafts and saved items stay in the browser (localStorage). A small cookie on the parent domain tells the other sites who is signed in.
- Browsing and trying is open to everyone. Saving or sending opens a sign-in sheet, then finishes the action where the person was.
- Personal data never goes into URLs.
- Example accounts have a history, so every stage can be seen. `EXAMPLE_HISTORY_FOR_EVERYONE` in `lib/data/examples.ts` gives the same history to any other job seeker; set it to `false` to start new accounts empty.
- Password hashes use colons (`scrypt:salt:hash`), so environment loaders do not try to expand them.

## Language and layout

- Arabic comes first (right to left), and English mirrors it. Both use Western digits.
- On phones the design changes: bottom navigation, drawers and a full-screen chat.
- The bottom navigation measures itself and shares its height, so other fixed bars sit on it correctly. It hides while the keyboard is open.

## Speed

- Server components by default. Search, menus, drawers, sheets and charts load when they are first needed.
- Motion loads only with the components that animate.
- Fonts use `display: optional`, so text does not move when a font arrives.
- Inlined CSS was tried and dropped, because it made the pages heavier.
- The city scene is a static SVG fetched when it nears the screen, which keeps about 140 KB out of the page HTML.

## Scenes and colour

- Four neutral layers: ink, sand, stone and paper. Light and dark themes share the same variables.
- One scene per product. Scenes pause off screen and stop under reduced motion.
- Text aims for at least 4.5:1 contrast.
