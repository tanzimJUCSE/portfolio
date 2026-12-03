# DESIGN.md — tanzim-mahfuz.me

The design system for the site of Tanzim Mahfuz, a Ph.D. researcher working where explainable and
agentic AI meet hardware security and secure semiconductor design. Readers are professors, industrial
research scientists, recruiters and possible collaborators. They come to answer three questions
quickly: *what does this person work on, how good is the work, and how do I reach him?*

Read this file before changing layout, type, colour or motion.

---

## 1. Audit of the previous design

The previous site worked, but almost every visual decision was the default one. This is why it read as
AI-generated:

| Tell | Where it appeared |
| --- | --- |
| Inter for UI with Source Serif headings, the stock pairing | Everywhere |
| Gradient monogram tile (blue to purple) as the logo and favicon | Header, favicon |
| Green "Open to…" pill with a status dot above the name | Hero |
| Name, role, tagline, primary button, row of icon pills, icon meta row, then a rounded photo with a drop shadow | Hero, the standard template |
| Four boxed counters (13 publications, 2 patents, 8 awards, 10 talks) | Below hero, the "hero metrics" pattern |
| Tracked ALL-CAPS blue eyebrow above every heading | Every section |
| Pill tags inside rounded cards with icons, for interests and three skill groups | About |
| Every publication in an identical rounded, bordered card with pill badges | Home, Publications |
| Middle-dot metadata strings ("13 PUBLISHED · 3 UNDER REVIEW · 2 PATENT FILINGS") | Page headers |
| The same eyebrow, serif H2, intro and grid on every section, with tinted bands alternating | All pages |
| A generic stroke icon before every label and button | Everywhere |
| An "Explore further" card holding a stack of ghost buttons | Home |
| Emoji as section icons | Beyond research |
| Promotional tagline ("Specializing in…, published research in top venues including…") | Hero |

Structural problems:

- The research appeared as a flat list of paper titles. Nothing explained what the papers do, how they
  relate, or what the research programme is.
- No research figures were used, although the papers contain good ones.
- The bio was a 400-word block placed beside four cards of tags.
- The home page repeated content from other pages (education timeline, featured publications) without
  adding meaning.

## 2. Research inputs

**Design skills read** (rules only, no code copied):

- *Impeccable* (Apache-2.0): its named slop tells (Inter everywhere, purple-to-blue gradients, nested
  cards, grey text on colour, an icon tile above every heading), its critique rubric (Nielsen heuristics,
  cognitive load: four or fewer options per decision), and its audit dimensions (accessibility,
  performance, theming, responsiveness, integrity; text contrast 4.5:1; 44px touch targets; a reduced
  motion alternative). These dimensions drive the review passes in §9.
- *taste-skill* (MIT): no fade-in on every section, no parallax text, no scroll-jacking or carousels, no
  violet in the brand, no invented figures. The hero enters once. Use equal left and right content
  edges.
- *Anthropic frontend-design*: commit to one aesthetic and avoid the current AI defaults, including the
  editorial clichés that are now defaults too: cream with serif and terracotta, near-black with acid
  green, tracked all-caps eyebrows, middle-dot meta strings, monospace data labels, "→" on every link,
  and numbered markers where there is no real sequence. Plan the type roles, colours and an ASCII
  layout before coding, then screenshot, critique and "remove one accessory".
- *ui-ux-pro-max* (MIT): no emoji as icons, visible focus, reduced motion, reflow, and testing at 375,
  768, 1024 and 1440 pixels.

**Design references.** The site borrows principles common to well-made pieces in Awwwards, SiteInspire,
Godly, One Page Love and Minimal Gallery, and does not copy any single site. The principles are: one
typographic voice carried with discipline; real content (photographs, figures) as the only imagery; a
visible grid with deliberate asymmetry; metadata set as quiet marginalia rather than badges; and
navigation that gets out of the way.

**Researcher homepages studied.** Twelve homepages of well-known ML and security researchers were read
for what they put on the first screen and how they handle news: Jon Barron, Nicholas Carlini, Andrej
Karpathy, Rowan Zellers, Jiajun Wu, Saining Xie, Kexin Huang, Zhuang Liu, Yang Song, Daniel Moghimi,
Daniel Gruss and Chelsea Finn. What they share:

- Current role and research topic in the first one or two sentences (11 of 12).
- A short intro: nine of the twelve run 70 to 120 words before the first list.
- Venue names visible on publications (10 of 12), with award or status labels on entries (7 of 12).
- Awards named in the intro itself, as plain prose (Barron, Carlini, Xie, Liu).
- The best news feeds sit directly under the intro, as one-line items with a month and bolded venue
  names: six items on Moghimi's page, about thirteen on Kexin Huang's.
- Selected papers with a thumbnail and one plain-English line (Barron, Zellers).
- None has a multi-paragraph mission statement, a skills list, stat counters or a hero banner on the
  home page.

These findings set the home page structure in §6.

**Component libraries considered** (licences checked):

| Library | Licence | Decision |
| --- | --- | --- |
| Fontsource | MIT tooling; each font under its own licence | **Used.** Self-hosts Archivo and STIX Two Text, both SIL OFL 1.1. This removes the Google Fonts request and keeps visitor data off third-party servers. |
| Motion | MIT | Not used. The site has one orchestrated motion moment, which needs 20 lines of CSS. Shipping an animation runtime for it would cost more than it adds. |
| shadcn/ui | MIT | Not used. It requires React and Tailwind, and this is a zero-JavaScript Astro site. Its main virtue, accessible primitives, maps onto native HTML here: `details`, `table` and `button[aria-pressed]`. |
| React Bits | MIT + Commons Clause | Not used. React only, and its decorative effects are what this redesign removes. |
| 21st.dev Magic MCP | ISC | Not used. It generates components from prompts, which pushes towards generic output, and needs an API key. |

## 3. Three concepts

### A. Contemporary editorial: "Proceedings"
The site as a well-made journal issue. There is a long reading column, a serif text face and Tufte-style
marginalia (venue, rank and links sit in the margin beside each paper). Figures appear as numbered
plates with proper captions. Sections open like articles.
- *Strengths:* academic credibility; the best form for reading the bio and paper summaries; the margin
  removes the need for badges.
- *Risks:* it can tip into the cream-and-serif "editorial" cliché, and the page becomes text-heavy.

### B. Swiss minimalist: "Grid"
One grotesk family, a strict 12-column grid, flush-left ragged-right text, large contrasts of size and
weight, and no decoration. Hierarchy comes from scale and position alone.
- *Strengths:* clarity, ease of maintenance, speed.
- *Risks:* it is cold, it says nothing about the subject, and the Swiss-with-red look has become a
  template in its own right.

### C. Scientific and technical: "Bench"
The site as a research instrument. Real paper figures are the main imagery. A research map, built from
the publication data, shows the research programme as a matrix of themes by year. Numbers are
tabular, and the subject's own colour logic appears: in the figures, leaky or Trojan items are red or
orange and masked or safe items are green.
- *Strengths:* memorable, specific to this researcher, and it puts the work itself first.
- *Risks:* it can turn into a "hacker terminal" costume (monospace, dark green glow), which is a cliché.

### Evaluation

Scores are out of 5.

| | Originality | Professionalism | Readability | Research presentation | Maintainability |
| --- | --- | --- | --- | --- | --- |
| A. Proceedings | 3 | 5 | 5 | 4 | 4 |
| B. Grid | 2 | 4 | 4 | 3 | 5 |
| C. Bench | 4 | 4 | 3 | 5 | 3 |

### Decision: A + B structure, C content

- **From B (Grid):** the skeleton. A 12-column grid with a fixed *margin column* (columns 1–3) and a
  *content column* (columns 4–12). Every page uses it, so the site feels like one document.
- **From A (Proceedings):** the reading behaviour. Body text is set in a text serif at a comfortable
  measure. Metadata lives in the margin. Figures are captioned plates.
- **From C (Bench):** the material. Real figures from the papers, a research map built from real data,
  and research presented as **themes** (lines of inquiry) rather than a flat list.

The idea that holds it together: **the page is annotated like a research paper.** Main argument in the
centre, evidence (figures) as plates, provenance (venue, rank, links) in the margin.

## 4. Typography

Two families with clearly different jobs.

| Role | Family | Why |
| --- | --- | --- |
| Display, headings, UI, metadata, paper titles | **Archivo** (variable: weight 100–900, width 62–125) | A grotesque drawn for headlines. Its width axis lets headings run semi-condensed (`wdth` 82–88) for an engineered, compact voice, while UI text stays at normal width. It is not one of the overused AI defaults. |
| Reading text: bio, summaries, captions, author lists | **STIX Two Text** (variable: weight 400–700, italic) | The typeface built by a consortium of scientific publishers, IEEE among them, for scientific literature. Body text is set in the face of the journals where this work appears. |

No monospace anywhere: there is no code on the site.

**Scale** (fluid, rem-based):

| Token | Size | Use |
| --- | --- | --- |
| `--t-xs` | 0.8125rem | Marginal metadata, legends |
| `--t-sm` | 0.9375rem | UI, navigation, captions |
| `--t-base` | clamp(1.0625rem → 1.1875rem) | Body text (STIX) |
| `--t-md` | clamp(1.125rem → 1.375rem) | Paper titles, h3 |
| `--t-lg` | clamp(1.75rem → 2.75rem) | Page titles, h2 |
| `--t-xl` | clamp(2.125rem → 4.25rem) | The home statement |
| `--t-xxl` | clamp(3rem → 6.5rem) | Year numerals on Publications |

**Rules**
- Archivo headings use `wdth` 84, weight 560–640, tracking −0.01 to −0.025em, line-height 1.02–1.15.
- Use condensed widths (below 90%) only at 20px and above. At text sizes they cramp, so small titles
  use `wdth` 96.
- STIX body uses line-height 1.6 (serifs need more than sans) and a measure of 58–68ch.
- Use tabular figures (`tnum`) for every year, date and application number.
- Use sentence case everywhere. No all-caps labels and no letter-spaced eyebrows.
- Use italic for venue names and for status ("Under review"), as in a bibliography. Do not use colour
  pills.
- Your own name in author lists is semibold on a soft highlighter wash, the visual equivalent of a
  scholar marking their own contribution.

## 5. Colour

Colours are defined in OKLCH with tinted neutrals: no pure black or grey, no gradients, no purple.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--paper` | `oklch(97.6% .004 190)` cool off-white | `oklch(21.5% .014 245)` blue slate | Page |
| `--plate` | `#fff` | `oklch(95% .004 190)` | Figure plates. They stay light in dark mode, like a printed figure. |
| `--ink` | `oklch(22% .025 255)` blue-black ink | `oklch(93% .008 220)` | Text |
| `--ink-2` | `oklch(40% .02 255)` | `oklch(80% .012 230)` | Secondary text |
| `--ink-3` | `oklch(50% .016 255)` | `oklch(70% .012 230)` | Marginalia |
| `--rule` | `oklch(86% .01 230)` | `oklch(35% .012 245)` | Hairlines |

Measured WCAG contrast on `--paper`. Light: ink 16.2, ink-2 8.6, ink-3 5.6. Dark: ink 14.3, ink-2 9.4,
ink-3 6.6. Re-check if a token changes.

### Signal colours

The first version of this redesign used one quiet green and nothing else. The owner's verdict was that
it did not look good: no colour, nothing to draw the eye to venues, impact factors or numbers. Colour is
now the main focusing device. There are four signal colours, and **each has one job**:

| Colour | Tokens | Light | Dark | Job |
| --- | --- | --- | --- | --- |
| **Green** | `--accent`, `--accent-wash` | `oklch(47% .115 162)` | `oklch(80% .1 165)` | The owner: links, CV button, "First author", own name, statement phrases, section markers, year numerals |
| **Blue** | `--blue`, `--blue-wash` | `oklch(45% .16 262)` | `oklch(80% .095 262)` | Venues: venue tags, venue names in running text, the papers number |
| **Orange** | `--amber`, `--amber-wash` | `oklch(50% .14 48)` | `oklch(82% .13 62)` | Standing: impact factor and CORE rank tags, the awards number |
| **Rose** | `--rose`, `--rose-wash` | `oklch(47% .16 18)` | `oklch(80% .095 18)` | Patents: the patents number |

`--blue-bright`, `--rose-bright` and `--amber-bright` are brighter versions for the large ledger numerals
and their bars, where 3:1 contrast is enough. Each base colour measures 5.2:1 or better as text on its
own wash and 5.9:1 or better on the page, in both themes.

**Why green leads.** In the figures on this site, green marks safe or masked items: non-Trojan nodes in
SALTY, masked gates in POLARIS. It is also the green of the Bangladesh flag.

Rules:
- A venue is always blue and its standing always orange, everywhere on the site, joined as one two-part
  tag. Never show an impact factor or CORE rank as plain grey text.
- Do not introduce a fifth colour, and do not use a signal colour for decoration. No gradients, no
  purple.
- Dark mode is slate, not near-black, and the colours are softened there.

## 6. Space and layout

- Spacing scale (rem): `.25 .5 .75 1 1.5 2 3 4.5 6.5 9`, tokens `--s-1` to `--s-10`.
- Container max width 1360px; side gutter `clamp(1rem, 4vw, 3.5rem)`.
- Grid: 12 columns, gap `clamp(1rem, 2vw, 2rem)`.
  - **Margin column:** columns 1–3. Section labels, years and marginalia.
  - **Content:** columns 4–12. **Reading measure:** columns 4–10.
  - Plates may span 4–12 (wide figures) or 8–12 (beside text).
- Below 900px everything collapses to one column. Margin labels become headings above their content,
  and marginalia drop below the entry.
- Sections are separated by space (`--s-9`) and a single ink rule at the section's top edge, with the
  section label hanging in the margin column. There are no tinted bands, cards or shadows.

### The five-second rule

The home page answers three questions fast: *who is this, why does the work matter, what is new?*
Everything longer lives one click away. The home page holds five blocks and nothing else:

| Block | Content | Limit |
| --- | --- | --- |
| **Opening** | Name, role, lab and advisor, the one-sentence statement with its key phrases in green, the availability line, the CV button and icon links, portrait | No descriptive paragraph. The owner removed "My methods detect…": sentences that explain the work in prose do not belong on the home page. |
| **Ledger** | Three big coloured numbers (papers, patents, awards), each with one fact per line; the papers number also lists the featured venues as tags | Three or four entries, three lines each at most. Numbers are counted from the data. |
| **Updates** | The newest items of the feed | Six items, one line each. |
| **Selected work** | Featured papers: thumbnail, short name, venue tag, "First author", the paper's own title, links | Six papers at most. No abstracts, no written descriptions, no author lists. |
| **Research** | The research map | The map only. Theme write-ups are on `/research/`. |

Where the depth lives:

- `/research/`: theme write-ups with figures, summaries and paper lists. This is the only place
  where written descriptions of the work appear.
- `/publications/`: the full bibliography with venue tags, patents and venues. No summaries.
- `/updates/`: every update, grouped by year. There is no RSS feed (removed at the owner's request).
- `/experience/`: the full biography, skills, positions, education, reviewing and talks.

Do not add a section to the home page. If something new deserves the home page, it replaces something
or becomes an update.

**Section structures differ on purpose:**
- *Home opening:* type-led, with a portrait at the right edge and links as marginalia.
- *Updates:* a dated one-line feed.
- *Selected work:* thumbnail rows.
- *Research map:* a full-width data table.
- *Themes* (Research page): each one is laid out according to its evidence. A wide figure goes below
  the text, a plot sits beside the paper list, and a theme with no figure gets a patent note instead.
- *Publications and Updates:* oversized year numerals in the margin as the structural signature.
- *Experience:* a CV, with dates in the margin, opening with the biography.

## 7. Components

| Component | Rules |
| --- | --- |
| **Header** | Green monogram square and name on the left as the home link; plain-text navigation on the right; current page underlined in green; the CV link as a small solid green button; a text theme toggle ("Dark" / "Light"). On mobile a native `<details>` menu, so no JavaScript is required. No sticky glass bar. |
| **Section** | Hanging label in the margin column, content in columns 4–12. One ink rule on top, with a short green bar above the label. |
| **Ledger** | Big coloured numbers, one colour per entry (papers blue, patents rose, awards orange), each under a 4px bar of the same colour. Label beside the number, then one fact per line with the key words in bold. Three columns on desktop, stacked on a phone. Facts only: numbers, venues, award names. No adjectives. |
| **Tag** | A small label with a tinted background: blue for a venue, orange for its impact factor or CORE rank, green for "First author", grey for a status. Venue and standing are joined as one two-part tag (`VenueTag`). 3px radius, sans 650. |
| **Icon** | Font Awesome Free icons (CC BY 4.0) in front of contact and profile links and the CV button. Icons take the green. They accompany a text label and never replace it. |
| **Button** | One solid green button style, used only for the CV. |
| **Feed** (updates) | One line per item: short month and year in sans, then the news in STIX with key names in bold, then an optional link named for its destination. Bold comes from `**double asterisks**` in the data; a bolded venue name turns blue automatically. |
| **Pick** (selected work) | Thumbnail of a real figure on a white plate, short name as a large heading, venue tag and "First author" tag beside it, the paper's own title, links. The thumbnail opens the full figure. |
| **Portrait** | The photo sits on a solid green block offset to the lower right. |
| **Plate** (figure) | Real paper figure on `--plate`, 1px rule border, `1rem` padding. Caption below with the label "Fig." in Archivo semibold, the paper's own caption text, and the source (paper, venue, arXiv id). Clicking opens the full-resolution image. |
| **Paper** (bibliographic entry) | Short name, if the paper has one, in Archivo semibold; title in Archivo medium; a row of tags (venue and standing, "First author", status); authors in STIX with your own name highlighted; venue in STIX italic; marginalia: type and link labels named for their destination ("IEEE Xplore", "arXiv", "PDF"). |
| **Research map** | A real `<table>` of themes by year. Each cell lists published or accepted papers as short labels with a blue dot, and patent applications (by year filed) as a red "Patent" label with a red diamond, matching the patent count. Shape and label carry identity, not colour alone. The legend is always visible. On mobile it reflows to per-theme blocks. Work under review or in preparation never appears on the site; it lives on the CV only. |
| **Links** | Underlined with `text-underline-offset: .2em`. The underline thickens on hover. No arrows. |
| **Toggle buttons** (publication filter) | Text buttons with `aria-pressed`; the pressed one is underlined. Three options. |

**Banned:** rounded cards, icon tiles above headings, emoji icons, gradient text or backgrounds,
glassmorphism, soft drop shadows, eyebrow labels, and tags that all share one colour. Tags, icons and
big numbers are allowed because each carries information: a tag's colour says what kind of fact it is,
and every number is counted from real entries.

## 8. Motion

- **One orchestrated moment:** on the home page the research-map marks appear year by year
  (left to right) the first time the map enters the viewport, in about 700ms. Nothing else animates
  on scroll.
- Cross-page navigation uses the browser's native cross-document View Transitions (a 180ms crossfade).
  It needs no JavaScript and does nothing where unsupported.
- Hover: underline thickness and colour on links, 120ms. Nothing moves or scales.
- `prefers-reduced-motion: reduce` turns the map reveal into an instant state and disables view
  transitions. Nothing depends on motion to be understood.

## 9. Review protocol

Every change is checked by building the site, capturing Playwright screenshots at 1440, 834 and 390
pixels in light and dark, and reviewing against:

1. **Generic AI tells:** the banned list in §7 and the audit table in §1.
2. **Typography:** two families only, measure, tabular figures, no all-caps.
3. **Hierarchy:** within five seconds, can a visitor answer *what, how good, how to reach*?
4. **Accessibility:** 4.5:1 text contrast, visible focus, logical heading order, 44px targets on
   touch, alt text on every figure, no information carried by colour alone.
5. **Responsiveness:** no horizontal scroll at 360px; margin column collapses cleanly.
6. **Performance:** zero runtime JavaScript beyond the theme toggle, the publication filter and the
   map reveal; self-hosted fonts; figures in WebP with `srcset`; no layout shift from images.

### Review log (December 2026 redesign)

| Pass | Found | Changed |
| --- | --- | --- |
| 1 | Contact values right-aligned (a media rule overrode the contact grid). Paper titles were smaller than their summaries, an inverted hierarchy. Condensed type cramped at 15px. Home page repeated the publications page. | Fixed rule order. Paper titles set at 17px semibold `wdth` 96. Non-featured papers made compact on the home page (title and authors only). |
| 2 | Double rule at the top of the footer. Education dates wrapped mid-range. The IN2FAB note appeared twice. Marginalia links ran together. Title underlines were noisy. | Removed the first-row rule in the footer. Dates on their own line. Patent notes only in the margin. Marginalia one per line. Title links underline on hover only. |
| 3 | Stray space before commas ("SIEGE Lab , Orono") from JSX line breaks. Dark mode sat close to near-black with acid green. The mobile theme toggle was a second bordered button. Hobby paragraphs split mid-sentence (a pre-existing YAML wrapping issue). | Joined strings in code. Softer slate-and-sage dark palette, contrast re-measured. Text-only toggle with a 44px target. Hobby bodies stored as folded YAML. |

Final checks: every page at 1440, 834 and 390 pixels had no horizontal overflow, no console errors, no
broken images and no skipped heading levels. In a real browser the publication filter, theme toggle
and persistence, mobile menu (including Escape), map reveal, reduced-motion behaviour, keyboard focus
ring and the no-JavaScript fallback all passed.

### Review log (home page restructure, December 2026)

The first redesign put the full research narrative, a 420-word biography and a skills list on the home
page: 10,250 pixels tall on desktop. The owner's feedback was that it was too much text and that a
visitor should understand who he is within seconds, with an updates feed. After studying twelve
researcher homepages (§2) the home page was cut to four blocks: 3,340 pixels on desktop.

| Pass | Found | Changed |
| --- | --- | --- |
| 1 | Credentials written as one paragraph ran nine lines on desktop and eleven on a phone. Selected work sorted by year, burying first-author papers. | Paragraph replaced by the highlights list. Explicit `order` field for featured papers. "First author" moved up beside the venue. |
| 2 | Doubled rules where the feed and the selected-work list had their own top border under a section rule. | List top borders removed. |

## 10. Content rules

- Bold is the scanning device. In the intro, highlights and updates, bold only names a reader should
  catch at a glance: venues, awards, paper names, numbers. Never bold a whole sentence.
- Credentials are stated as facts. Write "First author in IEEE TIFS, DAC and IEEE VTS", not
  "published in top venues".
- An update is one line with a month and year. Longer news belongs in the linked page.
- Never invent results, metrics or claims. Paper summaries paraphrase each paper's own abstract.
- Figures are the papers' own figures, captioned with their source.
- Do not show a postal address or phone number. Email is shown.
- Profile links: Google Scholar, LinkedIn, GitHub, Web of Science.
