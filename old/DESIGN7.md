# CalTidy — Design Specification

This document defines the visual design, component behavior, and copy standards for CalTidy. It has two sections: a **reference section** (what the design is) and an **instructions section** (what Claude Code should do when implementing it).

---

## Part 1: Reference

### 1.1 Brand & Personality

CalTidy is built by a mom, for parents. The tone is warm, direct, and empathetic — not corporate, not cutesy. It acknowledges that parents are busy and manually entering calendar events one at a time is genuinely painful. Every word should feel like it came from a person who has lived this problem.

---

### 1.2 Visual Design Tokens

#### Colors

| Role | Value | Usage |
|---|---|---|
| Primary accent | `#C85A2A` | Buttons, links, active states, highlights |
| Background (page) | `#FDF8F3` | Page background |
| Background (card) | `#FFFFFF` | Card surfaces |
| Background (input) | `#FAF4F0` | Textarea, AI input, paste area |
| Background (hover/preview) | `#FEF6F2` | File preview strip, hover states |
| Background (tag/badge) | `#F0E8E0` | Tags, "Made by a mom" pill |
| Border (default) | `#E0D4CC` | Card borders, input borders |
| Border (drop zone) | `#D4C4B8` | Dashed upload border |
| Border (nav) | `#E8DDD4` | Nav bottom border |
| Border (CTA block) | `#C85A2A` | 2px solid border on extract CTA card |
| Border (file preview) | `#E8C0A8` | File preview strip border |
| Text (primary) | `#2C1810` | Headlines, body, table titles |
| Text (secondary) | `#7A6458` | Subtitles, body copy |
| Text (muted) | `#A89080` | Labels, placeholders, hints |
| Text (tag) | `#8A6858` | Tag text |
| Text (accent) | `#C85A2A` | AI label, eyebrow, count badge text |
| Text (author) | `#5A3828` | Author name strong |
| Text (date cell) | `#8A6858` | Table date column |
| Download button | `#2C6E49` | Green — confirm & download only |
| Edit hint text | `#8A5040` | Italic hint above table |
| Count badge bg | `#FEF0EB` | Events count pill background |
| Count badge border | `#F0C8B0` | Events count pill border |
| Empty cell dash | `#D4C0B4` | "—" in empty location/notes cells |

#### Fonts

| Role | Font | Weight | Size |
|---|---|---|---|
| Brand / logo | Fraunces (serif) | 400 | 17px |
| Hero headline | Fraunces (serif) | 600 | clamp(1.8rem, 4vw, 2.6rem) |
| Results section title | Fraunces (serif) | 600 | 1.25rem |
| All other UI | DM Sans (sans-serif) | 400 / 500 | varies |
| Eyebrow / labels | DM Sans | 500 | 11–12px, uppercase, letter-spacing 0.06em |
| Body / subtitle | DM Sans | 400 | 14px, line-height 1.6 |
| Table body | DM Sans | 400 | 13px |
| Table title cell | DM Sans | 500 | 13px |
| Edit hint | DM Sans | 400 | 12px, italic |

Both fonts load from Google Fonts:
```
https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,400;0,600;1,400&family=DM+Sans:wght@400;500&display=swap
```

#### Spacing & Radius

| Token | Value |
|---|---|
| Card border radius | 16px |
| Inner card / AI card radius | 14px |
| Button radius | 10px |
| Input / textarea radius | 10px |
| Tag / pill radius | 20px |
| Choose file button radius | 8px |
| Drop zone radius | 12px |
| Drop icon box radius | 10px |
| Card border width | 0.5px |
| CTA block border width | 2px (exception — intentional emphasis) |
| Nav / section dividers | 0.5px |
| Page max-width | 700px (main content) |

---

### 1.3 Component Reference

#### Nav
- Left: brand logo — `cal` in Fraunces regular, `tidy` in Fraunces italic `#C85A2A`
- Right: pill badge reading "Made by a mom, for parents" — `#F0E8E0` background, `#A89080` text, 20px border-radius

#### Hero
- Eyebrow: uppercase small label in `#C85A2A` reading "For busy families"
- Headline: "Your kid's schedule, *finally* on your calendar." — Fraunces serif, "finally" in italic `em` span in `#C85A2A`
- Subtitle: "Upload a file, picture, or paste text — we'll pull out every event and build a calendar file you can import anywhere (Google, Apple, etc)." — 14px, `#7A6458`, line-height 1.6
- Author byline: small avatar circle (initials "M", `#E8D5C8` bg) + "Built by **Maya, a twin mom,** for every overwhelmed parent."

#### Testimonials strip
- Sits **below the CTA block**, after the output note — not inside the upload card
- Serves as social proof for users who hesitate before clicking; positioned after the CTA so it doesn't interrupt the upload → action flow
- Horizontally scrollable row of 3 testimonial cards
- Each card: `#FAF7F2` bg, 0.5px `#E0D4CC` border, 14px radius, padding 14px 18px
- Star rating in `#C85A2A`, quote in Lora italic 13.5px `#5C3D26`, author in DM Sans 11.5px muted
- Default testimonials (can be updated):
  - "Saved me 20 minutes every Sunday. I cried a little." — Priya, soccer mom of 3
  - "I just photographed the paper schedule from the coach. Done." — Tom, dance dad
  - "Finally I stop missing games. My kids are very relieved." — Jen, twin mom

#### Tags row
- Horizontal pill row below hero
- Tags: ⚽ Soccer practices, 📚 School calendars, 🎭 Rehearsal schedules, ☀️ Summer camps, ✈️ Travel plans
- Style: `#F0E8E0` bg, `#8A6858` text, `#DDD0C8` border, 20px radius

#### Upload card
- White card, 0.5px `#E0D4CC` border, 16px radius
- Section label: "UPLOAD A FILE" in uppercase muted label style
- Drop zone: 1.5px dashed `#D4C4B8` border; on hover/active → `#C85A2A` border + `#FEF6F2` bg
- Drop zone icon box: `#F5EDE6` bg, `#C85A2A` upload icon
- File preview strip (shown after file selected): `#FEF6F2` bg, `#E8C0A8` border, filename truncated, × remove button
- OR divider between upload and paste sections
- Second section label: "PASTE TEXT"
- Textarea placeholder: "Paste text from an email or type it out…"

#### Extract CTA block
- Distinct card with **2px solid `#C85A2A` border** — the only 2px border in the UI
- White background, 14px radius
- Left: bold heading "Ready to build your calendar?" + supporting line "We'll find every date and turn it into a calendar event."
- Reassurance pills below the subtext: "✓ No account needed" · "✓ Completely free" · "✓ Works with Google & Apple" — muted text, `#C85A2A` checkmark
- Right: primary button — `#C85A2A` background, white text, "Build My Calendar →"
- Button shows spinner + "Building…" while processing
- Output note below the card: "You'll get a .ics file — import into Google Calendar, Apple Calendar, or Outlook in one click." — 12.5px, muted, centered

#### Test event card
- Sits between the upload card and the full results section
- Hidden on load — appears only after "Build My Calendar" is clicked
- Displays a **read-only** preview of the first extracted event (row 1 of the table)
- The row must **mirror row 1 of the events table in real time** — any edit made to that row in the full table below must instantly update the test card. They must never be out of sync.
- No cells in the test card are editable. It is a live preview only, not an input surface.
- Header: "TEST FIRST" eyebrow in `#C85A2A` uppercase + title "Export 1 event to make sure it looks right in your calendar"
- Hint text below title: "We've grabbed your first event — download it, check it looks good, then fix anything in the table below."
- Footer note: "If anything looks wrong, fix it in the table below before downloading."
- Footer button: "Download test event" — white/bordered, not primary style
- Badge: "1 event" pill in top-right of header


- Header row: Fraunces "Extracted Events" + count pill (e.g. "24 events")
- AI editor card above the table
- Table card below

#### AI editor card
- Label: "EDIT WITH AI" in `#C85A2A` uppercase
- Textarea input + "Apply" secondary button side by side
- Apply button: `#F5EDE6` bg, `#D4B8A8` border, `#6B3C28` text

#### Table
- Wrapped in white card with 0.5px `#E0D4CC` border, 14px radius
- **Edit hint banner**: sits between card top and table header — right-aligned, `#FEF6F2` background, `#F0D8C8` bottom border, pencil icon + italic text "Click into any cell to edit directly"
- Columns: checkbox | Date | Title | Time | Location | Notes | delete (×)
- Header row: `#FAF4F0` bg, 11px uppercase muted labels
- Rows: 0.5px `#F0E8E0` dividers, hover → `#FFFAF7`
- Editable cells: dashed outline on hover (`#E0C0A8`)
- Inline edit: `#FEF6F2` bg input with `1px solid #C85A2A` border appears in cell on click
- Empty cells show `—` in `#D4C0B4`
- Checkboxes: `accent-color: #C85A2A`
- Delete button: muted `×`, turns `#C85A2A` on hover
- **Table footer**: `#FAF4F0` bg, left = "N of N selected" count, right = download button

#### Download button
- `#2C6E49` green — intentionally distinct from the terracotta primary
- "Confirm & Download ICS (N)" — count updates live with checkbox selection

---

## Part 2: Instructions for Claude Code

When implementing or modifying CalTidy, follow these rules exactly.

### Colors
- Use `#C85A2A` as the single primary accent. Do not substitute orange, red, or any other warm tone.
- Use `#2C6E49` exclusively for the download/confirm action button. Do not use green anywhere else.
- Do not introduce new colors. Every color used must appear in the token table above.
- Page background is `#FDF8F3` — not white, not beige, not `#f5f5f5`.

### Typography
- Load Fraunces and DM Sans from Google Fonts. Do not substitute system fonts, Inter, Roboto, or any other sans-serif.
- Fraunces is used only for: the brand logo, the hero headline, and the "Extracted Events" section title.
- All other text is DM Sans.
- Section labels (e.g. "UPLOAD A FILE", "PASTE TEXT", "EDIT WITH AI") are always: uppercase, 11px, font-weight 500, letter-spacing 0.06em, color `#A89080` (or `#C85A2A` for the AI label).

### Borders
- All card and input borders are `0.5px`. The only exception is the Extract CTA block, which uses `2px solid #C85A2A`.
- Do not use `1px` borders on cards or containers.
- Drop zone uses `1.5px dashed`.

### Copy — exact wording

| Element | Correct wording | Do not use |
|---|---|---|
| Hero headline | "Your kid's schedule, *finally* on your calendar." ("finally" italicized) | Any extra adverbs e.g. "seamlessly", any other variation |
| Hero subtitle | "Upload a file, picture, or paste text — we'll pull out every event and build a calendar file you can import anywhere (Google, Apple, etc)." | Any other variation |
| Tags | ⚽ Soccer practices · 📚 School calendars · 🎭 Rehearsal schedules · ☀️ Summer camps · ✈️ Travel plans | Any other tags, any other ordering |
| Author byline | "Built by **Maya, a twin mom,** for every overwhelmed parent." | "mom of twins", "Sarah", any mention of "copy-paste" |
| Nav badge | "Made by a mom, for parents" | "Built for parents", "For busy families" (nav badge only) |
| Main CTA button | "Build My Calendar →" | "Extract Events", "Get my calendar file", "Extract", "Submit" |
| CTA block heading | "Ready to build your calendar?" | "Extract your events", "Get started", "Ready to extract?" |
| CTA block subtext | "We'll find every date and turn it into a calendar event." | Any variation |
| Upload drop title | "Drop it here" | "Drag & drop", "Upload a file" |
| Upload drop subtitle | "PDF, screenshot — or a photo of a paper flyer works too" | "Images, PDFs, or text", "Photo, screenshot, or PDF" |
| Upload drop feature callout | "📸 Yes, a photo of a paper flyer works!" (displayed as a pill below the subtitle) | Omitting this callout |
| Paste textarea placeholder | "Paste text from an email or type it out…" | Any mention of "screenshot text" or "screenshot" |
| Edit hint | "Click into any cell to edit directly" | "Click any cell to edit inline", "Editable" |
| Download button | "Confirm & Download ICS (N)" where N = selected count | Any variation without the live count |
| Footer count | "N of N selected" | "N events selected", "N checked" |

### ICS event identity & versioning

Each extracted event must have a stable `UID` generated at extraction time (e.g. a UUID). This UID must:
- Remain the same for the lifetime of that event, even after edits
- Be unique per event across all exports

Each event must also track a `SEQUENCE` integer, starting at `0`:
- Every time any field on that event is edited (title, date, time, location, notes), increment its `SEQUENCE` by 1
- Include the current `SEQUENCE` value in every ICS export for that event
- This allows calendar apps (Google, Apple, Outlook) to treat a re-imported event as an **update** to the existing one rather than a duplicate

This versioning must apply to both the test event download and the bulk download. The `SEQUENCE` counter is internal state — never surfaced in the UI.

### Test event behavior rules
- The test card is **hidden on load** and appears only after "Build My Calendar" is clicked
- The test card always displays row 1 of the events table
- The test card is **read-only** — no cell editing, no interaction except the download button
- The test card must update in real time whenever row 1 of the events table is edited — it is a live mirror, not a static copy
- If the user re-downloads the test event after making edits, the exported ICS must include the incremented `SEQUENCE` so their calendar app replaces the previously imported version
- Do not allow the test card to fall out of sync with row 1 under any circumstance


- The results section (AI editor + table) must be **hidden on load** and only appear after the user clicks "Extract Events" with a file or text present.
- If the user clicks "Extract Events" with no input, flash the drop zone border to `#C85A2A` briefly — do not show an alert or error message.
- The edit hint must be **right-aligned** inside its banner. Do not left-align it or place it below the table.
- The edit hint banner sits **above the table header row**, inside the table card.
- Inline cell editing activates on click. Pressing Enter or clicking away saves. Pressing Escape cancels.
- The download button count and footer "N of N selected" count must update in real time as checkboxes are toggled.
- The select-all checkbox in the table header must reflect true state (checked / unchecked / indeterminate).
- The AI Apply button should show "Applying…" and disable during processing, then restore.

### What to avoid
- Do not use the original dark navy (`#1B2A3B`) or flat beige (`#E8E4DC`) color scheme from the first version.
- Do not use Inter, Roboto, Arial, or system-ui as fonts.
- Do not put the edit hint on the left side or below the table.
- Do not use the phrase "paste screenshot text" or imply users can paste from screenshots.
- Do not use "Get my calendar file" as the CTA label.
- Do not make the download button the same color as the primary accent — it must stay green (`#2C6E49`).
- Do not add gradients, drop shadows, or blur effects anywhere in the UI.
- Do not exceed 700px max-width for the main content column.
