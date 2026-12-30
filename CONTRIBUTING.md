<!-- markdownlint-disable MD013 -->

# Contributing

## Setup

Requires Node.js 22 or later.

```sh
npm install
npm run dev     # http://localhost:5173
npm run build   # typecheck and build into dist/
```

`dist/` is plain static files, so you can host it anywhere. Pushing to `main` deploys it to GitHub Pages.

## Before you open a pull request

- Run `npm run build`. CI runs the same command.
- There are no automated tests, so follow the manual check list in [docs/development.md](docs/development.md).
- Write code comments and docs in English.
- Do not rename pose, face, item or effect names without a migration (see [docs/architecture.md](docs/architecture.md)).

## Where things are described

- [Architecture](docs/architecture.md): code layout and data model
- [Adding parts](docs/adding-parts.md): add a face, item, held item or effect
- [Translations](docs/translations.md): add or change UI languages
- [Development and release](docs/development.md): scripts, CI, deployment, dev-only tools

## License

Contributions are accepted under the licenses described in the [README](README.md#license).
