---
name: Echo
description: Send a message into space, receive one from a stranger.
colors:
  blue: "#0066cc"
  blue-hover: "#0071e3"
  link: "#2997ff"
  space: "#000000"
  white: "#ffffff"
  credit: "#f0f0f5"
  soft: "#cccccc"
  placeholder: "#a8a8ad"
  line: "#6e6e73"
  hairline: "#333336"
  field: "#1d1d1f"
  plain-hover: "#48484a"
  error-text: "#ff8a80"
  error-edge: "#ff6961"
  danger: "#b3261e"
  danger-hover: "#c9342b"
typography:
  display:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Hiragino Sans', 'Noto Sans CJK SC', sans-serif"
    fontSize: "clamp(40px, 6.1vw, 88px)"
    fontWeight: 600
    lineHeight: 1.07
    letterSpacing: "-0.022em"
  display-cjk:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Hiragino Sans', 'Noto Sans CJK SC', sans-serif"
    fontSize: "clamp(34px, 5.2vw, 76px)"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0"
  quote:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Hiragino Sans', 'Noto Sans CJK SC', sans-serif"
    fontSize: "clamp(34px, 4.6vw, 66px)"
    fontWeight: 600
    lineHeight: 1.07
    letterSpacing: "-0.022em"
  quote-cjk:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Hiragino Sans', 'Noto Sans CJK SC', sans-serif"
    fontSize: "clamp(34px, 4.6vw, 66px)"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0"
  lead:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Hiragino Sans', 'Noto Sans CJK SC', sans-serif"
    fontSize: "clamp(19px, 1.95vw, 28px)"
    fontWeight: 400
    lineHeight: 1.32
    letterSpacing: "0.196px"
  body:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Hiragino Sans', 'Noto Sans CJK SC', sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.47
    letterSpacing: "-0.374px"
  label:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Hiragino Sans', 'Noto Sans CJK SC', sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.47
    letterSpacing: "-0.12px"
  credit:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Hiragino Sans', 'Noto Sans CJK SC', sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.35
    letterSpacing: "-0.12px"
rounded:
  focus: "4px"
  field-narrow: "28px"
  field: "32px"
  pill: "999px"
spacing:
  field-inset: "8px"
  lead-gap: "18px"
  edge-min: "22px"
  nav-gap: "28px"
  row: "36px"
  form-gap: "40px"
  section-end: "96px"
components:
  cta:
    backgroundColor: "{colors.blue}"
    textColor: "{colors.white}"
    typography: "{typography.body}"
    rounded: "{rounded.pill}"
    padding: "0 26px"
    height: "48px"
  cta-hover:
    backgroundColor: "{colors.blue-hover}"
  cta-disabled:
    backgroundColor: "{colors.hairline}"
    textColor: "{colors.soft}"
  cta-plain:
    backgroundColor: "{colors.hairline}"
    textColor: "{colors.white}"
  cta-plain-hover:
    backgroundColor: "{colors.plain-hover}"
  cta-danger:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.white}"
  cta-danger-hover:
    backgroundColor: "{colors.danger-hover}"
  quiet:
    textColor: "{colors.link}"
    typography: "{typography.label}"
    padding: "0 12px"
    height: "44px"
  message-field:
    backgroundColor: "{colors.field}"
    textColor: "{colors.white}"
    rounded: "{rounded.field}"
    padding: "8px 8px 8px 26px"
    width: "min(680px, 100%)"
  nav:
    textColor: "{colors.white}"
    typography: "{typography.label}"
    height: "52px"
  photo-credit:
    textColor: "{colors.credit}"
    typography: "{typography.credit}"
    width: "30ch"
---

# Design System: Echo

## Overview

**Creative North Star: "The Distance Covered"**

The page is the distance a message covers. Black ground, white words, and real photographs of the places a signal passes, in the order it passes them: the Earth, the Moon, Jupiter, Saturn, Neptune, the Earth as a pale dot, the deep field. Scrolling and sending tell the same journey. The category default, a decorative starfield behind a glowing form, is refused.

The interface stays out of the picture. One short headline, one sentence and at most one main action sit over each photograph. The only containers are the message field and the pills. Reading a stranger's words comes before any effect, so their message is set nearly as large as the headlines, on the same black.

The system must hold with an almost empty sky: a single signal, or none, is a normal state and gets the same composition as a full one.

**Key Characteristics:**
- Black ground, white system type, full-viewport photographs.
- One blue family, kept for interaction.
- Real space photographs, each with its credit, as the only imagery.
- One authored motion, the voyage; everything else is a slow response to scrolling.
- Eight languages in one layout, with Japanese and Chinese set to their own measures.

## Colors

Black, white and a few greys; colour comes from the photographs, and one blue marks interaction.

### Primary
- **Signal Blue** (#0066cc): fill of the main pill, and the text selection background. White on it measures 5.57:1.
- **Signal Blue, hover** (#0071e3): the same pill under the pointer. White on it measures 4.70:1, so no lighter fill may carry white text.
- **Link Blue** (#2997ff): the blue for text on black (6.96:1). Inline links, quiet text buttons, navigation hover, the caret, and the field's focus edge.

### Neutral
- **Space** (#000000): the page, the voyage and every letterboxed photograph. Planet photographs merge into it.
- **White** (#ffffff): headlines, messages, sentences and resting navigation.
- **Credit White** (#f0f0f5): photograph credits.
- **Soft Grey** (#cccccc): secondary sentences, the character count, facts and the footer.
- **Placeholder Grey** (#a8a8ad): placeholders, 7.11:1 on the field.
- **Line Grey** (#6e6e73): the resting edge of the field, scrollbar and separator dots. Never text: it measures 4.14:1 on black.
- **Hairline** (#333336): list and footer rules, disabled and secondary pills. Its hover as a pill is #48484a.
- **Field** (#1d1d1f): the message field and the language menu.

### States
- **Error Text** (#ff8a80) with **Error Edge** (#ff6961): the sentence that replaces the character count when a message is refused, and the edge of the field.
- **Danger** (#b3261e, hover #c9342b): only the second, final press of a deletion on the review page.

### Named Rules
**The Pressable Blue Rule.** Interface blue means "this responds to you": pills, links, focus edge, caret, selection. It never colours a headline, a fact, a border at rest or a decoration. The reverse is not required: navigation, footer and credit links rest in white or grey.

**The 4.5 Rule.** Text over a photograph holds at least 4.5:1 against the brightest pixels behind it. When it does not, lower the brightness of the photograph; do not add a panel or a gradient.

## Typography

**Display, Body and Label Font:** the visitor's system interface face (`system-ui`, then `-apple-system`, "Segoe UI", Roboto, "Hiragino Sans", "Noto Sans CJK SC", sans-serif)

System type is a pinned choice, made for eight languages including Japanese and Chinese: no font file is shipped. Character comes from size, a single heavy weight (600) and tight tracking, not from a distinctive face.

### Hierarchy
- **Display** (600, clamp(40px, 6.1vw, 88px), 1.07, -0.022em): the home headline and the light-time of each place. Balanced wrapping. "My signals" uses a smaller range, clamp(40px, 5vw, 72px).
- **Quote** (600, clamp(34px, 4.6vw, 66px), 1.07, -0.022em): a stranger's message, and the visitor's words during the voyage.
- **Lead** (400, clamp(19px, 1.95vw, 28px), 1.32, 0.196px): the one sentence under a headline. Under a received message it drops to clamp(19px, 1.7vw, 24px), soft grey, at most 34em wide.
- **Body** (400, 17px, 1.47, -0.374px): pills, facts and running text. The message being typed is 21px.
- **Label** (400, 14px, -0.12px): navigation, character count, quiet buttons and footer.
- **Credit** (400, 12px, 1.35, -0.12px): photograph credits only.

### Named Rules
**The Own Measure Rule.** Japanese and Chinese never inherit Latin display settings. Tracking returns to 0; headlines use line height 1.2 and clamp(34px, 5.2vw, 76px) with `word-break: auto-phrase`; a received message, the voyage words and the visitor's own signals use line height 1.3.

**The Message Language Rule.** A message is set in its own language, not the page's. The script sets `lang` on the message element, from the stored language or from the characters, so a Japanese message on a French page still gets Japanese measures.

**The Steady Figures Rule.** Any number that changes in place (count, distance, voyage clock) uses tabular figures.

## Layout

One centered column over full-viewport photographs. Each place is a section of `100svh`, never below 600px, with its copy starting 11svh from the top; the home copy starts at max(96px, 17svh). The received message is vertically centered and its section grows with the text.

- **Content width:** 980px at most, with 22px kept on each side. Navigation, credits and footer share the same edge: max(22px, calc(50vw - 490px)).
- **Alignment:** photographs carry centered copy. The visitor's own signals and the review page are lists, so they align to the start.
- **Field width:** 680px at most, 40px below the lead.
- **Lists:** no cards. Rows are separated by one hairline and 36px above and below.
- **Footer:** the sentence about distances sits alone on the first row; the count, privacy sentence and links share the second, and wrap on narrow screens.
- **Breakpoint:** a single one, at 640px. The "voyage" navigation link leaves, navigation gaps go from 28px to 16px, pill padding from 26px to 20px, the field radius from 32px to 28px, and the planets shrink. Everything else is fluid.
- **Touch and safe areas:** navigation items and quiet buttons are at least 44px high, pills 48px. The bar, footer and Skip button respect safe-area insets.

## Elevation & Depth

Flat. No surface casts a shadow; depth belongs to the photographs. Layers are separated by tone: black, then the field (#1d1d1f), then its line (#6e6e73).

The navigation bar is transparent over a photograph. Once the page has scrolled half a viewport it turns to 80% black with `saturate(180%) blur(20px)`, so its words stay readable over passing images. It is the only translucent surface.

### Shadow Vocabulary
- **Focus halo** (`outline: 2px solid #fff` at 2px, plus `box-shadow: 0 0 0 6px #000`): keyboard focus, visible over any photograph.
- **Field edge** (`0 0 0 1px` in Link Blue on focus, in Error Edge on refusal): thickens the border without moving the layout.
- **Voyage lettering** (`0 2px .5em rgb(0 0 0 / .75), 0 1px .12em rgb(0 0 0 / .6)`): only on words crossing moving photographs.

## Shapes

Two families: rectangles that fill the screen, and pills. Photographs run edge to edge with no radius, frame or border. Everything pressed as a filled control is fully rounded (999px). The message field has a fixed radius (32px, 28px on narrow screens), so it reads as a pill on one line and stays calm when it grows. Icons are inline stroked SVG, 1.6 wide with round ends, in the current text colour.

### Logo
A disc leaving toward the upper right, followed by two echoes of itself: each is the same disc, further back, cut by the one before it. The gaps are equal and the echoes get thinner, so it reads as a world, a departure and a sound that fades.
- **Colour:** white on black, or black on a light page. Never blue, never over a photograph with less than 4.5:1.
- **Files:** `public/favicon.svg` and `favicon.png` use a larger drawing with wider gaps, made to hold at 16px. The app icons (`icon-180`, `icon-192`, `icon-512`) are square and opaque, and the mark stays inside the safe zone of maskable icons. The transparent versions, for light and dark pages, are in `.github/assets`.
- **On the site:** the navigation bar shows the name, not the logo.

### Imagery
- **Source:** real photographs from space missions only. No illustration, rendering, generated image or decorative starfield.
- **Credit:** each photograph shown in the journey carries mission, year and rights holder at the lower start corner, linked to its source record; a licence is linked when there is one. The same photographs reused in the voyage and behind a received message are credited there.
- **Framing:** landscapes cover the viewport. Jupiter and Neptune are shown whole (`contain`), rising from below the copy.
- **Dimming:** Saturn is held at `brightness(.8)` because its headline would fall to 3.08:1; at .8 the worst point is 4.58:1. The pale dot is held at `brightness(.7)` because its credit would fall to 2.60:1; at .7 the worst point is 4.82:1. Measured on the built layouts at 1440 by 900 and 390 by 844; both hold at the 1.07 scale the drift gives a photograph that fills the screen.
- **Deep field:** shown at 36% opacity on black in the last place, and 30% behind a received message.
- **Delivery:** WebP with a 1200px variant and a larger one, chosen by `srcset`; lazy loading except for the first photograph, which is preloaded.
- **Alternative text:** translated for the journey, empty where the picture only sits behind words.

## Components

### Buttons
Quiet, solid pills: one main action per view.
- **Shape:** fully rounded (999px), 48px high, 26px side padding.
- **Main:** Signal Blue with white 17px text. Hover #0071e3; press scales to .95; both change over .15s.
- **Disabled:** #333336 with #cccccc text, no scaling. Used while sending ("Sending…") and during a rate limit, next to a sentence giving the wait.
- **Plain and danger:** review page only. Deletion starts plain grey; the first press turns it red and asks for confirmation, the second deletes.
- **Quiet:** Link Blue 14px text, 44px high, underlined on hover. For reporting and cancelling. Skip is the same control in white 17px.

### Message field
The one container of the page: a dark pill holding the words and the button that releases them.
- **Style:** #1d1d1f, 1px #6e6e73 edge, 8px inset, 26px before the text, 21px input text.
- **Growth:** one line at rest, grows with the message up to 244px, the pill staying at the lower end.
- **Focus:** edge and 1px ring in Link Blue, on the whole field rather than the text area.
- **Error:** edge and ring in #ff6961 with a sentence in #ff8a80, 17px, 12px under the field, announced as an alert. It replaces the character count and says what to do.

### Navigation
A 52px fixed bar: the name at 21px and 600, then text links at 14px, a sound toggle and the native language menu. White at rest, Link Blue on hover. See Elevation & Depth for its scrolled state.

### Place
The signature section: one photograph, one light-time as headline, one sentence, one credit. The last place adds the main pill.

### Received message
The stranger's words as a quote, then where they are now. The distance is the one white, 600 phrase inside a grey sentence. A historical transmission adds the speaker and date, a translation when needed, a sentence saying what it is, and a link to its source.

### Signal row
One of the visitor's own signals: words at clamp(24px, 2.8vw, 36px), the live distance in tabular figures, then grey facts separated by 3px dots.

### Motion
- **The voyage:** the one authored motion. After sending, the visitor's words shrink from full size to nothing in 7.35 seconds (seven places, 1.05 seconds each) while each photograph settles from 1.45 scale to full size and dissolves into the next, with place and light-time below. Skip takes focus at once; Escape also ends it; the page behind is inert.
- **Arrival:** the received message settles in from 94% scale and transparent over .9s, `cubic-bezier(.16, 1, .3, 1)`. It closes the voyage.
- **Drift and rise:** linked to scrolling, where view timelines exist. Photographs go from 1.14 to 1 scale; copy rises 40px from the moment its place enters until it is 28% of the way through the view. Places clip with `overflow: clip`; `hidden` would make each one its own scroller and freeze both effects.
- **Reduced motion:** the voyage, arrival, drift, rise and smooth scrolling are all absent, and the message appears directly. Only short colour and press feedback remains.

### Security policy
The content security policy is a design constraint: styles, scripts, images and fonts come from the site itself. Pages contain no `style` attribute, `<style>` block, inline script or event attribute, and trusted types guard script sinks. The scripts build text with `textContent` and DOM nodes, never HTML strings. Animations and the field's fallback height are set through DOM interfaces. The test suite checks the pages and scripts for these patterns.

## Do's and Don'ts

### Do:
- **Do** keep interface blue (#0066cc, #0071e3, #2997ff) for what responds to the visitor.
- **Do** use a real space photograph with its mission, year, rights holder and source link.
- **Do** measure text over a new photograph at desktop and phone sizes, and lower the photograph's brightness until the worst point holds 4.5:1.
- **Do** set tracking to 0 and line height to 1.2 (headlines) or 1.3 (received messages) for Japanese and Chinese.
- **Do** put every visible word in all eight languages, with the same placeholders.
- **Do** put any new motion behind `prefers-reduced-motion: no-preference`, or its script equivalent, and keep the page complete without it.
- **Do** write styles in the stylesheets and insert text with `textContent`.
- **Do** label historical transmissions, and keep them out of the public count.

### Don't:
- **Don't** use blue for a headline, a fact or a decoration.
- **Don't** add a starfield, illustration, glow or gradient; the photographs are the only imagery.
- **Don't** put copy on a panel or card to rescue its contrast.
- **Don't** set text in #6e6e73: it falls below 4.5:1 on black.
- **Don't** set `overflow: hidden` on a photograph section; use `clip`, or its scroll motion stops.
- **Don't** add a second authored sequence; the voyage is the only one.
- **Don't** use a `style` attribute, a `<style>` block, inline scripts or HTML strings: the security policy or the tests refuse them.
- **Don't** load a font, image or script from another host.
- **Don't** show a distance, date or count that is not computed from real data.
