# solgutt-com.github.io

Solomon Guttmann's site, published at https://solgutt.com from the `main` branch.

## Reordering collections, galleries and photos

```bash
python3 ~/Desktop/solgutt.github.io/edit.py
```

The editor opens in your browser. Pick something on the left, drag it into order
(⇤ ⇥ send a photo to the start or end, ↺ ↻ rotate it, ★ makes it the gallery's cover, captions
are editable under each photo) and press Save or Cmd+S. Opening Cidadelhe, Analog
B&W or Around the World also lets you choose the four photos it shows on the Fotos
page: click photos to fill the slots, drag to reorder, or reset to automatic. Saving rebuilds the site,
so "Preview the site" shows the result straight away; Publish puts it live.
Ctrl+C in the terminal stops it.

## Adding photos

Open a gallery in the editor and press **Add photos**, or drag photos onto it from
Finder. JPG, PNG, WebP and iPhone HEIC all work (HEIC becomes JPEG); anything longer
than 2400 px is scaled down to keep the site fast, and a photo with the same name as
one already there gets "(2)" added instead of replacing it. New photos land at the end,
outlined: drag them into place, Save, then Publish. The filename is the starting caption.

Without the editor: drop the photos into the gallery's `Photos/` folder, then run
`python3 build.py` and `python3 make_thumbs.py`.

## Removing photos

Press **×** at the bottom right of a photo in the editor. It fades and stays put until you **Save**, so
**Undo** brings it back. Saving moves the file to `Removed photos/` in the site folder (kept on that
computer, never published) and takes it out of the gallery, its captions, the cover and any Fotos page
choice; **Publish** then takes it off solgutt.com. To put one back, add it again with **Add photos**.

## New galleries and collections

In the editor, open a collection and press **New gallery**, or press **New collection**
on the Fotos page (collections that hold sub-collections, like Around the World, have
it too). Give it a title and an optional subtitle; the editor makes the folder and its
settings and opens it, ready for Add photos. A collection with no photos yet shows
faded on the Fotos page and becomes clickable once it has photos.

## Publishing

Press **Publish** in the editor: it commits your saved changes (photos, their
`collections.json` files, `data.js`, thumbnails) and pushes them. GitHub takes a
minute or two to update solgutt.com.

Without the editor:

```bash
cd ~/Desktop/solgutt.github.io && git add -A Images data.js thumbs thumbs-large && git commit -m "Update photos" && git push origin main
```

## Design

The photography pages use the film palette (darkroom reds to saffron and sun) defined at the top of
`style.css`, with Archivo for headings and Literata for reading. Soft light leaks glow down both
edges of every page except the gallery viewer, and each page fades into a sun-coloured footer. The
homepage reel shows one gallery's cover, chosen at random from `data.js`, so it updates by itself
when you add photos or change a cover.

## Changing the words on any page

Start the editor, press **Preview and edit the site**, and every page shows an **Edit page** button
(bottom right). Click any outlined text, type, then **Save** (or Cmd+S); Enter finishes a line. Saving writes
the change into that page's HTML file; **Publish** in the editor puts it live. The button only appears when
the site comes from the editor on this computer, never on solgutt.com. The menu and footer repeat on every
page, so they aren't editable this way, and text built from data (collection names, captions) is changed in
the editor itself. Put It On Paper keeps its own, richer Edit page.

## Certificates

About → Coursera → Certificates (certificates.html) is a wall of framed certificates, newest first.
To hang a new one, drop its PDF into `Certificates/` and press **Publish** in the editor (or run
`python3 build_certificates.py`): it makes the picture in `Certificates/frames/` and hangs a new frame at
the front of the wall, titled with the file name. Retitle it and fill in the school and date with Edit page.
Hovering over a frame enlarges it; the PDFs themselves stay on this Mac and are never published. The frame design is the Certificate Frame component in the Figma file
"solgutt.com — Certificates wall" (https://www.figma.com/design/ye0mDe24VeZ096DiBMwmr1).

## Put It On Paper

The page at solgutt.com/put-it-on-paper/ lives in `put-it-on-paper/`. To change its words, press
**Edit Put It On Paper** in the editor, then **Edit page**, type, **Save**, and **Publish** as usual.
Its brand, plan, sources and original photos are in the `Put it on Paper` folder (not published);
see the README there.

## Solomon's Library

For now library.html only shows an "Under Construction" page: an art nouveau stained-glass window of a crane
lowering books onto a half-built library. The full reading room below is in git history (commit 29ef07b);
bring its markup and script back into library.html to open it. The notes and build still work as described.

The Library tab (solgutt.com/library.html) is Solomon's Library: an art nouveau reading room whose
card catalogue shows the notes in `library/`. `library/notes/` holds one Markdown file per entry and
`library/shelves.json` lists the shelves (id, name, blurb), in the order their drawers show.
To add an entry, copy `library/notes/_template.md`, give the copy a name like
`2026-author-short-title.md`, fill in its front matter (title, authors, year, venue, link, topics,
shelf, added) and write the note underneath with `##` headings, paragraphs and `- ` bullets.
Then press **Publish** in the editor: it rebuilds `library-data.js` and puts it live.
Without the editor: `python3 build_library.py`, then commit `library` and `library-data.js` and push.
Everything in `library/` is public, so keep private notes out of it.
The page's look lives in `library.css` (Federo, Cormorant Garamond and Courier Prime).
