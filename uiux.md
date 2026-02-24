# AffMandu UI/UX Handoff (Current State + Redesign Context)

This document is a UI/UX handoff for another AI/designer to redesign the public-facing directory pages.

Goal: improve the visual quality and UX of the site (it currently feels too generic / AI-generated), while preserving the working data model, routing, and core interactions.

## 1. Project Context (Important)

- Project path: `/Users/bhabishya/AffMandu1`
- Frontend stack: React + Vite + React Router
- Data source: Supabase (loaded client-side)
- Global directory data provider: `/Users/bhabishya/AffMandu1/src/context/DirectoryContext.jsx`
- Global styles file: `/Users/bhabishya/AffMandu1/src/styles.css`
- Public layout wrapper: `/Users/bhabishya/AffMandu1/src/components/Layout.jsx`
- SEO is already implemented route-by-route (do not remove)

## 2. Core Data Model Used by the UI

The public pages are built from four main entities:

- `categories`
  - `slug`, `name`, `description`, `accent`, `seoTitle`, `seoDescription`
- `networks`
  - `slug`, `name`, `website`, `description`, `payoutWindow`, `avgApproval`, `supportLevel`, `seoTitle`, `seoDescription`
- `brands`
  - `slug`, `name`, `shortCode`, `location`, `domain`, `networkSlug`, `summary`, `seoTitle`, `seoDescription`
- `programs`
  - `slug`, `name`, `brandSlug`, `categorySlug`, `type` (`network` or `inhouse`), `networkSlug`, `commission`, `payoutModel`, `cookieDays`, `approvalTime`, `epc`, `affiliateLink`, `seoTitle`, `seoDescription`

## 3. How Data Flows (How Pages Work)

Data is loaded in `/Users/bhabishya/AffMandu1/src/context/DirectoryContext.jsx` and exposed via `useDirectory()`.

Available helpers used across pages:

- `getBrand(slug)`
- `getNetwork(slug)`
- `getCategory(slug)`
- `getProgram(slug)`
- `getProgramsByCategory(categorySlug)`
- `getProgramsByBrand(brandSlug)`
- `getProgramsByNetwork(networkSlug)`
- `getFeaturedPrograms()`
- `getCategoryProgramCount(categorySlug)`
- `totals` (`programs`, `networks`, `brands`)

Global loading / error behavior in `/Users/bhabishya/AffMandu1/src/App.jsx`:

- Non-admin routes show skeleton UI via `DirectorySkeleton` while loading.
- Non-admin routes show `DataState` on Supabase load error.

## 4. Shared UI Components (Important for Redesign)

### 4.1 Layout and Navigation
File: `/Users/bhabishya/AffMandu1/src/components/Layout.jsx`

Contains:

- top strip banner (`New 250+ affiliate opportunities tracked weekly`)
- sticky header with brand, nav, and CTA (`Discover Programs` anchor to home page section)
- footer with browse links and company/legal links

Current nav items:

- Home
- Categories
- Networks
- Programs
- About
- Contact

### 4.2 Program Card
File: `/Users/bhabishya/AffMandu1/src/components/ProgramCard.jsx`

Used heavily on:

- Home
- Category page
- Programs page
- Brand page
- Network page
- Program related section
- Search page

Current structure:

- tag (`Network` / `In-House`)
- EPC pill
- program title
- brand row with `BrandLogo`
- 2x2 meta grid (Commission, Payout Type, Cookie, Approval)
- footer row:
  - left link: `Via {Network}` or `Direct with {Brand}`
  - right link: `View Program`

Important UX behavior:

- `Via {Network}` is clickable to internal network page
- `View Program` links to dedicated program page

### 4.3 Network Card
File: `/Users/bhabishya/AffMandu1/src/components/NetworkCard.jsx`

Used on:

- Home (`Affiliate Networks` section)
- Networks page
- Search page (network results)

Current structure:

- logo (`NetworkLogo`)
- network name + hostname
- program count badge
- description text
- stat grid (Payout, Approval)
- support line
- single CTA button (`View Network`)

### 4.4 Category Tile
File: `/Users/bhabishya/AffMandu1/src/components/CategoryTile.jsx`

Used on:

- Home (`Explore By Category`)
- Categories page

Current structure:

- colored label showing program count
- category name
- category description
- top-right arrow icon
- entire tile is clickable

### 4.5 Brand Card (Brands listing page)
File: `/Users/bhabishya/AffMandu1/src/components/BrandCard.jsx`

Current UX optimization already implemented:

- if a brand has only 1 program, the card routes directly to that program page
- otherwise routes to the brand page

This is an important UX decision and should be preserved unless intentionally replaced with something better.

### 4.6 Logos
Files:

- `/Users/bhabishya/AffMandu1/src/components/BrandLogo.jsx`
- `/Users/bhabishya/AffMandu1/src/components/NetworkLogo.jsx`

How it works:

- Uses Brandfetch CDN with client id (`VITE_BRANDFETCH_CLIENT_ID`)
- Brand logo uses `brand.domain`
- Network logo derives domain from `network.website`
- Fallback monogram/initials if image fails

This means redesigned UI can safely assume logos exist *sometimes*, but must handle failures elegantly.

## 5. Current Visual System (Why It Feels “AI-made”)

Global style file: `/Users/bhabishya/AffMandu1/src/styles.css`

Current strengths:

- Consistent spacing and border radius system
- Good readability with Manrope + Sora fonts
- Clean neutral + orange palette
- Mobile responsiveness mostly handled
- Reusable card patterns

Current weaknesses (major redesign opportunities):

- Too many similar rounded cards with the same border/shadow treatment
  - Causes “everything looks the same” effect
- Repeated page pattern (`hero card -> card grids -> card sections`) across almost all routes
  - Good for consistency, but weak for distinct page identity
- Visual hierarchy is often flat
  - Headings, metadata, and CTAs compete instead of clearly ranking
- Dense information shown in plain text rows
  - Especially on detail pages (`Program Context`, `Brand Snapshot`, `Network Snapshot`)
- Limited compositional variety
  - Many sections are just grid cards, no stronger editorial layouts
- CTA styling is over-reused
  - `cta-button`, `inline-link`, `network-visit-button` feel similar and can blur intent
- Page “story” is weak
  - Pages convey data, but not a strong guided flow (scan -> compare -> decide)
- The design language is safe/neutral and lacks signature interactions or standout moments

## 6. Shared Layout / Interaction Patterns Used Across Pages

Common classes and patterns:

- `container`: page width wrapper
- `route-page`: route padding wrapper
- `route-hero`: top hero panel (often same look across pages)
- `route-hero-split`: left text + right media (logo)
- `route-section`: vertical spacing between sections
- `detail-grid`: 2-column detail panels
- `detail-card`: info panel card
- `program-grid`, `network-grid`, `category-grid`, `brand-grid`: standard card grids
- `reveal`: simple rise animation

Responsive behavior (current):

- At smaller breakpoints, most grids collapse to 1 column
- Header wraps and nav moves under logo
- Some one-line text intentionally wraps on mobile (good)

## 7. Page-by-Page UI/UX Structure (Current)

## 7.1 Home Page
File: `/Users/bhabishya/AffMandu1/src/pages/HomePage.jsx`

### What it contains

1. Hero section (`hero-section`)
- Left column (`hero-copy`)
  - eyebrow label
  - H1
  - supporting paragraph
  - search form (programs / brands / networks)
  - quick links (browse categories / jump to featured)
  - totals stats row
- Right column (`hero-panel`)
  - “Trending Right Now” list (top 3 featured programs)
  - each item links to program page
  - footer note about direct in-house brands

2. Networks section
- section heading + short description
- `NetworkCard` grid for all networks

3. Featured Programs section
- section heading + description
- `ProgramCard` grid using `getFeaturedPrograms()`

4. Categories section
- section heading + description
- `CategoryTile` grid

5. CTA band
- short value prop + CTA button to categories

### Data/logic used

- `totals`
- `brands`, `categories`, `networks`
- `getFeaturedPrograms()`
- `getProgramsByNetwork()`
- `getCategoryProgramCount()`
- `getBrand()` and `getNetwork()` to resolve program relations
- search form routes to `/search?q=...`

### Current UX strengths

- Strong functional homepage structure
- Search is prominent and now works
- Good mix of discovery paths (network, program, category)
- Trending panel adds movement and freshness

### Current UX weaknesses

- The hero and subsequent sections feel visually similar in weight
- Too much card-grid repetition after the hero
- The page lacks a distinct visual rhythm or anchor section that feels premium/editorial
- “Trending panel” is useful but visually modest (could be stronger as a signature element)
- CTA band is functional but generic

### Redesign opportunities

- Give Home a stronger editorial hierarchy (hero -> curated highlights -> browse modules)
- Reduce card fatigue by mixing layouts (feature rows, horizontal scrollers, comparison strips)
- Make search feel more intentional (suggestions, mode toggles, popular filters)
- Introduce a stronger “why trust this directory” signal on home

## 7.2 Categories Page (Index)
File: `/Users/bhabishya/AffMandu1/src/pages/CategoriesPage.jsx`

### What it contains

1. Hero panel
- title and one-line supporting copy

2. All Categories section
- `CategoryTile` grid

3. Latest Programs Added section
- title + back to home link
- compact `ProgramCard` grid (latest 6 from `programs`)

### Data/logic used

- `categories`, `programs`
- `getCategoryProgramCount()`
- `getBrand()`, `getNetwork()` for latest program cards

### Current UX strengths

- Simple and easy to understand
- Category tiles are clear and direct
- Latest program section adds recency signal

### Current UX weaknesses

- Category discovery is still mostly a grid of text cards
- Not enough comparative cues between categories (size, monetization style, network density)
- “Latest Programs Added” is useful but can distract from the primary category-selection task

### Redesign opportunities

- Add category-level signals (program count, network ratio, avg payout type mix)
- Use visual grouping or category tags/illustrative motifs
- Consider different layouts for popular categories vs all categories

## 7.3 Category Page (Individual Category)
File: `/Users/bhabishya/AffMandu1/src/pages/CategoryPage.jsx`

### What it contains

1. Hero panel
- back link to categories
- colored category kicker using `category.accent`
- category title + description
- stats row:
  - total programs
  - network listed
  - in-house

2. “Networks Active In This Category” (optional)
- chip links to network pages

3. “Programs Under Networks” (optional)
- `ProgramCard` grid for `type === 'network'`

4. “In-House Brand Programs” (optional)
- `ProgramCard` grid for `type === 'inhouse'`

### Data/logic used

- `getCategory(slug)`
- `getProgramsByCategory(slug)`
- `getNetwork()` and `getBrand()` relationship resolution
- Splits programs into network vs in-house

### Current UX strengths

- Useful distinction between network and in-house programs
- Category accent gives some identity
- Linked networks improve navigation depth

### Current UX weaknesses

- Two program sections can become long and visually repetitive
- Network chip row is minimal and doesn’t communicate quality/context
- Category hero is informative but not very distinctive
- Limited filtering within a category page (no payout model toggle, no sort, no search-in-category)

### Redesign opportunities

- Add in-page filters/tabs (All / Network / In-house)
- Add sorting controls (approval speed, cookie length, EPC)
- Make category header more visual and category-specific
- Upgrade network chip row into richer mini-cards or stacked badges with counts

## 7.4 Networks Page (Index)
File: `/Users/bhabishya/AffMandu1/src/pages/NetworksPage.jsx`

### What it contains

1. Hero panel
- title and one-line description

2. Network grid
- `NetworkCard` for every network

### Data/logic used

- `networks`
- `getProgramsByNetwork(network.slug).length` for counts

### Current UX strengths

- Straightforward and functional
- Network cards contain enough info to compare basic traits
- Program count is visible

### Current UX weaknesses

- The page is mostly “hero + grid”; limited hierarchy beyond that
- Network cards remain text-heavy despite logo and stats
- No sorting/filtering (e.g., by approval speed, payout cadence, number of programs)

### Redesign opportunities

- Add network comparison controls (sort / filter)
- Introduce featured/trusted/popular groups
- Add stronger visuals in cards (brand-like identity, badges, richer data emphasis)

## 7.5 Network Page (Individual Network)
File: `/Users/bhabishya/AffMandu1/src/pages/NetworkPage.jsx`

### What it contains

1. Hero panel (`route-hero-split`)
- back link to all networks
- network name + description
- right-side `NetworkLogo`

2. Detail grid (2 cards)
- `Network Snapshot`
  - payout window
  - avg approval
  - active program count
- `Network Website`
  - website URL
  - external button `Open {Network}`

3. Programs section
- `ProgramCard` grid for all programs under that network
- empty state if none

### Data/logic used

- `getNetwork(slug)`
- `getProgramsByNetwork(slug)`
- `getBrand()` for each program card

### Current UX strengths

- Dedicated page now exists (good navigational depth)
- Network logo placement improved (right side hero)
- Website CTA is more explicit than plain text link
- Programs list directly under network context is useful

### Current UX weaknesses

- Network details area is still fragmented into generic detail cards
- Website card is under-designed relative to importance (external trust / action)
- Programs grid dominates page visually, making top context feel lightweight
- Empty state for no programs is very plain

### Redesign opportunities

- Make network header + summary + CTA feel like a proper profile page
- Add richer network “stats panel” (approval, payout, support, count, maybe tags)
- Add filters for programs under this network
- Make the network website action more premium and aligned with the rest of the hero

## 7.6 Programs Page (Index)
File: `/Users/bhabishya/AffMandu1/src/pages/ProgramsPage.jsx`

### What it contains

1. Hero panel
- title + one-line description
- if `q` query param exists: result count + clear search link

2. Empty state if no matches

3. `Network Programs` section
- `ProgramCard` grid for all filtered network programs

4. `In-House Programs` section
- `ProgramCard` grid for all filtered in-house programs

### Data/logic used

- `useSearchParams()` (`q` filter)
- `programs`
- `getBrand()`, `getNetwork()`
- text filtering on:
  - program name
  - commission
  - payout model
  - brand name/slug
  - network name/slug

### Current UX strengths

- Clear split between network and in-house
- Search-aware results state in hero
- Reuses program cards consistently

### Current UX weaknesses

- No local search field on page itself (filter relies on query param, usually from elsewhere)
- Very long pages when data grows; no sort/pagination/filter controls
- Repeated cards create strong visual fatigue on larger datasets
- Section split is useful, but still basic for serious comparison workflows

### Redesign opportunities

- Add built-in toolbar: search, filter, sort, view mode (grid/list)
- Sticky filter bar for long lists
- Better comparison-friendly layout (table/list hybrid for desktop)
- Visual cues for direct vs network beyond a simple tag

## 7.7 Program Page (Individual Program)
File: `/Users/bhabishya/AffMandu1/src/pages/ProgramPage.jsx`

### What it contains

1. Hero panel (`route-hero-split`)
- back link to brand page
- program name
- short relation sentence (`via network` or `in-house`)
- right-side `BrandLogo`

2. Detail grid (2 cards)
- `Commission Structure`
  - commission
  - payout model
  - cookie window
  - affiliate link availability
- `Program Context`
  - brand (internal link)
  - network (plain text currently, not linked here)
  - category (internal link)

3. Application CTA band (`cta-inline`)
- heading `Ready to apply?`
- guidance text
- CTA button:
  - `Apply Now` if affiliate link exists
  - fallback `Apply via {Network}` or `Open Brand Program`

4. Related programs section (same category)
- compact `ProgramCard` grid (up to 3)

### Data/logic used

- `getProgram(slug)`
- `getBrand()`, `getCategory()`, `getNetwork()`
- `getProgramsByCategory()` for related items
- Brandfetch logo URL for social preview image in SEO (not visual page only)

### Current UX strengths

- Strong practical information density (commission/cookie/payout/context)
- Clear primary CTA (`Apply Now`)
- Related programs helps comparison
- Good fallback behavior if affiliate link is missing

### Current UX weaknesses

- Detail cards feel utilitarian and text-row heavy
- Context card is still a plain list instead of a navigational object
- CTA section text can feel generic and padded compared to the rest of the page
- Page could better support “decision confidence” (proof, pros/cons, notes, fit signals)

### Redesign opportunities

- Build a more premium program header with structured facts near title
- Convert context into rich linked chips/cards (brand, network, category)
- Add “quick decision” panel (who it’s good for / common traffic fit / payout model summary)
- Improve the visual relationship between main program and related alternatives

## 7.8 Brand Page (Individual Brand)
File: `/Users/bhabishya/AffMandu1/src/pages/BrandPage.jsx`

### What it contains

1. Hero panel (`route-hero-split`)
- back link to home
- brand name + summary
- right-side `BrandLogo`
- external button `Visit {Brand}` (if `brand.domain` exists)

2. Detail grid (2 cards)
- `Brand Snapshot`
  - location
  - domain
  - active program count
  - network or in-house status
- second card is conditional:
  - `Network Connection` with text + internal `View {Network}` link
  - OR `Direct Program` note for in-house brands

3. Brand programs section
- `ProgramCard` grid for all programs under the brand

### Data/logic used

- `getBrand(slug)`
- `getNetwork(brand.networkSlug)`
- `getProgramsByBrand(slug)`

### Current UX strengths

- Brand page now uses right-aligned logo and website CTA (much better than text-only)
- Network connection callout is useful and internally linked
- Program list below makes the brand page practical

### Current UX weaknesses

- Hero + detail cards still look like a standard template, not a real brand profile
- Brand Snapshot and Network Connection cards are data boxes, not strong visual modules
- Program list has no grouping/sorting if brand has multiple programs in different categories

### Redesign opportunities

- Make brand page feel like a profile page with stronger identity and layout contrast
- Add category grouping tabs if a brand has multiple program types/categories
- Turn snapshot into badge/metric tiles rather than text rows

## 8. Related Page (Not in the main list but important): Brands Page
File: `/Users/bhabishya/AffMandu1/src/pages/BrandsPage.jsx`

Why it matters:

- It implements a key UX rule: single-program brands deep-link to the program page.
- Any redesign should preserve or improve this reduced-click behavior.

Current UX:

- Functional grid of brand cards
- Better than before due to inline primary program data on single-program brands
- Still visually conservative and card-heavy

## 9. Current UX Behavior That Should Be Preserved (unless intentionally replaced)

These are working improvements and should not be accidentally removed:

- Single-program brands can route directly to the program page (`BrandsPage` logic)
- Program cards link both to network/brand context and program detail
- Network pages are dedicated pages with listed programs below
- Brand/program/network heroes place logos on the right side
- `Apply Now` CTA on dedicated program page (instead of generic affiliate link copy)
- Search redirects to `/search` and supports brand/network/program matching
- Skeleton loading on public pages during Supabase fetch
- Admin pages are hidden from nav/footer and set to `noindex`

## 10. Current UX Problems Summary (High Priority)

This is the short version for a UI/UX AI to attack first:

1. Card fatigue / visual sameness
- Too many similar bordered cards across all routes.

2. Weak page identity
- Home, categories, networks, and detail pages all feel like variants of the same template.

3. Flat hierarchy
- Headings, summaries, stats, and CTAs do not always establish a strong scan order.

4. Comparison UX is underpowered
- Program-heavy pages need stronger filtering, sorting, and alternate list views.

5. Detail pages are data-correct but emotionally flat
- They work, but don’t feel polished or high-confidence.

## 11. What a Better Redesign Should Aim For

The next UI/UX redesign should keep the current functionality but improve the experience along these lines:

- More intentional visual identity per page type
  - Home should feel editorial / discovery-first
  - List pages should feel comparison-friendly
  - Detail pages should feel profile/product-specific
- Better scanability and hierarchy
  - clearer top-level facts
  - chunked information blocks
  - stronger CTA placement
- Less generic card repetition
  - vary module types (panels, strips, lists, tabs, split layouts)
- Better comparison tools on list pages
  - search, sort, filters, maybe grid/list toggle
- Stronger empty states and no-data states
- More polished motion and hover states (subtle but intentional)
- Keep mobile usability strong

## 12. Implementation Boundaries (for future redesign work)

The following can be redesigned without changing Supabase schema:

- Layout structure
- Card layout and styles
- Section ordering and visual grouping
- Filter/search UI (if it uses existing data already loaded)
- Typography, spacing, color system, component visual language
- Responsive layout strategy

The following should be preserved unless explicitly changed:

- Route paths
- Entity relationships (`program -> brand/category/network`)
- Existing clickable behaviors (internal navigation + apply links)
- Admin CRUD expectations / data fields
- SEO metadata setup (`Seo` component per page)

## 13. Source Files to Hand to the UI/UX AI (Priority Order)

If redesigning one page at a time, start here:

1. `/Users/bhabishya/AffMandu1/src/pages/HomePage.jsx`
2. `/Users/bhabishya/AffMandu1/src/components/ProgramCard.jsx`
3. `/Users/bhabishya/AffMandu1/src/components/NetworkCard.jsx`
4. `/Users/bhabishya/AffMandu1/src/pages/ProgramsPage.jsx`
5. `/Users/bhabishya/AffMandu1/src/pages/ProgramPage.jsx`
6. `/Users/bhabishya/AffMandu1/src/pages/NetworksPage.jsx`
7. `/Users/bhabishya/AffMandu1/src/pages/NetworkPage.jsx`
8. `/Users/bhabishya/AffMandu1/src/pages/CategoriesPage.jsx`
9. `/Users/bhabishya/AffMandu1/src/pages/CategoryPage.jsx`
10. `/Users/bhabishya/AffMandu1/src/pages/BrandPage.jsx`
11. `/Users/bhabishya/AffMandu1/src/styles.css`

Also useful context:

- `/Users/bhabishya/AffMandu1/src/context/DirectoryContext.jsx`
- `/Users/bhabishya/AffMandu1/src/components/Layout.jsx`
- `/Users/bhabishya/AffMandu1/src/components/BrandCard.jsx`
- `/Users/bhabishya/AffMandu1/src/components/CategoryTile.jsx`
- `/Users/bhabishya/AffMandu1/src/components/BrandLogo.jsx`
- `/Users/bhabishya/AffMandu1/src/components/NetworkLogo.jsx`

## 14. Practical Redesign Recommendation (Suggested Sequence)

If redesign work is done incrementally, this sequence is safest and highest impact:

1. Redesign `ProgramCard` and `NetworkCard`
- These appear everywhere and immediately improve multiple pages.

2. Redesign Home page layout
- Strongest visible quality upgrade to the product.

3. Redesign Programs page + Program page
- Core comparison and conversion flow.

4. Redesign Networks page + Network page
- Secondary discovery path with strong reuse.

5. Redesign Category pages and Brand page
- Important, but lower leverage than program/network system.

## 15. Final Note for the Next AI

This project already has the backend/data wiring and routing working well. The main issue is not functionality; it is presentation quality, hierarchy, and interaction polish.

Treat this as a UI/UX redesign over a stable product shell.

