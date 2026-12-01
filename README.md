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

For a new Pages project, set `ESTATE_BASE` to the repository path with leading and trailing slashes when building, such as `/new-repository/`. Set `ESTATE_ORIGIN` for the new site origin, and update the repository, branch, portfolio and site details in `src/config.js`. Set the build environment in the corresponding GitHub workflow. No API keys, backend service, subscriptions, or DNS changes are needed for this demonstration.

## Manage the collection

The **Listing management** link in the site footer opens a form-based editor prefilled with the current property and agent records. Apply changes to the in-page draft, copy the JSON and open the GitHub editor for [src/content.json](src/content.json). Review the diff and commit or submit a pull request using your GitHub account. GitHub repository permissions control who can commit or merge changes. The public editor only assembles a draft in memory. It has no permission to write data to GitHub and does not hold credentials. Coordinate edits before replacing the content document.

Upload real or properly licensed WebP assets to [public/media](public/media) before referencing new filenames. The build validates property data and image references. The content file also contains suburb guides. Listing IDs form the public URLs, so keep existing IDs stable. Indicate sold or leased status through each listing’s status field. Editing branding and links happens in [src/config.js](src/config.js), while palette and typography variables are in [src/style.css](src/style.css).

Architectural maps, floor plans and the shared 3D model are illustrative. Mortgage and purchase-cost estimates are educational examples with adjustable assumptions. For a real agency deployment, connect requests to the agency’s chosen booking or contact workflow and review its requirements before collecting personal details.
