# Vespera Objects — Mobile Breakpoint E-Commerce Product Catalogue

Production-ready mobile-first e-commerce product catalogue built with **Vite + React 19 + TypeScript + Tailwind CSS v4**, engineered to handle **15,000 indexed product records** with `performance.now()` timing instrumentation, touch-vs-hover interaction media queries, strict input validation, and least-privilege container/CI packaging.

---

## One-Command Execution & Packaging

### Local Verification & Production Build
Run typechecking, the 19-test Vitest suite, the 15,000-record benchmark, and the production build in one command:

```bash
npm ci && npm test -- --run && npm run build
```

Or run the complete verification pipeline (lint + tests + benchmark + build):

```bash
npm run verify
```

Start the hardened production server on port `3000`:

```bash
npm start
```

### Containerized Production Run (Least-Privilege)
Build and launch with a non-root user (`10001:10001`), read-only root filesystem, explicit `/tmp` tmpfs mount, `no-new-privileges`, and dropped Linux capabilities:

```bash
docker compose up --build
```

---

## Mobile-First Breakpoint & Touch/Hover Design Notes

### Progressive Breakpoint Architecture (`src/index.css`, `src/lib/breakpoints.ts`)
| Breakpoint | Viewport | Grid Columns | Navigation & Filter Pattern | Minimum Tap Target |
| :--- | :--- | :--- | :--- | :--- |
| Base (`xs-320`) | `>= 320px` | 1 column | Sticky `56px` header (`<= 15%` viewport cap), horizontal touch-snap category strip, slide-up filter bottom sheet | `44px × 44px` |
| Large Mobile (`sm-480`) | `>= 480px` | 2 columns | Dual-column compact cards, horizontal touch-snap category strip, bottom sheet filter drawer | `44px × 44px` |
| Tablet (`md-768`) | `>= 768px` | 3 columns | Top nav links revealed, touch-snap category strip, bottom sheet filter drawer | `44px × 44px` |
| Desktop (`lg-1024`) | `>= 1024px` | 3 columns | Persistent `280px` inline filter rail alongside product grid | `44px × 44px` |
| Wide Studio (`xl-1280`) | `>= 1280px` | 4 columns | Full `1440px` max-width storefront with persistent `280px` filter rail | `44px × 44px` |

### Touch-Gesture vs. Fine-Hover Adaptations
- **Coarse Touch Displays (`@media (hover: none) and (pointer: coarse)`)**:
  - Suppresses `:hover` card lift and shadow expansion so tapped cards never get stuck in a persistent hover state on iOS/Android.
  - Applies immediate tactile `:active` press feedback (`scale(0.985)` on cards, `scale(0.97)` on buttons).
  - Horizontal category bar enforces `scroll-snap-type: x mandatory` and `scroll-snap-align: start` with `-webkit-overflow-scrolling: touch`.
- **Fine Pointer + Hover Displays (`@media (hover: hover) and (pointer: fine)`)**:
  - Enables `translateY(-2px)` card elevation and soft shadow expansion settling in `180ms` (`cubic-bezier(0.16, 1, 0.3, 1)`).
- **Motion Safety**: Honors `@media (prefers-reduced-motion: reduce)` by disabling smooth scrolling and transition transforms.

---

## Externalized Settings (`.env.example`)
All runtime and catalogue scale parameters are externalized outside source code and validated at load time in `src/config/appConfig.ts`:

| Variable | Default | Validated Bounds | Purpose |
| :--- | :--- | :--- | :--- |
| `VITE_APP_NAME` | `Vespera Objects` | `1..80` chars, no CR/LF/HTML | Brand name rendered in header & footer |
| `VITE_CATALOG_RECORD_COUNT` | `15000` | `1..50000` integer | Number of indexed products generated |
| `VITE_DEFAULT_PAGE_SIZE` | `24` | `4..VITE_MAX_PAGE_SIZE` | Initial items per page |
| `VITE_MAX_PAGE_SIZE` | `96` | `4..100` integer | Upper bound for user-selected page size |
| `PORT` | `3000` | `1..65535` integer | Dev/production HTTP listening port |
| `HOST` | `0.0.0.0` | Hostname / IP pattern | Bind address for Express server |

---

## Security Controls & Hardening

1. **Zero Hardcoded Secrets & Safe DOM Rendering**:
   - No API keys, tokens, or passwords exist in source files, `.env.example`, or container configs.
   - Zero raw HTML sinks (`dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `document.write`) across client and server code; CI verifies this on every push.
   - Express production server sets `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy`, and a strict `Content-Security-Policy`, and disables `x-powered-by`.
2. **Strict Input Validation & Bounded Fields (`src/lib/security.ts`)**:
   - Rejects CR (`\r`), LF (`\n`), NUL (`\0`), and ASCII control characters (`\u0000-\u001F`, `\u007F`).
   - Rejects HTML angle brackets (`<`, `>`) and disallowed URI schemes (`javascript:`, `vbscript:`, `data:text/html`).
   - Enforces strict bounds on search length (`<= 100`), page index (`1..totalPages`), page size (`4..96`), price filters (`0..1,000,000` with `min <= max`), record count (`1..50,000`), and bag quantity (`1..99`).
   - `ErrorBoundary` isolates unexpected UI faults without exposing stack traces or internal paths.
3. **Least-Privilege Runtime & CI**:
   - `Dockerfile` runs as unprivileged `USER 10001:10001` on `node:22-alpine`.
   - `docker-compose.yml` enforces `read_only: true`, `tmpfs: /tmp:rw,noexec,nosuid,size=64m`, `security_opt: [no-new-privileges:true]`, and `cap_drop: [ALL]`.
   - `.github/workflows/ci.yml` restricts GitHub Actions token scope to `permissions: { contents: read }` and runs static security scans, `tsc --noEmit`, Vitest, benchmark verification, and `npm run build` on every push.

---

## Measured Execution Benchmarks (`performance.now()`)

Measured via `npm run benchmark` (`tsx scripts/benchmark.ts`), `npm test -- --run`, and `npm run build`:

| Operation | Dataset / Scope | Measured Time |
| :--- | :--- | :--- |
| Catalogue Record Generation | `15,000` product objects + precomputed search index | `87.71 ms` |
| Default Query (Page 1, Featured) | `15,000` records -> `24` items | `1.72 ms` (`1.55 ms` filter, `0.02 ms` slice) |
| Filtered & Sorted Query | Search `"aluminum lamp"`, Category `Lighting`, In-Stock, `$100–$600`, Sort `price-asc` (`67` matches) | `3.29 ms` (`3.25 ms` filter+sort, `0.01 ms` slice) |
| Deep Sorted Pagination | `15,000` records sorted `rating-desc`, Page `250` of `625` | `10.74 ms` (`10.71 ms` filter+sort, `0.01 ms` slice) |
| Vitest Suite | `4` test files, `19` normal & edge-case tests (`jsdom`) | `5.74 s` |
| Production Build | Vite client bundle + `esbuild` `server.ts` -> `dist/server.mjs` | `495 ms` (client) + `6 ms` (server) |

---

## Report: Trade-offs, Limits, and What to Improve Next

### Key Architectural Trade-offs
1. **Client-Side Pre-Indexed Array vs. Server-Side Database**: Generating `15,000` records deterministically in memory with a flat lowercase `searchIndex` delivers ~2–11 ms query latency without network round-trips or database provisioning overhead. The trade-off is an ~88 ms initial startup compute cost and holding ~15,000 objects in browser heap memory.
2. **Paginated DOM Grids vs. Windowed Virtual Scrolling**: Rendering `12–96` cards per page keeps DOM node counts small (~1,000 DOM nodes max) and preserves native browser scroll restoration, keyboard tab order, and CSS Grid breakpoint responsiveness (`320px` to `1280px+`) without virtualizer layout-measurement jitter.
3. **Pure CSS Media Queries for Touch vs. Hover**: Using `@media (hover: none) and (pointer: coarse)` alongside `@media (hover: hover) and (pointer: fine)` eliminates sticky hover states at the browser engine level with zero JS event-listener overhead.

### Current Limits
- **Scale Ceiling**: Linear `O(N)` scan + `Array.prototype.sort` stays under `15 ms` at `15,000` records (`50,000` max enforced bound), but scaling beyond `100,000+` records on low-end mobile CPUs would introduce noticeable main-thread jank without an inverted index or Web Worker.
- **Volatile Cart & Catalogue State**: Cart contents and filter state reside in React memory rather than a persistent database or URL query sync, so a full page reload resets the bag.
- **Media Diversity Across 15,000 SKUs**: Five primary categories map to generated studio photographs while secondary categories (`Textiles`, `Storage`, `Workspace`) render deterministic inline architectural SVG cards to stay within image-asset budgets and prevent broken external URLs.

### What to Improve Next
1. **Web Worker + Inverted Index**: Offload indexing and multi-facet filtering onto a dedicated Web Worker with trigram/inverted category bitsets to keep `100,000+` record queries off the UI thread.
2. **URL Query-Parameter State Sync**: Persist validated `category`, `sort`, `page`, and `search` parameters in `URLSearchParams` so shared links restore exact filtered views safely.
3. **End-to-End Viewport & Touch Playwright Suite**: Add headless Chromium matrix tests verifying computed `getBoundingClientRect()` tap target dimensions (`>= 44px`) and visual regressions across `320px`, `480px`, `768px`, `1024px`, and `1280px` viewports in CI.
