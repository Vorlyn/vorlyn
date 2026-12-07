# Contributing

Thanks for your interest in Vorlyn. It is a pre-1.0 project maintained by one person, and issues, bug reports and pull requests are welcome. For a larger change, such as a new registry item or a change to an existing API, please open an issue first so we can talk about it.

## Setup

You need Node.js 22 or newer and pnpm.

```bash
git clone https://github.com/<your-username>/vorlyn.git
cd vorlyn
pnpm install
pnpm --filter ./packages/cli generate-registry
pnpm --filter ./packages/cli build
```

## Repository layout

```text
packages/
├── cli/          # The published vorlyn CLI
├── react/        # Source for the registry items (private)
└── utils/        # The published @vorlyn/utils package

apps/
├── docs/         # Documentation site
└── playground/   # Local app for trying components
```

The CLI installs files from a generated registry. Items are defined in the CLI package and point at source files in `packages/react`.

## Making a change

1. Create a branch from `main`:

   ```bash
   git switch -c feat/your-change
   ```

2. Make your change.
3. If you changed anything in `packages/react`, regenerate the registry:

   ```bash
   pnpm --filter ./packages/cli generate-registry
   ```

4. Try the change in a project outside this repository. Build the CLI and run the built file from your test project:

   ```bash
   pnpm --filter ./packages/cli build
   node /path/to/vorlyn/packages/cli/dist/index.js add button
   ```

5. Add a changeset if your change affects the `vorlyn` CLI, `@vorlyn/utils` or any registry item:

   ```bash
   pnpm changeset
   ```

   Use `patch` for a fix, and `minor` for a new item or capability. While the version is below 1.0, a breaking change is also `minor`.

6. Commit with a conventional message: `feat`, `fix`, `chore`, `docs`, `refactor` or `style`, for example `fix(registry): pass aria-invalid to inputs`.

## Guidelines for registry items

- Shared components use only the standard shadcn token names, such as `background`, `foreground`, `primary`, `muted`, `destructive`, `border` and `ring`. Custom tokens do not exist in your users' projects, so the classes silently do nothing.
- Every `@/...` import inside an item's files needs the matching item in that item's `registryDependencies`. If one is missing, the item installs but fails to compile in a user's project.
- Import files directly, for example `@/lib/form-actions-context`, instead of through an `index.ts` barrel. Otherwise installing one item can pull in files it does not need.
- Items are checked by their users' own TypeScript and ESLint settings, which can be stricter than this repository's. Run `tsc --noEmit` and ESLint on installed files in a fresh Vite project before you open a pull request.

## Pull requests

- Pull requests go to `main`. The branch is protected, so direct pushes are rejected.
- Pull requests are squash merged, so the pull request title becomes the commit message. Write it in the conventional format.
- Keep a pull request focused on one concern.
- Explain what changed and why, and describe how you tested it.
- Link related issues.

## Reporting issues

When you report a bug, please include:

- A clear description of what went wrong
- Steps to reproduce it
- What you expected and what happened instead
- Your environment: the `vorlyn` version, Node.js version, package manager, and the versions of Vite, TypeScript and Tailwind CSS

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](./LICENSE).