# Build review

## Feedback cleanup and Tejaswi thumbnail — 26 November 2026

Removed the illustrative testimonial blocks, their sample labels and replacement notices. Pending client feedback now renders no review block or placeholder copy; actual verified quotes remain supported. Client identities, descriptions, Instagram links and videos remain visible. Tejaswi's client and gallery thumbnail now uses the full portrait frame at 9.5 seconds, with a new asset filename to avoid stale image caches. Full playback media and posters were not changed.

Production build, media validation and JavaScript syntax checks passed. Local browser confirmed two client stories, zero feedback blocks, no removed sample wording, the new 9.5-second thumbnail path, no horizontal overflow and no browser errors.

## Client stories — 26 November 2026

Added the owner's two new films and their supplied Instagram accounts: Tejaswi Anumole / `Teju akka.mp4` (Lifestyle) and Pooja Sannidhi / `Poojasannidhi.mp4` (Brand). A separate Clients section precedes the complete ten-edit gallery. Each client has a linked identity, a playable film and a review area. The requested example testimonials are explicitly labelled as sample wording and not client feedback. Actual `quote` fields remain null; the third unfilled client record remains hidden. Instagram profile fetching was unavailable, so no avatars, account statistics or further profile details were inferred.

Both new 4K originals were read only. Full HD H.264 playback preserves 1080 × 1920 proportions and the original 60fps. Tejaswi's longer film uses HLS fMP4 segments copied from its encode without further compression; the HLS bundle is lazy, and closing the player destroys streaming resources. Pooja Sannidhi uses an MP4 with a WebM alternative. All public files are below 25 MiB. Existing 33 source/prepared video hashes match the prior baseline.

Reviewed the client pairings at desktop, 619px and 360px. No horizontal overflow. Both videos played with 1080 × 1920 dimensions and no CSS filter; Tejaswi reached readyState 4 across multiple segments. Tested Escape close, focus return, Brand filtering to Pooja Sannidhi, All restoration, canonical Instagram URLs, visible sample disclaimers and absence of placeholder tokens. Browser error logs were empty.

Production build, syntax and media/manifest validation pass. Enlarged the new gallery credit tap targets after the first audit. Restricted deferred phone choreography to actual pointer, touch, wheel and keyboard intent. Final local mobile Lighthouse: **99 performance, 100 accessibility, 100 best practices, 100 SEO**, with **80ms total blocking time** (`qa/lighthouse-clients-final-mobile.json`). Scores vary by device and host.

## Cinematic glow edition — 26 November 2026

Replaced the active comic covers with 16 responsive WebP still assets extracted from the original edits, with deliberate 9:16 focal crops and native serif/condensed poster typography. Removed both floating edit images and the WebGL video plane from the portrait. The hero contains one portrait image, no floating edit elements and no hero video; remaining chrome sculptures render behind the photo. Added low-opacity lilac/cobalt ambient light and soft edge glows without filtering video.

New motion: five-blade editing shutters for deliberate section navigation, an unfolding contact-sheet entrance, a horizontal aperture for the native player, and a rounded viewport expansion for the breakdown. Shutters release their compositing layers after use. Phone visitors get immediate content and lightweight caption entrances, then the full choreography initializes on scroll/tap/key intent. System reduced motion and the pause control keep the content readable and navigation usable.

Final production build and asset checks pass. Local mobile Lighthouse: **100 performance, 100 accessibility, 100 best practices, 100 SEO**, with **20ms total blocking time** (`qa/lighthouse-cinematic-mobile.json`). Initial eager choreography setup was revised after a slower audit; the final run uses the completed production bundle. Scores can vary by device and hosting.

Reviewed desktop and 360px mobile screenshots. Confirmed full face visibility, no edit frames around the face, no horizontal overflow, shutter completion/hidden state, correct 100px mobile section offset, rapid Film → All filter recovery (all eight cards opacity 1 and fully unclipped), pause/resume, and native video playback through the aperture. Player reported readyState 4, unmuted and playing, with CSS `filter: none` and the unchanged MP4 URL. Browser error logs were empty.

SHA-256 comparison confirmed all **33 original/processed/preview/hero video files remain byte-identical** to before this update. Only still images, metadata, styling and interaction code changed.

## Comic thumbnail update — 26 November 2026

Added eight separate comic illustrations, generated with the built-in ImageGen tool. Each ships as 720 × 1280 and 360 × 640 WebP covers in `public/media/comic-v1`, with responsive selection. Prompts are recorded in `docs/comic-thumbnail-prompts.json`. A clean character portrait was used for each of the two armor concepts after the generator rejected those concepts. Original frame posters remain available to the player.

All **33 MP4/WebM files** (originals, compressed versions, muted previews and hero loop) have the same SHA-256 hashes as before this update. No video encodes or filters were applied. Full playback still loads `/media/iron-man.mp4`, retains `/media/iron-man.webp` as its real frame poster and reports CSS `filter: none`; playback was observed unmuted with readyState 4. This preserves existing playback quality exactly.

Reviewed the illustrated gallery at desktop and 360px mobile, confirmed all eight covers load, and confirmed no mobile horizontal overflow (345px page / 345px viewport). Production build and asset checks pass. Local mobile Lighthouse on the final build: **96 performance, 100 accessibility, 100 best practices, 100 SEO** (`qa/lighthouse-comic-mobile.json`). Browser error log was empty. Local scores can vary by device and host.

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

Real client Instagram URLs and file-to-client credits; email and personal Instagram URL; exact quotes, avatars and optional original-message screenshots for the three client reviews. WhatsApp is configured to the owner's supplied number. Lifestyle classification for the fitness-series edit remains provisional. Raw footage and separate caption transcripts were not supplied, so no before/after comparison or invented transcripts are included. Review layout for filled testimonials can be verified with real data once provided.
## Studio graphics and scrolling refinement

Validated on 26 November 2026. Added a responsive service illustration with four selectable states, a gallery timeline ruler, portrait orbit lines, and caption-word transitions. Removed the loose hero underline and moved page progress into the header. Lenis now owns smoothing without native smooth-scroll competition; anchor offsets account for the header once. A queued first phone anchor continues correctly when the deferred motion engine finishes loading.

Reviewed 1440px, 619px and 360px layouts; no horizontal overflow. Tested service selection by click/focus, Film filtering, full video playback, Pause/Resume, and service selection with motion paused. Verified the fresh 360px first-tap work destination at 97px below the top with the header ending at 75px. Production renders no placeholder content. Browser error logs were empty.

Production build, JavaScript syntax and asset checks pass. Mobile Lighthouse scored 100 performance, 100 accessibility, 100 best practices and 100 SEO with 20ms total blocking time (`qa/lighthouse-studio-mobile.json`); the final follow-up only corrected first-tap navigation and removed unused curtain CSS. SHA-256 comparison confirmed all 33 original and prepared video files remain unchanged. Full-player CSS filter is `none` and its source dimensions/aspect ratio remain intact.
