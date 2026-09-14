# Repository Guidelines

## Project Structure & Module Organization

This Angular workspace contains the documentation application in `src/` and the reusable OLKit library in `projects/olkit/`. Add documentation pages under `src/app/modules/docs/`; keep library components grouped by feature under `projects/olkit/src/lib/` and export public APIs through `projects/olkit/src/public-api.ts`. Static files belong in `src/assets/`; icon catalogue data for the docs pages lives in `projects/olkit/src/lib/icon/registries/<collection>.metadata.ts` (four collections: olkit, solar, mynaui, lucide) and is loaded with `await import()` — the old `src/assets/iconify/<collection>/catalog.json` files are gone. SVG payloads live in `projects/olkit/src/lib/icon/collections/` and are looked up through `projects/olkit/src/lib/icon/registries/`. Build output in `dist/` is generated and should not be edited.

## Build, Test, and Development Commands

- `npm install` installs the locked dependencies from `package-lock.json`.
- `npm start` runs the documentation app locally, normally at `http://localhost:4200`.
- `npm run build` creates a production application build in `dist/olkit-source/`.
- `npm run build:lib` packages the reusable library in `dist/olkit/`.
- `npm test -- --watch=false` runs the Angular/Vitest test target once.
- `npm run build:css` produces the minified library stylesheet.

Run the relevant build before opening a pull request. Do not commit generated `dist/` or `.angular/` cache changes.

## Coding Style & Naming Conventions

Use TypeScript with two-space indentation, single quotes, and Angular standalone components. Prettier is configured with a 100-character print width; run `npx prettier --check <files>` on edited files. Use kebab-case filenames such as `icon.component.ts`, PascalCase classes, camelCase members, and the `ol-` selector prefix for library components. Preserve existing Tailwind utility ordering when editing templates.

## Testing Guidelines

Place focused tests beside library code as `*.spec.ts`; the configured test target discovers files under `projects/olkit/src/`. Test public behavior, state changes, and failure paths rather than implementation details. For documentation UI changes, also verify the affected route in the local app and check the browser console.

## Commit & Pull Request Guidelines

History mainly uses short subjects such as `fix: thêm nhóm Phản hồi`. Prefer an imperative Conventional Commit subject, for example `feat: add icon collection filter`, and keep each commit focused. Pull requests should describe the resulting behavior, list validation commands, and link the related issue. Include screenshots for visible UI changes and call out new assets or compatibility concerns.

## Security & Configuration

Never commit credentials, private keys, or local `.env` files. Keep third-party asset licenses beside copied resources and avoid adding runtime packages when checked-in static data is sufficient.
