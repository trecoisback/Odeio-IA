# Native Power BI Visual Library

Independent monorepo for a family of custom visuals inspired by native Microsoft
Power BI visuals. This repository contains no code or architecture inherited
from another project.

## Scope and trust policy

- Native parity is not declared from control existence alone.
- Proprietary host features and external services are identified explicitly.
- The reference Power BI Desktop version must be recorded before "Tested" status
  can be assigned.
- A visual is "Implemented" only when rendering and real data mapping exist.
- "Tested" requires reproducible execution in Power BI Desktop.

See [the parity inventory](docs/parity-matrix.csv),
[the visual catalog](docs/visual-catalog.md), and
[the implementation phases](docs/roadmap.md).

## Development

```powershell
npm install
npm run test
npm run build
npm start
```

The GitHub Actions workflow runs tests, TypeScript checking, and packaging on
GitHub-hosted runners. It does not install Node.js on your computer. Merge or
push to `main` to see the run under the repository's **Actions** tab. After a
successful run, download the `.pbiviz` package from its **Artifacts** section.

Requirements:

- Power BI Desktop on Windows
- Node.js for local build tooling
- `pbiviz` package installed by npm
- A current Power BI Custom Visuals SDK certificate for `pbiviz start`

## Architecture

- `src/core`: host-independent types and shared primitives
- `src/visuals`: one implementation and configuration contract per visual
- `src/Visual.ts`: Power BI host integration
- `capabilities.json`: fields, data roles and data-view mappings
- `docs`: parity, catalog and test evidence
