# Harshith's portfolio

Vite + vanilla JavaScript. Built in `C:\Portfolio` around ten supplied edits and Harshith's portrait. Static output works on Vercel or Sites. Harshith's portrait and introduction lead into two client stories, then the complete work gallery. Lilac surfaces, chrome forms, serif captions and condensed yellow words define the visual identity.

GSAP/ScrollTrigger handles coordinated entrances, scroll depth, an editorial ribbon and word reveals. The current edition uses a light scan inside the navigation, an unfolding contact-sheet gallery, a horizontal aperture for the player, and an expanding rounded viewport for the breakdown. GSAP Flip animates filtering, while Lenis handles smooth scrolling. Phones show content immediately and load the richer choreography on the first scroll/tap/key intent. Three.js is dynamically loaded only for desktop hero visitors without reduced-motion or data-saving preferences; the remaining chrome sculptures sit behind the portrait and dispose offscreen. No floating edit images or video planes surround the face. A soft ambient lilac/blue glow spans the page without blurring content or video. Visitors can pause decorative motion with the fixed control; this preference lasts for the browser session. System reduced motion is always respected. Touch visitors have explicit muted-preview buttons.

## Run

Requires Node.js 20.19+ or 22.12+.

```powershell
cd C:\Portfolio
npm install
npm run dev
```

Open the Local URL printed by Vite. `npm run build` creates `dist`; `npm run preview` serves that production build. Original videos in the project root are ignored by Git and never shipped. All shipped assets live in `public/media`.

## The supplied edits

| Original | Gallery title | Category |
| --- | --- | --- |
| IRONMAN-FINAL.mp4 | Iron Man | Marvel |
| TonyStark-Final.mp4 | The mind of Tony Stark | Marvel |
| Wanda.mp4 | The Scarlet Witch | Marvel |
| Dr Strange.mp4 | Doctor Strange | Marvel |
| Thor.mp4 | The God of Thunder | Marvel |
| Tony&Banner.mp4 | Stark meets Banner | Marvel |
| 90day-intro-final.mp4 | A new chapter | Lifestyle (provisional) |
| BND x BKU.mp4 | BND × BKU | Film (confirmed by owner) |
| Teju akka.mp4 | Vietnam, day one — Tejaswi Anumole | Lifestyle / creator |
| Poojasannidhi.mp4 | Pooja Sannidhi — a brand story | Brand |

The originals contain landscape, square and portrait exports. Full playback and hover previews preserve their complete frames. Cinematic covers use stills from the originals and native HTML/CSS title typography. The two newly supplied client films have confirmed Instagram credits; older individual client credits are not guessed.

## Add or change edits

For the supplied originals, `npm run media` generates a compressed H.264 MP4, VP9 WebM, selected poster WebP, four-second silent MP4 preview and portrait WebP. It uses bundled FFmpeg; no system install is needed. The script preserves original aspect ratios and limits output within 720 × 1280. Source files remain untouched. Two encodes run at a time with limited threads. Re-running skips existing videos, refreshes posters and preserves custom titles, categories, client credits, URLs and caption paths in `edits.json`.

For a new original, add a record to `titles` in `scripts/prepare-media.mjs` and choose its poster timestamp. Run `npm run media`, then review `public/edits.json` and add confirmed client credits. Or encode new assets independently and append a record directly to `public/edits.json` with `id`, `title`, `category`, `duration` (seconds), `width`, `height`, `poster`, `mp4`, `webm`, `preview`, `client`, `clientUrl`, `original`, and optional `captions` (a local WebVTT path). Add a corresponding filter button if you introduce a new category.

`node scripts/inspect-media.mjs` creates a local contact sheet in ignored `qa/` for poster selection. It is optional and never deployed.

## Cinematic thumbnails (current)

`node scripts/prepare-cinematic-thumbnails.mjs` extracts still images from the original edits into `public/media/cinematic-v1`. It writes 720 × 1280 and 360 × 640 responsive WebP covers, sets `thumbnailStyle` to `cinematic`, and records `coverTitle` and `coverAccent` in `public/edits.json`. It never writes or re-encodes video. The actual frame poster remains in `poster` for the full player. The small colour treatment and title overlay apply to cover images only; title overlays disappear during a preview and video has no filter. New selections/timestamps and crop focal points live in this script. The main media-preparation script preserves cover metadata.

## Earlier comic artwork (retained)

The earlier eight illustrated comic covers remain in `public/media/comic-v1` as an alternate asset set. The live gallery now uses the cinematic set. Each earlier illustration has 720 × 1280 and 360 × 640 WebP versions. `thumbnail` / `thumbnailSmall` in `public/edits.json` control the gallery asset choice; `poster` retains the real frame used by the full player.

Artwork was created with the built-in ImageGen tool. Final prompts are recorded in `docs/comic-thumbnail-prompts.json`. The two armor concepts were replaced with calm illustrated character portraits after generation was blocked; no blocked output is used. `scripts/import-comic-thumbnails.mjs` imports a JSON array of `{ "id": "edit-id", "source": "absolute-image-path" }` and writes responsive covers without reading or encoding videos. It is an optional local import utility; the generated assets are already included.

## Client Instagram pages

The Clients section pairs Tejaswi Anumole (`@tejaswi_anumole`) and Pooja Sannidhi (`@poojasannidhi_`) with the films confirmed by the owner. Canonical Instagram links omit tracking parameters. No account statistics, profile photos or live embeds are invented or loaded.

`node scripts/prepare-client-media.mjs` prepares just these two films, preserving the original 4K files. Playback uses Full HD H.264 at the original 60fps. Pooja Sannidhi has an MP4 and WebM; the longer Tejaswi film uses fMP4 HLS segments copied from its Full HD encode without further compression. HLS support loads only after opening that film, uses native playback on Safari and a lazy HLS.js light bundle elsewhere. Closing the player destroys the stream and cancels pending playback. Every public asset is below 25 MiB. Ignored local masters remain in `qa/client-stills`.

## Testimonials

`public/testimonials.json` retains exactly three records: two supplied client identities and one unfilled client slot. Client stories require a real `name`, `channel`, HTTPS `channelUrl` and matching `videoRef`. Actual quotes remain `null`. The requested sample wording lives separately in `sampleQuote` with `quoteStatus: "sample"`; the published page explicitly labels each as a sample and as not client feedback.

When an actual testimonial is supplied, copy it exactly into `quote` and set `quoteStatus: "verified"`. This replaces the sample treatment with the real quote and its attribution. Optional `result` and local `screenshot` appear only for verified feedback. Never add invented results or commit private screenshots without permission. Unfilled client identities stay hidden, and production never displays placeholder tokens or development warnings. The stories use editorial video pairings, with no carousel or star ratings.

## Contact

Fill `public/site-config.json`:

```json
{
  "whatsapp": "{{WHATSAPP_NUMBER}}",
  "email": "{{EMAIL}}",
  "instagram": "{{INSTAGRAM}}"
}
```

Use the international WhatsApp number including country code, an email address, and a full HTTPS Instagram URL. Until supplied, WhatsApp links are marked unavailable and point visitors to the contact section; empty email/Instagram links are omitted. No invented contact details are used.

## Accessibility and motion

Keyboard focus, skip link, labelled native video controls, accessible filter state, modal focus restoration and Escape dismissal are included. Previews are always muted. Sound only starts after clicking an edit. Videos are lazy-loaded using IntersectionObserver. The hero stops while the modal is open or the page is hidden, and disposes WebGL resources when offscreen. Reduced motion and the pause control disable decorative animation, the smooth-scroll engine and hover autoplay; explicitly requested muted previews remain available. The animated caption timeline only runs while visible. To add closed captions, supply a real WebVTT transcript using each edit's `captions` field. No transcript was supplied; existing burned-in editorial captions remain in the videos.

## Deploy to Vercel

Import the project into Vercel, select Vite, set Build Command to `npm run build`, and Output Directory to `dist`. No environment variables or backend are needed. `vercel.json` includes these settings and asset caching. Commit processed media under `public/media`, not the large originals. Fill real contact data and review any client credits before sharing a public URL.

Sites hosting metadata is in `.openai/hosting.json`; it does not affect Vercel. The Sites preview is owner-private by default.

## Design and validation

See `DESIGN.md` for the plan, wireframes and self-review. Local Lighthouse reports and media inspection artifacts are kept in ignored `qa/`. Run Lighthouse against a fresh production build rather than the Vite development server. Scores vary by device and hosting. See `QA.md` for the completed checks and known content gaps.
