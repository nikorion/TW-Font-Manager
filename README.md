# TW-Font-Manager

**English** · [Français](README.fr.md)

![Status](https://img.shields.io/badge/status-experimental-orange)
![TiddlyWiki](https://img.shields.io/badge/TiddlyWiki-%E2%89%A55.2.0-blue)

An online tool, itself a TiddlyWiki, that provides fonts for your wikis: 46 ready-made ones, and your own font files turned into tiddlers.

**[Open the tool](https://nikorion.github.io/TW-Font-Manager/)**

## Overview

The home page has two areas:

- **Convert a font**: drop `.ttf`, `.otf`, `.woff` or `.woff2` files. Each one becomes a `text/css` tiddler, `$:/fonts/<name>`, tagged `$:/tags/Stylesheet`, with the font embedded in base64 in a `@font-face` rule. TTF and OTF files are converted to WOFF2 on the way. Everything runs in the browser; the converted fonts last until the page is closed or reloaded.
- **Ready-made fonts**: the collection kept in `wiki/tiddlers/system/fonts/`.

From either list, drag the name of a font onto a wiki, or download it as a JSON file. The wiki that receives it needs no plugin.

Font Manager is not a plugin to install, and it is not in the nikorion plugin library. Its engine in `src/font-manager/` keeps the structure of a plugin because that is how TiddlyWiki loads code.

## Adding a font to the collection

1. Run `pnpm dev`, then drop the font file on the home page: its tiddler is written to `wiki/tiddlers/system/fonts/`.
2. Give the tiddler a `font-type` field (`sans`, `serif`, `mono`, `script` or `fantasy`): this field moves the font from the converted list to the collection. The `rank` field (★ to ★★★★) is optional.
3. Check the `licence` field, read in the font file: the font must be free to redistribute (SIL OFL, Apache, CC0…), since the page gives it away. “Free” on a font site is not enough: look for a written permission from the author, copy it into the `licence-text` field, and keep the original file, without converting it to WOFF2, if changes are not allowed. Then commit the two files.

## Development

Clone [tw-dev](https://github.com/nikorion/tw-dev) next to this repository: `pnpm dev` runs it, and it links by itself the nikorion plugins the dev wiki loads — from clones sitting next to this one (`../TW-Math`…), so your edits to them are live, otherwise from a read-only copy it fetches from GitHub. No symlink, no `TIDDLYWIKI_PLUGIN_PATH`, no admin rights. `pnpm build` alone still needs `TIDDLYWIKI_PLUGIN_PATH`: point it to `../tw-dev/.state/TW-Font-Manager/plugins`, created by `pnpm dev`.

```
pnpm install
pnpm dev      # dev wiki + hot reload; the URL (random free port) is printed on start
pnpm build    # docs/ (the online tool, published by CI)
```

The dev wiki takes the Folio theme from the local sources of [TW-Themes](https://github.com/nikorion/TW-Themes). The online tool does not hold it: it loads the published theme when it opens (`demo/online-theme.tid`), and opens with Vanilla if it cannot.

Sources are in `src/font-manager/`.

## Files

| File | Role |
|---|---|
| `src/font-manager/plugin.info` | Plugin metadata |
| `src/font-manager/modules/startup.js` | Font-file import hook |
| `src/font-manager/modules/font-info.js` | Reads the licence and the copyright notice in a font file |
| `src/font-manager/dyntable/` | Columns of the font tables |
| `wiki/tiddlers/Font Manager.tid` | Home page; its text is in `wiki/tiddlers/language/` |
| `wiki/tiddlers/system/fonts/` | Ready-made fonts, one `@font-face` stylesheet tiddler each |

## Version history

**v0.7.4 (2026-12-26)**

Ready-made fonts in two tables, Google Fonts and other sites (`source` field); links to paid fonts removed.

**v0.7.3 (2026-12-26)**

Site that publishes each ready-made font, shown under its licence (`source` and `source-url` fields, to fill in by hand for a new font); emoji for each kind of terms in every table (`src/font-manager/terms.multids`).

**v0.7.2 (2026-12-26)**

11 more links in “For a private wiki”, including paid fonts.

**v0.7.1 (2026-12-26)**

“For a private wiki” section: links to 12 fonts that are free to use but may not be shared, so their files are not in this repository.

**v0.7.0 (2026-12-26)**

10 more ready-made fonts, each with a written permission to share it (`licence-text` field when it is not a standard licence); notice about public wikis above the drop zone; CC0 and CC BY-SA recognised in font files.

**v0.6.0 (2026-12-26)**

Online tool instead of a plugin to install: home page with a drop zone, list of converted fonts, licence and download of each font. The plugin file is no longer published.

**v0.5.0 (2026-10-12)**

New "Fonts" tab in the plugin info panel (`fonts.tid`): a Dynamic Table listing of the installed fonts when `nikorion/dyntable` is loaded (columns in `dyntable/`), a plain list otherwise; `rank` field for star ratings.

**v0.4.0 (2026-10-11)**

TTF/OTF files are converted to WOFF2 on import (vendored `woff2-encoder`, `pnpm vendor:woff2`; setting `convert-to-woff2`).

**v0.3.0 (2026-10-10)**

Font manager: import of dropped font files; the bundled fonts moved out of the plugin.

**v0.1.0 (2026-07-16)**

Initial release — font collection extracted into its own plugin.

## Credits

Developed with assistance from Anthropic Claude for code, review, and documentation.

## License

MIT License — see `LICENSE`
