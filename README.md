# De Tafelaar – Menu maker

Edit the dinner menu and the drinks menu yourself and save them as PDF, always in the same house style.

## Use it on your own Mac (the full version)

1. Double-click **Start Menu Maker.command**. The editor opens in your browser.
2. Click anything on the menu to change it. Changes save automatically.
3. Pick the paper size (**A4** or **A5**) and click **Make PDF**. The PDF lands in the `PDF` folder.
   Every page has a 5 mm white margin on all four sides.
4. Click **Publish online** to put the menu on the website for everyone.

## The website (Vercel)

The website shows the published menu to everyone and lets anybody try changes.

- Changes made on the website stay on that person's own device; they do not change what others see.
- **Make PDF** opens the browser's print window: choose *Save as PDF*, the same paper size, and
  switch *Background graphics* on. Use Google Chrome.
- To publish from the website instead of the Mac: *Download menu file* (bottom of the left column) and
  replace `public/menu-data.json` on GitHub with it.

Vercel setup: import this repository, framework preset **Other**, no build command. It serves the `public` folder.

## What is where

| | |
|---|---|
| `public/menu-data.json` | the published menu (all dishes, drinks, prices, texts) |
| `public/defaults.js` | the original menus, used by "Reset to original" |
| `public/render.js`, `theme.css` | the page layouts and house style |
| `public/index.html` | the editor |
| `server.py` | small helper for your Mac: saving, PDF, publish |

## Fonts

The dinner menu uses Bevan and Sorts Mill Goudy (free, Google Fonts). The original drinks card uses
Bernard MT Condensed and Goudy Old Style, which come with Microsoft Office and may not be put online.
On a Mac that has them in `public/assets/fonts/`, PDFs use the original fonts; the website uses the
free dinner-menu fonts in the same shapes instead.

## Editing together on the website (shared saving)

With this switched on, everyone who opens the website edits the same menu. Changes are
saved online about half a second after typing, and other people's screens follow within
about 10 seconds. Older versions are kept and can be put back with **History** (see below).

Switch it on once in Vercel (project `menu-`):

1. **Storage → Create Database → Blob** → create it and connect it to this project.
2. **Settings → Environment Variables** → add `EDIT_PASSWORD` with a password of your
   choice (plain letters and numbers), for all environments.
3. **Deployments → ⋯ → Redeploy** so the site picks both up.

Anyone can look at the menu; changing it asks once per device for the password.
Until these steps are done the website works as before (edits stay on your own device).

On the Mac app, **Publish online** now sends the Mac's menu straight to the website
(it asks once for the website address and the password), and **Get the menu from the
website** at the bottom left brings the shared menu to the Mac, for example to make
the PDF with the original drinks fonts.

The code for this is `api/menu.js`.

## Allergies and diets (dinner menu)

At the bottom of the editor's left column, under **Allergies & diets**:

- **Coloured dots** – the categories behind the dishes (Vegetarisch, Glutenvrij, …). Add your
  own (for example "Noten" or "Vegan"), pick a colour, rename, reorder or delete. Each
  category becomes a button under every dish, and the list is printed in the box at the
  bottom left of page 3. The box grows upwards; about 11 categories fit.
- **Allergy line at the bottom of the pages** – one sentence printed under the frame of every
  page with dishes (pages 2, 3, 5 and 7), up to two lines. Leave it empty to remove it.

## Finding your way, moving boxes and going back in time

- **Search** (top left) – type part of a dish, drink or text. It looks in both menus; click a
  result (or press Enter) and the editor opens it for you.
- **The preview follows you** – whatever you are typing in, or the block you open, gets a
  yellow outline on the page and the preview scrolls to it.
- **Move boxes** (button above the preview) – drag a whole box (a heading with its list, a
  note, the legend) to another spot on its page. The arrow keys move the selected box 1 pt,
  with Shift 10 pt. A box close to its old place clicks back into it. Lists get the room that
  is free under them in the new spot; if two boxes get in each other's way the editor says
  which. **Put this box back** / **Put all boxes back** return to the original design. The
  frames, the big background panels, the covers and the allergy line stay where they are.
  Only the distance a box was moved is saved (`layout` in the menu data).
- **History** (next to the search box) – a list of older versions. Click a moment to see the
  menu as it was, with a short summary of what was different; **Put this version back**
  restores that dinner or drinks menu (Undo takes it back again). On the website the newest
  40 saves are kept, then the last save of every hour for two days, then the last save of
  every day for four months. On your Mac it shows the copies in `data/history`.
