# Build review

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
