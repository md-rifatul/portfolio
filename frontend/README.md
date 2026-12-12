# Portfolio frontend

Next.js 16 / React 19 portfolio with a matching responsive content dashboard.

## Run locally

Copy `.env.example` to `.env.local`, set your API URL, then run:

```sh
npm ci
npm run dev
```

Run the ASP.NET API separately from `backend/Portfolio.API`. Its configured database must be reachable. Use an isolated database for development tests.

## Manage the homepage

Sign in at `/admin/login` and open **Homepage** (`/admin/homepage`).

- In **Sections & content**, use the arrows to arrange all nine sections in the order you want visitors to read them.
- Expand a section to edit its small heading, main heading, highlighted words and supporting text. New lines in the introduction headline are preserved. Empty introduction/about supporting text uses your profile biography.
- Switch each homepage section on or off.
- Set the display count for projects, experience, education, achievements, articles and skill categories from 0–24. Zero hides that collection.
- Expand **Choose featured items**, select published content, and use the arrows to choose its order.
- Leave the selection empty for automatic ordering. Projects prioritize featured status, then display order; other collections use the API's ordering.
- **Publish changes** saves settings for all visitors. **Discard changes** restores the last save; **Reset** stages defaults until you publish.
- Edit profile, portrait, CV and browser icon under **Profile**. Manage individual content in the relevant sidebar page.
- In **Finishing touches**, set your availability indicator, availability message and the labels for the project and résumé buttons. The résumé button appears when your profile has a CV.

Settings use public `GET /api/settings/homepage` and Admin-authorized `PUT /api/settings/homepage`. PostgreSQL stores settings. Browser storage broadcasts updates between tabs; the API supplies settings for each fresh visitor. Deleted or unpublished selections never fall back to other, unselected content.

## Loading and responsive behavior

The homepage renders with server-fetched content, requests independent collections in parallel, and skips hidden collections. Request-scoped memoization shares profile/settings between metadata and layout. Successful public API responses are cached server-side for 60 seconds by default and refresh in the background; a failed refresh keeps showing the last good data. Admin content changes clear this cache immediately. If the first load meets an unavailable API, the homepage makes up to three automatic recovery attempts. Only selected homepage items are serialized; full article/project bodies stay on detail pages.

The local hero image uses Next.js image optimization with a responsive size and preload. CMS images load lazily with stable dimensions; galleries mount one screenshot at a time and have manual controls. The CV preview loads on demand. System fonts avoid external font requests. Navigation, cards, forms, galleries and the dashboard adapt to phones, tablets and desktops, with reduced-motion support and keyboard focus handling. Scroll reveals run once per element, floating details use lightweight CSS animation, and a reading indicator tracks page progress. Public content remains visible when JavaScript or animation support is unavailable.

Public project and article detail endpoints return 404 for unpublished content, including when a draft slug is known. Network failures have retry states, and contact/API validation errors preserve useful messages.

## Verify

```sh
npm run lint
npx tsc --noEmit
npm test
npm run build
```

The Node-native selection tests require Node.js 22.18 or newer (Node.js 24 is recommended). Backend tests include independent visitor reads and Admin JWT authorization. From the repository root:

```sh
dotnet test backend/Portfolio.Tests
```

## Deploy

Deploy the backend and its `AddHomepageSettings` EF migration before the frontend. The API normally applies migrations on startup; follow your deployment's database migration process when startup migration privileges are restricted. No existing portfolio content is deleted by this migration.

Set `NEXT_PUBLIC_API_URL` to the public API URL and `NEXT_PUBLIC_SITE_URL` to your portfolio domain before building. Set server-only `API_URL` to the backend address reachable from Next.js when it differs from the public URL. Set optional `PUBLIC_API_CACHE_SECONDS` to adjust the public-data cache lifetime (1–3600 seconds). The browser uses a same-origin gateway for API calls; file uploads continue to use `NEXT_PUBLIC_API_URL`. Deploy the backend summary-list endpoints with the frontend. Save a homepage change and verify it in another browser after deployment.
