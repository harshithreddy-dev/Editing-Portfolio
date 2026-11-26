# Build review

## Second edition — 26 November 2026

Rebuilt the visual identity around the owner's request for an elegant Gen Z style and more motion. The portrait appears in the hero (before the headline on mobile); the introduction immediately follows, ahead of all work. Added lilac/chrome styling, a reflective Three.js orbit and asterisk, an actual animated film panel, an editing timeline graphic, pointer depth, coordinated word entrances, FLIP filter transitions and an animated player entrance. The pause control disables the animation engine, smooth scrolling and WebGL, while restoring readable text.

Validation: production build and media manifest checks pass. Mobile Lighthouse against the completed production build scored **100 performance, 100 accessibility, 100 best practices and 100 SEO** (`qa/lighthouse-redesign-mobile.json`). Contrast, accessible labels and console-error checks pass. These are local audit results and can vary by device and host.

Reviewed 1440px desktop and 360px mobile screenshots. Confirmed no horizontal overflow (345px content viewport / 345px page width at the 360px test), full face visibility, portrait-first mobile order, About before Work, smooth Film filtering and All restoration, click-to-play unmuted video (readyState 4), Escape close/focus return, and explicit muted preview playback with active state. The pause control removed the WebGL canvas and restored every animated heading, then resumed correctly. Browser error logs were empty.

Corrections after screenshots: fixed intrinsic image heights, tightened mobile portrait spacing, moved the chrome ring away from the name badge, preserved source video proportions, improved the Doctor Strange focal point, removed the extra floating handwritten-style note because it competed with the ring, and added responsive portrait sizes. A timeline caption contrast issue found by the first audit was corrected before the final audit.

The original source videos, client/review data and contact placeholders remain intact. No client quotes, profiles, metrics or contact values were invented. Real filled testimonial layout still awaits the owner's data.

## First edition baseline

Validated locally on 26 November 2026.

- Production build passes (`npm run build`). All eight edit records and their 32 poster/video assets, the dedicated hero loop, portrait and three testimonial records pass `node scripts/validate.mjs`.
- Desktop (1440px) and mobile (360px) screenshots reviewed in the browser. No horizontal overflow at 360px. Portrait shows the complete face with natural colour.
- Tested Film filtering, the honest Brand empty state, restoration to All, full video playback with sound after a click, Escape dismissal and keyboard focus restoration.
- Player reported unmuted, playing, readyState 4, with the original landscape frame ratio. Gallery previews remain muted and preserve the original frame. Hero uses a proportional crop instead of stretching.
- No production placeholder text or incomplete reviews appear in the rendered page. The dev warning appears only in development. Browser error log was empty.
- Local mobile Lighthouse: performance 100, accessibility 100, best practices 100, SEO 100. Reports live in ignored `qa/lighthouse-mobile.json`. Local scores can vary on deployment and other devices.
- npm dependency audit reports zero vulnerabilities. Originals remain untouched; approximately 1GB of original video was reduced to approximately 49MB of complete web media, including both video formats, previews and posters. Visitors fetch full edits only when opening a player.

## Screenshot critique and corrections

Corrected stretched 3D media, replaced unrepresentative Tony Stark and Wanda posters, sharpened the hero with a separately cropped loop, adjusted the Doctor Strange focal point, simplified the mobile hero, and removed decorative arrows from service rows because they implied actions. Brand remains empty rather than mislabelling the owner's confirmed Film edit.

## Content still awaiting the owner

Real client Instagram URLs and file-to-client credits; the WhatsApp number, email and personal Instagram URL; exact quotes, avatars and optional original-message screenshots for the three client reviews. Lifestyle classification for the fitness-series edit remains provisional. Raw footage and separate caption transcripts were not supplied, so no before/after comparison or invented transcripts are included. Review layout for filled testimonials can be verified with real data once provided.
