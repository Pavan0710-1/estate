# ESTATE

ESTATE is an independent Sydney real estate demonstration designed and developed by [PAVANP](https://pavanp.me). Listings, agents, addresses, prices and inspection times are fictional. Architectural imagery was generated for this project and illustrates the listings. Sample forms run in the browser without submitting information. Favourites, comparisons and recently viewed listings are stored on the current device.

## Develop and test

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Vite prints the development address. Open its `/estate/` path. Playwright runs the production build at port 4173 with desktop and mobile Chromium. Set `ESTATE_CHROMIUM` to use an existing Chromium binary. The build produces static HTML for public routes, page metadata, a sitemap, optimised image assets, and a fallback page in `dist/`.

## Publish with GitHub Pages

In this repository, open [Settings → Pages](https://github.com/Pavan0710-1/estate/settings/pages) and select **GitHub Actions** as the source if it has not already been enabled. Enable Actions in the repository if needed. The [Build and publish ESTATE](https://github.com/Pavan0710-1/estate/actions/workflows/pages.yml) workflow tests and builds pull requests. A push to `main` or a manual run from `main` builds, tests, and deploys to Pages. The intended site address is [pavan0710-1.github.io/estate](https://pavan0710-1.github.io/estate/). Pages requires a repository plan and visibility that support GitHub Pages.

The publishing workflow reads the domain and path from GitHub Pages before building. For a custom subdomain, save it under **Settings → Pages → Custom domain**, then add a CNAME at the DNS provider pointing that subdomain to the account’s `github.io` hostname. When GitHub's DNS check passes, rerun the workflow from `main` and enable **Enforce HTTPS** when available. For a manual build, set `ESTATE_BASE` to the hosting path with leading and trailing slashes (or `/` for the root) and `ESTATE_ORIGIN` to the site origin. No API keys, backend service, or subscriptions are needed.

## Manage the collection

The **Listing management** link in the site footer opens a form-based editor prefilled with the current property and agent records. Apply changes to the in-page draft, copy the JSON and open the GitHub editor for [src/content.json](src/content.json). Review the diff and commit or submit a pull request using your GitHub account. GitHub repository permissions control who can commit or merge changes. The public editor only assembles a draft in memory. It has no permission to write data to GitHub and does not hold credentials. Coordinate edits before replacing the content document.

Upload real or properly licensed WebP assets to [public/media](public/media) before referencing new filenames. The build validates property data and image references. The content file also contains suburb guides. Listing IDs form the public URLs, so keep existing IDs stable. Indicate sold or leased status through each listing’s status field. Editing branding and links happens in [src/config.js](src/config.js), while palette and typography variables are in [src/style.css](src/style.css).

Architectural maps, floor plans and the shared 3D model are illustrative. Mortgage and purchase-cost estimates are educational examples with adjustable assumptions. For a real agency deployment, connect requests to the agency’s chosen booking or contact workflow and review its requirements before collecting personal details.

## Architectural experiences

The homepage builds the cinematic journey from prerendered HTML and responsive WebP photography. On larger screens with motion enabled, it loads the original Three.js pavilion when the browser has spare time. The photograph remains the default on touch devices, with reduced motion, or when data saver is enabled. Visitors can opt into the model.

**Explore the Residence** and **Make It Yours** share the same procedural model. Building geometry and renderer behaviour live in `src/architecture.js`. The measured room definitions, photo references, and material choices live in `src/residence-data.js`. Room controls and the two measured diagrams use these same definitions. The pavilion is a conceptual study for the fictional Sandstone House, and the room-to-room tours use ordinary reference photographs. There are no external model, image-generation, recommendation, or mapping services in the runtime.

The interactive map is an original schematic of Sydney. Listing coordinates indicate neighbourhoods, and the amenity links open OpenStreetMap search. Neighbourhood pages link to official school and transport resources.

## Content and calculation notes

Property records in `src/content.json` contain prices in AUD, bedrooms, bathrooms, parking, indicative floor area (`area` in square metres), optional land size (`land`), architectural style, lifestyle tags, material descriptions, gallery filenames, agent IDs, inspection slots, and map percentages. The optional `layout` selects an editorial layout. The management draft editor preserves existing content fields when updating a record. The build validates listing metadata and image references. Agency links, hosting defaults, and flagship asset references live in `src/config.js`. The prerendered pages generate route-specific metadata and a sitemap.

The finder applies hard filters before sorting on declared preferences. It stores only the property brief in the current browser. The mortgage calculator uses equal instalments, a constant nominal annual interest rate, and the selected payment frequency (12, 26, or 52 instalments per year). Inspection requests are reviewed and confirmed in the current page. The site sends no requests to an agency and stores no inspection questions.
