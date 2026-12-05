# Floorplan Studio

Live site: https://polakosu.github.io/227/

## Deployment

GitHub Pages publishes the `main` branch as it is. Push to `main` and the site updates a minute or two later.
There is no build step and no YAML file: GitHub runs its own built-in `pages-build-deployment` job (see the Actions tab).
Keep `index.html` in the top folder, because Pages serves the site from there.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | Page markup and the ordered list of scripts |
| `css/app.css` | Styles |
| `js/data/` | The apartment (rooms, walls, doors), furniture catalog, ready-made layouts |
| `js/core/` | App state, geometry, undo history, actions, reading and writing layouts |
| `js/plan2d/` | 2D drawing, zoom, mouse and touch |
| `js/view3d/` | 3D view and walk mode (three.js) |
| `js/ui/` | Toolbar, right panel, catalog, keyboard, mobile bar |
| `js/saves/` | Saved plans: `stores.js` is where they live, `links.js` makes and opens links, `panel.js` is the window |
| `js/boot.js` | Starts the app, loaded last |
| `plans/` | Built-in plans |
| `server/` | Old Docker save server. Not used by the GitHub Pages site and not compatible with the split files |

The scripts are plain scripts that share one scope, so their order in `index.html` matters.

## Saved plans

- **Your saves**: kept in your own browser. Nobody else sees them in their list.
- **Built in**: files in `plans/`. Everyone sees them, read-only in the app.

**Copy link** on a save packs the whole plan into the link, so whoever opens it sees the plan.
A link is a snapshot: after changing a plan, copy and send a new link.

### Add a built-in plan (listed for everyone)

Use **Save JSON** in the app, put the file in `plans/` as `my-plan.json`, and add
`{"id": "my-plan", "name": "My plan"}` to `plans/index.json`.

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.
