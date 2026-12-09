# Portfolio design system

The whole site is set as a phone chat app: a sidebar behind a two-line menu
icon, a Home with the cat, a greeting and suggestions, one bar at the foot
of every page and a floating tab bar on phones. Posts read inside the same
shell. Soft greys from bunkyowesterns.org, Pretendard, one accent blue. The
drawing is original throughout: no third-party logos, icons or fonts.

## 1. Atmosphere & identity
Calm, rounded and quiet, like a well-made messaging app. Surfaces are grey
fills with large radii (12 to 28px) instead of rules. The cat on the CRT
(ASCII, from a photograph) is the one picture; the blue Email pill is the
one colour. Copy is short and plain, in English (posts keep Korean). No em
dashes in site copy, no small ornaments.

## 2. Colour
Tokens at the top of `assets/css/app.css`, flipped by `.theme-dark` on
`<html>` (set before first paint by the guard in `_includes/head.html`,
then by the Light / Dark / System switch in Settings):

| token | light | dark | use |
|---|---|---|---|
| `--bg` | #f5f5f5 | #1a1a1a | page |
| `--fg` | #2a2a2a | #e0e0e0 | ink |
| `--mute` | #6a6a6a | #a0a0a0 | secondary text |
| `--faint` | #9a9a9a | #6f6f6f | placeholders, code comments |
| `--surface` | #e9e9e9 | #2b2b2b | pills, chips, rows on hover, code |
| `--raised` | #ffffff | #232323 | bar, sheet, desktop sidebar |
| `--accent` | #0b74c9 | #0b74c9 | Email pill, current find hit (AA with white) |
| `--code-str` | #0b74c9 | #86bdf0 | strings in code |

Code is monochrome apart from strings: comments faint, keywords bold.

## 3. Typography
Portfolio Sans (a Pretendard subset) then Pretendard Variable, for
everything. IBM Plex Mono for code only. Server Mono for the cat only
(it has no `^`). Sizes: 28px page titles, 21/18/16.5px post headings, 16.5px
post text at 1.75, 16px UI, 14 to 13px secondary lines. Korean text uses
`word-break: keep-all`.

## 4. Spacing & layout
- Content column: 760px max, 20px side padding (16px under 360px).
- Top bar: 56px, sticky, frosted.
- Dock: fixed to the foot; its height is measured into `--dock-h` so content
  never hides under it.
- Phones and tablets (under 1024px): the sidebar is a full-screen sheet of
  clear glass (`--glass` tint about 45%, `--glass-fx` blur 32px with extra
  saturation, a soft `--sheen` from the top left), so the page shows through
  as colour, never as text;
  the tab bar floats under the bar.
- Desktops (1024px and up): the sidebar is a sticky 272px column and the
  tab bar goes.

## 5. Components and pages
Shell: `_layouts/app.html`. Every page or its layout sets in front matter
`nav` (section to mark), `bar` (`chat`, `filter`, `find` or `site`),
`hint` (bar placeholder), `top` (top-bar title) and `toc` (list sections in
the sidebar). Behaviour: `assets/js/app.js`. Pages are real HTML with real
links; the script only adds to them.

- Sidebar: Home, Achievements, Writings, More; Pinned (cv.pdf, Study
  notes); Chats (links to `/?q=...`), or Contents on posts and guides
  (h2/h3, follows the scroll). Foot: the Email pill, and a pill with site
  search and Settings.
- Settings: a bottom sheet (a centred card on desktops) with the profile,
  Light / Dark / System and links.
- Bar: on Home a prompt with a + menu (cv.pdf, GitHub, Mail); answers are
  canned, built from this site's data (`_data/achievements.yml`, the posts),
  and `/?q=...` asks on load. On desktops, before the first question, the
  bar sits under the greeting with the Home block centred in the window;
  the first question glides it down to the foot and New chat brings it
  back up. Elsewhere a search: `filter` hides the
  page's `[data-f]` rows and empty `[data-grp]` groups; `find` marks matches
  in the post (Enter / Shift+Enter step); `site` searches every post's full
  text (`search.json`) and the achievements (`/search/`, 404).
- Pages: `/` (`_layouts/home.html`), `/achievements/` (year groups, chips
  CTF / Awards / CVEs / Press / Other via `_includes/ach-kind.html`,
  placings bold; `?k=press` opens on a chip; Press rows carry the article's
  own headline with `lang: ko`),
  `/writing/`, `/more/` (tiles), `/tags/`, `/search/`, posts
  (`_layouts/post.html`), the AI guide (`_layouts/wiki-page.html`), 404.
- The CV's URL, date and size live once in `_config.yml` under `cv:`.
- The cat: `docs/art/sync-home-ascii.py` copies the two drawings into
  `<pre class="cat-l">` and `<pre class="cat-d">` in `_layouts/home.html`.

## 6. Motion & interaction
The sidebar slides and fades in (0.26s), the sheet rises, answers rise 6px.
Answers on Home stream like a model's reply: a pulsing dot for 0.42s, then
the text types out letter by letter behind the dot (at least 90 characters
a second, and never longer than about 2.8s); the cat, the file card and the
pills arrive whole. A new question finishes the one still typing, and
screen readers hear the whole answer once it is done. All of it is off
under `prefers-reduced-motion`. Hover is a grey fill, or a
full inversion on pills and tiles. Focus is a 2px outline in `--fg`.

## 7. Depth & surface
Fills and radii, no divider rules. Shadows only on floating things (the
bar, the tab bar, the sidebar pills, the sheet). Blur only on the top bar,
the tab bar and the phone sidebar.

## 8. Accessibility & accepted debt
- Skip link to `<main>`; the top-bar title is a plain line and each page has
  its own `h1` (visually hidden on Home).
- Current section: `aria-current="page"` on its own page, `"true"` inside it
  (a post marks Writings).
- The settings sheet is a modal dialog that keeps Tab inside; Escape closes
  the + menu, the sheet, the sidebar search, then the sidebar.
- Without JavaScript the pages, tabs and links all work; the phone sidebar,
  the bar and the answers do not.
- Accepted debt: the cat uses CSS `zoom`, which older Firefox (before 126)
  ignores, showing it larger.
