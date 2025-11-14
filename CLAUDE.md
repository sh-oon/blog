# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Yarn Berry (v4) workspace-based monorepo boilerplate called "bomb-boilerplate" (currently named `pochita-blog`). It's designed to be a reusable template for TypeScript/Next.js projects with centralized tooling via Turbo and Biome.

**Current state**: This appears to be a fresh clone/initialization where the setup script hasn't been run yet (all files are staged in git). The default organization name `@pochita-blog` should be replaced with the actual organization name via `yarn setup`.

## Monorepo Structure

### Workspaces
- `apps/web` - Next.js 15 application with Turbopack and Tailwind CSS 4
- `packages/ui-components` (aliased as `@pochita-blog/ui-components`) - Shared React UI component library
- `packages/utils` (aliased as `@pochita-blog/utils`) - Shared utility functions
- `packages/tsconfig` (aliased as `@pochita-blog/tsconfig`) - Shared TypeScript configurations

### Package References
All internal packages use `workspace:*` protocol. When importing:
- UI components: `import { Button } from '@pochita-blog/ui-components'`
- Utils: `import { formatDate, debounce } from '@pochita-blog/utils'`
- TSConfig: Extended via `"extends": "@pochita-blog/tsconfig/nextjs.json"`

## Development Commands

### Root-level commands (run from repository root)
```bash
# First-time setup: Set organization name (replaces @pochita-blog with @yourorg)
yarn setup

# Development
yarn dev              # Start all apps in dev mode (turbo)
yarn build            # Build all packages and apps (turbo)

# Linting & Formatting
yarn lint             # Check all files with Biome
yarn lint:fix         # Auto-fix issues (includes --unsafe flag)
yarn format           # Format all files with Biome
yarn type-check       # Run TypeScript checks across workspace (turbo)
```

### Workspace-specific commands
```bash
# Target specific workspace
yarn workspace @pochita-blog/web dev
yarn workspace @pochita-blog/ui-components build

# Or run from package directory
cd apps/web && yarn dev
cd packages/ui && yarn build
```

### Next.js app (apps/web)
- Dev server with Turbopack: `yarn dev` (runs on localhost:3000)
- Build with Turbopack: `yarn build`
- Production server: `yarn start`

### Shared packages (ui-components, utils)
- Use `tsup` for building (outputs CJS, ESM, and type definitions)
- Build: `yarn build` → outputs to `dist/`
- Watch mode: `yarn dev`

## Tooling Configuration

### Biome (replaces ESLint + Prettier)
- **Central config**: `biome.json` at root manages all workspace linting/formatting
- **Import ordering**: Automatically organizes imports on save via VSCode extension
  - Order: `react` → `next/**` → external packages → `@pochita-blog/**` → relative imports → type imports
- **Override rules by package type**:
  - React apps & UI packages: a11y rules + `useExhaustiveDependencies` warnings
  - Utils package: Stricter rules (`noExplicitAny: error`, `noUnusedVariables: error`)
- **Style**: 2-space indent, 100 char line width, single quotes (double for JSX), semicolons, ES5 trailing commas

### Turbo
- **Caching strategy**: Builds are cached; dev mode is not cached
- **Task dependencies**: Build tasks depend on upstream packages being built first (`^build`)
- **Outputs**: `.next/**, dist/**` (excluding `.next/cache`)

### TypeScript
- **Shared configs**: Three presets in `packages/tsconfig/`
  - `base.json` - Base settings for all projects
  - `nextjs.json` - For Next.js apps (extends base)
  - `react-library.json` - For React library packages (extends base)
- **Version**: TypeScript 5.x

### Yarn Berry (v4)
- **Mode**: Uses `nodeLinker: node-modules` for compatibility (not PnP)
- **Cache**: Stored in `.yarn/cache` (gitignored)
- **Corepack**: Must enable corepack before running yarn: `corepack enable`

## Adding New Workspaces

### New app
```bash
mkdir -p apps/newapp
cd apps/newapp
yarn init -y
# Update package.json with @pochita-blog/newapp name
# Add dependencies
yarn install
```

### New package
```bash
mkdir -p packages/newpkg
cd packages/newpkg
yarn init -y
# Update package.json with @pochita-blog/newpkg name
# Add to workspace references if needed
yarn install
```

## Important Development Notes

### Import Organization
- Biome automatically organizes imports in this order:
  1. `react` imports
  2. `next/*` imports (for Next.js apps)
  3. External packages (from node_modules)
  4. Monorepo packages (`@pochita-blog/*`)
  5. Relative imports
  6. Type imports (always last)
- Trigger manually: Save file in VSCode or run `yarn lint:fix`

### First-Time Setup Flow
This repo is a boilerplate template. After cloning:
1. Run `corepack enable` to activate Yarn 4
2. Run `yarn install` to install dependencies
3. Run `yarn setup` to replace `@pochita-blog` with your organization name
4. Run `yarn install` again after setup
5. Commit changes: `git commit -m "chore: initialize project"`

### CI/CD Pipeline
- **GitHub Actions** defined in `.github/workflows/ci.yml`
- **Pipeline**: Lint → Type Check → Build → Publish (main branch only)
- **Target**: Builds `create-bomb-boilerplate` package for NPM distribution
- Uses Node 22 and immutable installs (`--immutable`)

### Biome vs Traditional Tools
- **No ESLint, no Prettier**: Biome handles both linting and formatting
- **Faster**: Rust-based, ~25x faster than ESLint
- **VSCode integration**: Install Biome extension for auto-format on save
- **CLI**: Use `yarn lint:fix` for auto-fixes (includes `--unsafe` for broader fixes)

## Architecture Principles

1. **Monorepo isolation**: Each package is independently buildable with clear exports
2. **Shared configuration**: Centralized tooling configs (Biome, TSConfig, Turbo) prevent drift
3. **Build dependencies**: Turbo ensures packages build in correct order via `dependsOn: ["^build"]`
4. **Type safety**: Strict TypeScript with overrides for stricter rules in utility packages
5. **Component composition**: UI components in `packages/ui` are framework-agnostic React components

## Package Export Patterns

### UI Components Package
- **Export style**: `"exports": { ".": { "ui": "./src/index.ts" } }`
- **Peer deps**: Requires React 19.x
- **Build**: tsup outputs to `dist/` with CJS, ESM, and `.d.ts` files

### Utils Package
- **Export style**: Standard dual export (CJS/ESM)
- **No dependencies**: Pure TypeScript utilities
- **Stricter linting**: `noExplicitAny: error` enforced

### TSConfig Package
- **No build step**: JSON files consumed directly
- **Three presets**: base, nextjs, react-library
