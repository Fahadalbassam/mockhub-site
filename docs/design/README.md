# Design references

The boards I designed the interface from, and the rules they follow. The boards are in `canvas/`. The finished screens differ from them in places.

- `canvas/Main.dc.html`: motifs (hexagon, three-hexagon trio, tick) and the four colour layers.
- `canvas/Hero.dc.html`: hub hero with the layered hexagon watermark and the layered product figures.
- `canvas/Patterns.dc.html` and `canvas/Hexagons.dc.html`: the background system (honeycomb, scattered trios, 3D on dark, small ticks, watermark).
- `canvas/SignInC.dc.html`: the chosen sign-in.

**Hexagon grid geometry (use exactly):** pointy-top hexagons, cell width 56 with a 4 gap (column step 60), faces split down the middle (left face lighter). Rows step 64 vertically; odd rows shift half a column (30). As an SVG `<pattern>` the tile is 60 × 128 and must also contain copies of the odd-row cells shifted up 128, otherwise each tile clips them and you get straight seams every few rows. Better still: draw the grid as real cells in one SVG with a fixed viewBox and `preserveAspectRatio="xMidYMid slice"`, so you can colour individual cells.

**Sign-in panel logo:** the three toned hexagons are three real cells of the same grid, side by side in one row, with the middle one exactly on the panel's horizontal centre (shift the grid so a cell centre lands there). The name sits centred under them. No plate or box behind any text on the panel: text sits straight on the pattern.

No leaves, rings or growth shapes anywhere. These are files exported from a design tool, so they include its wrapper tags.

## Sign-in boards (Dec 2026)

- **SignInC** is the sign-in page.
- **SignInB, MockHub towers:** one tall hexagonal-prism tower per MockHub product (Jobs, Seerah, Rihlati, Incubator) rising from below the bottom edge, so the base is never seen. Each tower carries its own product logo and name painted straight onto its right face (no plate or white background), following the face angle, with a short dark extrusion behind it so it reads as raised 3D letters, with windows skewed to the faces and a few lit in sand. The sky is flat paper with slow clouds; the motion is off under reduced motion. Logos come from components/brand/logos.tsx, used as they are. No invented company names.
- **SignInA, hexagon promises:** three large two-tone hexagon cells hold short text inside them (title plus one line) instead of text under them. Use them for product promises on the hub and in account and product-switcher panels.

## Hexagon panels follow the theme

Every hexagon surface has a light version and a dark version; never an ink panel in light mode.

- **Light:** panel `#ECE6DA`, faces `#E4DCCD` / `#DED5C4`, text ink `#1F1D1A`, small labels `#4A463F`.
- **Dark:** panel `#1F1D1A`, faces `#2B2824` / `#24221E`, text `#F5F2EC`, labels sand.
- The incubator trio keeps its sand and stone tones in both themes.
- "System" follows the operating system's app colour setting (Windows: Settings → Personalisation → Colours), not the browser's frame colour.

## One sign-in per product (Dec 2026)

Every product uses the same email form and the same one MockHub account. Only the art beside the form changes, so people can tell where they are. All the art is flat SVG drawn to look 3D (isometric, two-tone faces in the four neutral layers): no WebGL, no 3D files, no stock illustration.

| Where | Board | Art |
| --- | --- | --- |
| Hub: sign-in, registration and the investor meeting form | SignInB | Four product towers carrying their own logos. The investor link swaps the card for the meeting form over the same towers. |
| Jobs | SignInJobs | A cut-open office room: desks, a meeting table and people, with the Jobs mark on the wall. |
| Seerah | SignInSeerah | The MockHub Stand with the Seerah card hovering above it; the card taps down and the Stand's screen lights up with a MockHub Jobs profile (5-second loop). The Stand belongs to Seerah. |
| Incubator | SignInC | The hexagon panel with the incubator trio. |
| رحلاتي (page or panel on the hub, no separate sign-in) | SignInRihlati | A faceted plane nose climbing in from the corner through slow clouds. |

All motion stops under reduced motion and pauses off screen. Each panel has a light and a dark version, following "Hexagon panels follow the theme".

## Towers on the hub, steps beside the art, zoom into home (Dec 2026)

- **Hub hero (HubTowers):** the four product towers are the product stage; they replace the separate figures. Put the towers on one side (never behind the heading) and the heading, the two buttons and the focus panel on the other. The focus panel has product chips, one line about the product and a "زيارة" button to its subdomain. Hovering, tapping or choosing a chip lifts that tower about 24px; the panel can show that product's scene (office, Stand, plane, hexagons).
- **Registration keeps the sign-in layout (SignInJobsSteps):** the form stays on one side and the product art on the other, from the email step to the end of onboarding. Under the art:
  - the steps (بريدك ← رمز التحقق ← دورك ← ملفك ← جاهز): finished steps get a green tick, the current one is in ink with one plain line on why it is asked, and the rest are muted;
  - the questions stay one at a time on the form side, which also shows "الخطوة ٣ من ٥";
  - the scene may react a little as steps finish (Jobs: the empty desk gets its person; Seerah: the name appears on the card; رحلاتي: the plane climbs);
  - on mobile the art shrinks to a short strip at the top with the step count.
- **Zoom into home:** when registration finishes, the same SVG scene animates into a slim welcome banner at the top of the new dashboard. Use React's ViewTransition (browser View Transitions) and move only transform and opacity: about 0.6 seconds, no library, no animated shadows or blur. Run it once, after first registration only; later visits show the small still banner. Fade instead under reduced motion or where view transitions aren't supported. The banner must not push the home's actions or pipeline below the fold.
- **Weight:** at most one scene per page; off-screen scenes load late; keep polygon counts as they are on the boards.

## Footer, motion and small interactions (Dec 2026)

- **Footer (done in code):** one seamless theme-aware hexagon grid anchored on the centre line, with the incubator trio as three real cells of it (no text), centred above the columns. It's still: it doesn't drift.
- **Drift without a jump (done in code):** a drifting pattern moves exactly two tile widths per loop, sideways only (`--drift-x` from the tile size in components/brand/pattern.tsx). The old diagonal drift didn't match the tile height, so it jumped when the loop restarted.
- **Office life (Jobs):** people at desks type (a small quick bob), the two at the meeting table nod now and then, and three people walk: one along the corridor, one to the coffee table under the logo, one to the window. The last window on the right wall opens and closes on a 10s loop while its curtain moves in the air. Stagger every loop so nothing moves in step.
- **Clouds:** pressing any cloud makes every cloud rain for 5 seconds. Over the towers (hub and SignInB), the whole city also steps back a little (scale to about 0.86 from the bottom centre) and one wide flat umbrella opens over all the towers, then everything returns. Rain, step-back and umbrella share one timeline, with eased curves (no linear starts or stops). Use a button, so it works from the keyboard too.
- **Plane:** the plane has a full body (the tail half sits off the panel at rest). Pressing it accelerates it along its heading until the whole plane, tail included, is past the edge. It switches sides only while it is fully off screen, then glides in from the left and slows into its place (5.4s; ease-in going out, ease-out coming back, translate3d only).
- **Seerah card:** 6s loop on an eased curve; the card slows as it lands on the Stand and the screen fades up after it lands. Animate translate3d and opacity only, so it runs on the GPU at full frame rate.
- **Tower lift:** 0.7s with a soft ease-out (cubic-bezier(.22,1,.36,1)), transform only.
- **Hub towers:** pale background towers without logos sit behind the four product towers for depth; the chosen tower lifts.
- All of this stops under reduced motion and pauses off screen. Use CSS animations on transform and opacity only.
- **Incubator sign-in (SignInC):** the header shows the incubator's own mark and name (حاضنة موك هب الرقمية), never وظائف موك هب; each product's sign-in shows its own product in the top corner. On the hexagon panel, six grid cells (away from the trio and the text) take turns flipping over, staggered on a 13s loop. Each one turns to a paper face with ink text: a monogram and name from the incubator portfolio in lib/data/incubator.ts (رَيّ، دليل، مِرسال، رحلاتي). One reads "شركتك القادمة؟". In light mode, invert the colours (ink faces on paper cells). The names come only from the made-up portfolio in the data module. The flip is scaleX on transform only and stops under reduced motion.

## The scenes on mobile (Dec 2026)

Boards: MobileJobsSignIn, MobileJobsKeyboard, MobileHub (390 × 844).

- **Never behind the form.** On phones the art gets its own band under the top bar (about 250px), cropped to the part that tells the story:
  - Jobs: the office corner with the logo and the coffee table.
  - Seerah: the Stand with the card.
  - رحلاتي: the plane's nose in the clouds.
  - Incubator: the trio with a few flipping cells.
  - Hub: the tower tops with their logos.

  The form sits under the band at full width.
- **Keyboard open:** the band shrinks to a 56px strip holding the step and a tiny crop of the scene, so the field and Continue stay visible. Use the visual viewport (and `interactive-widget=resizes-content` where supported) so this works in Safari and Chrome.
- **Steps:** on mobile the step list becomes the step count in that strip.
- **Motion:** no always-running loops on phones (walkers, curtain, card loop, cloud drift). Keep the tap moments (rain with the umbrella, the plane flight); the whole band is the tap target, because single clouds are too small for a thumb. Everything stops under reduced motion and low-power mode.
- **Hub:** heading and buttons first, then a band of the four towers (no pale background towers). Swiping sideways lifts the next tower and changes the focus panel under it (name, one line, Visit). Dots show which product is in focus.
- **Welcome banner:** no zoom on mobile; the dashboard opens with the slim still banner.
- **Weight:** a lighter SVG variant under 640px (fewer windows, no background towers), loaded when on screen, with its height reserved so nothing jumps.

## One scene per product (Dec 2026)

| Page | Scene |
| --- | --- |
| Hub home | The product towers (`components/scenes/towers.tsx`) |
| Jobs home | The Jobs city (`components/scenes/jobs-city.tsx`), with the office scene lower on the page |
| Seerah | The card, then the stand |
| Rihlati | The plane and the sky |
| Incubator home | The flipping hexagon cells |

**The Jobs city** (boards HubTowersUniversity, HubTowersUniversityRain and JobsHomeCity) shows a university joined to the Jobs tower by one big bridge, with small footbridges to the offices around it. `scripts/build-jobs-city.py` turns the board into `public/scenes/jobs-city-ar.svg` and `jobs-city-en.svg`. People walk across the bridges, and pressing a cloud makes it rain for five seconds.
