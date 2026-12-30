<!-- markdownlint-disable MD013 -->

# Stickman Generator

Make a stickman picture in your browser and save it as an image.

Choose a pose, a face, hats, hair, held items, effects, text and speech bubbles, then export as **SVG, PNG, JPG or WebP**. Everything runs in the browser. Nothing is uploaded, and no account is needed.

---

**<https://k7a-tomohiro.github.io/stickman-generator/>**

![screenshot.png](./docs/screenshot.png)

---

## Who is it for?

- **Bloggers and writers** who need a simple figure for a diagram, a dialogue or an explanation.
- **Presenters and teachers** who want quick illustrations for slides and handouts.
- **Anyone** who wants a free, no-login stickman with a transparent background.

The UI is available in 9 languages: English, Japanese, Chinese (Simplified and Traditional), Korean, Spanish, French, German, Portuguese and Russian.

## Features

- Poses, faces, body proportions (2.5 to 5 heads tall), colors
- Hats, hair, face and body items, held items, effects
- Up to 4 stickmen per picture, with layers and drag-to-move
- Text and speech bubbles
- Saved designs in the browser, share by link, undo and redo
- Export to SVG, PNG, JPG and WebP, with a transparent background

## Develop

Requires Node.js 22 or later.

```sh
npm install
npm run dev     # http://localhost:5173
npm run build   # typecheck and build into dist/
```

`dist/` is plain static files, so you can host it anywhere. Pushing to `main` deploys it to GitHub Pages.

## Documentation for maintainers

- [Architecture](docs/architecture.md): code layout and data model
- [Adding parts](docs/adding-parts.md): add a face, item, held item or effect
- [Translations](docs/translations.md): add or change UI languages
- [Development and release](docs/development.md): scripts, CI, deployment, dev-only tools

## License

- **Code**: [Apache License 2.0](LICENSE).
- **Stickman artwork**, meaning the character design and all the parts drawn in this project (faces, hair, hats, items, held items and effects): [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). You may share and adapt it, including for commercial use, as long as you give credit.

Pictures you make with the app may be used freely under the same terms as the artwork.

### Credit example

Any of these is enough. Keep the license name and link if you can.

```text
Stickman Generator by k7a-tomohiro, CC BY 4.0
```

```text
Illustration made with Stickman Generator by k7a-tomohiro (CC BY 4.0: https://creativecommons.org/licenses/by/4.0/)
```

```html
Illustration made with Stickman Generator by k7a-tomohiro, licensed under
<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
```
