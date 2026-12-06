# Portfolio design system

Soft paper, near-black ink, one monospace, no divider rules. Every page opens
with a small figlet SEORY0 wordmark and the nav under it; the home is a
two-row sheet (About, CV), results live under Achievements and everything
else under Writing. References: projectzero.google (structure, boxed
dates), kostyafarber.com (mono chrome), bunkyowesterns.org/achievements
(the greys, and a record kept by year), figlet ASCII art (the wordmark).

## 1. Atmosphere & identity
Old-HTML plainness, kept pretty by strict alignment: one 760px column,
boxed mono labels, no rules, no fills, no shadows, no radius, no motion.
The two figlet pieces (wordmark, footer mark) are the only ornament. Every
page is the same drawing:
the wordmark, the nav, rows set apart by space alone, the foot. No line
divides them. Only the nav floats: it sticks to the top of the screen on the
page colour. No shell, no input, no decorative text.

## 2. Colour
Six tokens in `_sass/_variables.scss`: `--bg`, `--fg`, `--mute`, `--line`,
`--link` (classic link blue), plus the two `--code-*` tokens `syntax.css`
reads. No pure white or black: the greys follow bunkyowesterns.org, easy on
the eyes. Light: `#f5f5f5` page, `#2a2a2a` ink, `#6a6a6a` mute, `#c0c0c0`
lines. Dark: `#1a1a1a` page, `#e0e0e0` ink, `#a0a0a0` mute, `#404040`
lines. Dark mode flips them under `.theme-dark` on `<html>`, set by the head
FOUC guard and `theme-toggle.js`. No other colours exist.

## 3. Typography
- `--mono` is the site voice: chrome, labels, dates, the home, list
  pages. 15px / 1.7. The shipped face is Server Mono (Internet Development
  Studio Company, OFL, one weight; bold is synthesised). Berkeley Mono
  (US Graphics Company, commercial, files kept out of the repo; see
  `assets/fonts/berkeley/`) takes over if its files are added. IBM Plex Mono
  remains the fallback and still serves article code blocks' glyph gaps.
- `--sans` (Pretendard subset) is for reading: article bodies at 17px / 1.8.
- Hierarchy comes from weight and boxes, not size. Row labels and page
  headings are one style: 13px bold uppercase, 0.1em tracking. Article titles
  are the one large size (32px sans bold).
- The figlet banner uses system monos (Cascadia, Consolas, Menlo) because the
  Plex Mono subset lacks block and box-drawing glyphs.

## 4. Spacing & layout
`.wrap` is the only container: max-width 760px, 20px side padding. One
breakpoint at 560px, where sheet rows stack label over value and the home's
art drops below the CV brief. The wordmark
is a fixed 9px (51 columns, 287px by 54px), so it fits the narrowest phone.

## 5. Components
- Masthead (`_includes/top-nav.html`, every page): the figlet SEORY0
  wordmark, centred, linking home (named "seory0, home"), then `.topline`,
  the nav (writings, achievements, study, github, mail, `[dark]`/`[light]`)
  centred under it. The nav is `position: sticky` on `--bg`: once the wordmark scrolls
  away it stays at the top of the screen. `scroll-padding-top: 60px` on
  `<html>` keeps anchor jumps clear of its 44px. No rule beneath.
  `study` goes to /study/, a separate repository (SEORY0/study) that shares
  this design and the theme choice (one origin, one localStorage key).
  The six fit every phone from 320px: under 440px the nav steps down to
  11px and may use the full width, under 375px github and mail drop their
  `↗`, under 340px it steps down to 10px.
- External links (new tab, mailto) in the top line, sheet and footer end in
  a small `↗` on the right, set as a CSS `::after` so the underline stops at
  the word. Article prose carries no arrows.
- `.box`: 1px bordered mono chip for dates, tags, the back link. `.soft` for
  secondary chips (tags).
- Home: the name line (`.tagline`, the page's h1, centred), then a
  `.sheet` `<dl>` of two rows with a 72px label column. About: two
  sentences on the work. CV, top-aligned with its label: `.cv-brief` on
  the left (Team, Edu for Soongsil University and KITRI WhiteHat School
  with school and cohort on a muted line, Work for the AI Safety Center
  with the role), then `cv.pdf` opening in a new tab with its ISO date
  (2026-11-25) and size; update both when the PDF changes. No hash, no
  results: those live under Achievements and in the PDF.
- `.home-art`, right of the CV brief: tonal ASCII, 90 columns at 8px
  zoomed to 0.6. One drawing, the cat on a CRT from the owner's own
  photograph (`docs/art/photo-to-ascii.py`), in a light- and a dark-theme
  version copied into the page by `docs/art/sync-home-ascii.py`; the theme
  picks one. Only original drawings go here, never a copy of a commercial
  character. Server Mono has no `^`, so the art never uses it.
- `.sheet`: rows of `label | value` set apart by their padding, no rules.
  The home uses it as a `<dl>` (About, CV); the writing index uses it as an
  `<ol>` (date chip | title, summary, tags) with 120px for the chip.
- Achievements (`/achievements/`, from `_data/achievements.yml`): one
  `.sheet.feats` `<ol>` per year under a bold year heading, newest first in
  the file's order. Each row is a date chip (120px; as precise as the
  record, `YYYY-MM-DD`, `YYYY-MM` or `YYYY`), the result in bold (10ch: a
  placing, or Award, Paper, Talk, CVE) and the entry, with team, division
  or venue on a muted 13px line. Below 560px the chip and result share a
  line and the entry goes under them.
- Article: `.post-head`, `.post-toc` (native details), `.post-content`,
  `.post-back-link` (a `.box`).
- Code: `.code-block-container` built by `code-copy.js`; 1px frame, line
  numbers column, mono label header. Inline code is a 1px outline.
- Footer: the figlet "slant" KERNEL PAN!C mark (pure
  ASCII, renders everywhere), then `© year SEORY0` left and source · atom ·
  sitemap right.

## 6. Motion & interaction
None. Hover is a full inversion (`background: var(--fg); color: var(--bg)`)
on links and buttons. Focus is a 2px outline in `--fg`. No transitions.

## 7. Depth & surface
No divider rules: the top line, sheet rows, page headings, the article head,
the contents and article `h2`s are set apart by space alone, and a markdown
`---` renders as space before the next heading. `1px solid var(--line)` is
kept only where it draws a container: `.box` chips, code blocks, tables,
images, blockquotes and the search input. No fills, no shadows, no blur.

## 8. Accessibility & accepted debt
- The wordmark is `aria-hidden` inside a link named "seory0, home"; the h1
  and the sheet carry the content.
- The chrome, home and 404 are English only (`lang="en"`); articles keep
  their own language on `<html lang>`.
- Ink is 13.2:1 in both themes. Link blue meets AA on the light page
  (#1a0dab, 11.4:1) and the dark one (#8ab4f8, 8.3:1). Mute grey is 5.0:1
  light and 6.7:1 dark.
- Accepted debt: the wordmark depends on a mono having block
  glyphs; on a machine without one it degrades to a slightly gappy wordmark.
