# Vorlyn

Open-source React components, hooks and an API layer that you copy into your own project with a CLI. After you add them, the code is yours to read and edit.

```bash
npx vorlyn init
npx vorlyn add button
```

`pnpm dlx vorlyn ...` and `bunx vorlyn ...` work the same way.

## Why copy instead of install

Vorlyn does not ship a component package that you import from `node_modules`. The CLI copies real source files into your project, similar in spirit to shadcn/ui. You can change any file, and nothing is locked behind a dependency. The CLI never edits your configuration files; when something needs your attention, it tells you what to add.

## What you get

The registry includes:

| Kind | Items |
| --- | --- |
| Components | UI components built on [Base UI](https://base-ui.com) and styled with Tailwind CSS v4, including Vorlyn wrappers and components taken from shadcn/ui |
| Hooks | `use-debounce`, `use-is-mobile`, `break-points` |
| API layer | `axios-instance`, `api-client`, `react-query` |
| Theme | `theme`, a CSS file with the variables the components expect |

Some items are wired to work together. For example, a `Dialog` footer button can submit the `FormProvider` inside it, and shows a loading state while the form submits.

## Requirements

- Node.js 22 or newer
- Tailwind CSS v4
- An `@/` import alias (or one you configure) set up in both TypeScript and your bundler
- Tested with pnpm, bun and npm. yarn is supported in the code but is not verified yet.
- Vite projects are the primary tested environment. Other setups may work but are not verified yet.

## Status

Vorlyn is pre-1.0 and maintained by one person. Props and registry items can change between versions, so check the [changelog](./packages/cli/CHANGELOG.md) before you upgrade. Issues and suggestions are welcome.

## Documentation

- [CLI guide](./packages/cli/README.md): `init`, `add`, configuration, the theme and troubleshooting.
- A full documentation site is being built in `apps/docs`.

## Repository layout

Vorlyn is a pnpm monorepo that uses Turborepo and Changesets.

```text
packages/
├── cli/          # The published vorlyn CLI
├── react/        # Source for the registry (private)
└── utils/        # The published @vorlyn/utils package

apps/
├── docs/         # Documentation site (in progress)
└── playground/   # Local app for trying components
```

## Development

```bash
pnpm install
pnpm --filter ./packages/cli generate-registry
pnpm --filter ./packages/cli build
```

Run `generate-registry` after you change anything in `packages/react`, because the CLI reads the generated registry.

If your change affects the `vorlyn` CLI, `@vorlyn/utils` or any registry item, add a changeset:

```bash
pnpm changeset
```

Use conventional commit messages (`feat`, `fix`, `chore`, `docs`, `refactor`, `style`) and open pull requests against `main`.

## License

MIT. See [LICENSE](./LICENSE). Some components are derived from [shadcn/ui](https://github.com/shadcn-ui/ui), which is also MIT licensed; see [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).