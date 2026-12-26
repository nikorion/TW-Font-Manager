# TW-Font-Manager

[English](README.md) · **Français**

![Status](https://img.shields.io/badge/status-experimental-orange)
![TiddlyWiki](https://img.shields.io/badge/TiddlyWiki-%E2%89%A55.2.0-blue)

Un utilitaire en ligne, lui-même un TiddlyWiki, qui fournit des polices pour vos wikis : 46 polices prêtes à l'emploi, et vos propres fichiers de police transformés en tiddlers.

**[Ouvrir l'utilitaire](https://nikorion.github.io/TW-Font-Manager/)**

## Présentation

La page d'accueil a deux zones :

- **Convertir une police** : déposez des fichiers `.ttf`, `.otf`, `.woff` ou `.woff2`. Chacun devient un tiddler `text/css`, `$:/fonts/<nom>`, tagué `$:/tags/Stylesheet`, qui contient la police en base64 dans une règle `@font-face`. Les fichiers TTF et OTF sont convertis en WOFF2 au passage. Tout se fait dans le navigateur ; les polices converties restent disponibles jusqu'à la fermeture ou au rechargement de la page.
- **Polices prêtes à l'emploi** : la collection rangée dans `wiki/tiddlers/system/fonts/`.

Dans les deux listes, glissez le nom d'une police sur un wiki, ou téléchargez-la en fichier JSON. Le wiki qui la reçoit n'a besoin d'aucun plugin.

Font Manager n'est pas un plugin à installer et ne figure pas dans la bibliothèque de plugins nikorion. Son moteur, dans `src/font-manager/`, garde la structure d'un plugin parce que TiddlyWiki charge le code ainsi.

## Ajouter une police à la collection

1. Lancez `pnpm dev`, puis déposez le fichier de police sur la page d'accueil : son tiddler est écrit dans `wiki/tiddlers/system/fonts/`.
2. Donnez au tiddler un champ `font-type` (`sans`, `serif`, `mono`, `script` ou `fantasy`) : ce champ fait passer la police de la liste des polices converties à la collection. Le champ `rank` (★ à ★★★★) est facultatif.
3. Vérifiez le champ `licence`, lu dans le fichier de police : la police doit être librement redistribuable (SIL OFL, Apache, CC0…), puisque la page la distribue. « Gratuit » sur un site de polices ne suffit pas : trouvez une autorisation écrite de l'auteur, copiez-la dans le champ `licence-text`, et gardez le fichier d'origine, sans conversion en WOFF2, si les modifications ne sont pas permises. Commitez ensuite les deux fichiers.

## Développement

Cloner [tw-dev](https://github.com/nikorion/tw-dev) à côté de ce dépôt : `pnpm dev` l'exécute, et il relie lui-même les plugins nikorion que charge le wiki de dev — depuis les clones placés à côté de celui-ci (`../TW-Math`…), pour que vos modifications y soient prises en direct, sinon depuis une copie en lecture seule qu'il récupère sur GitHub. Ni lien symbolique, ni `TIDDLYWIKI_PLUGIN_PATH`, ni droits administrateur. Seul `pnpm build` a encore besoin de `TIDDLYWIKI_PLUGIN_PATH` : le faire pointer sur `../tw-dev/.state/TW-Font-Manager/plugins`, créé par `pnpm dev`.

```
pnpm install
pnpm dev      # wiki de dev + rechargement à chaud ; l'URL (port libre aléatoire) s'affiche au démarrage
pnpm build    # docs/ (l'utilitaire en ligne, publié par la CI)
```

Le wiki de dev prend le thème Folio dans les sources locales de [TW-Themes](https://github.com/nikorion/TW-Themes). La page en ligne ne le contient pas : elle charge le thème publié à son ouverture (`demo/online-theme.tid`), et s'ouvre avec Vanilla si elle n'y parvient pas.

Les sources sont dans `src/font-manager/`.

## Fichiers

| Fichier | Rôle |
|---|---|
| `src/font-manager/plugin.info` | Métadonnées du plugin |
| `src/font-manager/modules/startup.js` | Hook d'import des fichiers de police |
| `src/font-manager/modules/font-info.js` | Lit la licence et la mention de droits d'auteur dans un fichier de police |
| `src/font-manager/dyntable/` | Colonnes des tableaux de polices |
| `wiki/tiddlers/Font Manager.tid` | Page d'accueil ; son texte est dans `wiki/tiddlers/language/` |
| `wiki/tiddlers/system/fonts/` | Polices prêtes à l'emploi, un tiddler de feuille de style `@font-face` chacune |

## Historique des versions

**v0.7.4 (2026-12-26)**

Polices prêtes à l'emploi en deux tableaux, Google Fonts et autres sites (champ `source`) ; liens vers les polices payantes retirés.

**v0.7.3 (2026-12-26)**

Site qui publie chaque police prête à l'emploi, affiché sous sa licence (champs `source` et `source-url`, à remplir à la main pour une nouvelle police) ; emoji pour chaque sorte de conditions dans tous les tableaux (`src/font-manager/terms.multids`).

**v0.7.2 (2026-12-26)**

11 liens de plus dans « Pour un wiki privé », dont des polices payantes.

**v0.7.1 (2026-12-26)**

Section « Pour un wiki privé » : liens vers 12 polices gratuites dont la diffusion n'est pas autorisée ; leurs fichiers ne sont donc pas dans ce dépôt.

**v0.7.0 (2026-12-26)**

10 polices prêtes à l'emploi en plus, chacune avec une autorisation écrite de diffusion (champ `licence-text` quand ce n'est pas une licence standard) ; avertissement sur les wikis publics au-dessus de la zone de dépôt ; CC0 et CC BY-SA reconnues dans les fichiers de police.

**v0.6.0 (2026-12-26)**

Utilitaire en ligne au lieu d'un plugin à installer : page d'accueil avec une zone de dépôt, liste des polices converties, licence et téléchargement de chaque police. Le fichier du plugin n'est plus publié.

**v0.5.0 (2026-10-12)**

Nouvel onglet « Polices » dans le panneau d'info du plugin (`fonts.tid`) : un tableau Dynamic Table des polices installées quand `nikorion/dyntable` est chargé (colonnes dans `dyntable/`), une simple liste sinon ; champ `rank` pour les étoiles.

**v0.4.0 (2026-10-11)**

Les fichiers TTF/OTF sont convertis en WOFF2 à l'import (`woff2-encoder` vendoré, `pnpm vendor:woff2` ; réglage `convert-to-woff2`).

**v0.3.0 (2026-10-10)**

Gestionnaire de polices : import des fichiers de police déposés ; les polices embarquées sortent du plugin.

**v0.1.0 (2026-07-16)**

Première version — collection de polices extraite dans son propre plugin.

## Crédits

Développé avec l'aide d'Anthropic Claude pour le code, la revue et la documentation.

## Licence

Licence MIT — voir `LICENSE`
