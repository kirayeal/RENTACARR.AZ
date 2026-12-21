# Site font

`texgyreheros-*.woff2` are TeX Gyre Heros Regular and Bold (GUST e-foundry, version 2.004),
an open Helvetica-style typeface under the GUST Font License (`GUST-FONT-LICENSE.txt`).
The files are the original fonts, only packed as WOFF2; glyphs and names are unchanged.

`base.css` declares them as the family "RC Sans" (see the @font-face rules there):
- a Mac or iPhone uses its own Helvetica Neue, Windows its own Arial (what Turbo.az shows there);
- every other device (Android, Linux) downloads these files.

Letters the font lacks (Ə, ₼, Cyrillic) come from the next family in `--rc-font`, Arimo.
To change the font, edit the @font-face rules and `--rc-font` in `src/styles/base.css` only.
