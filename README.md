# Starlight Singapura

A night-time three-lane runner. Guide a Merlion cub, baby dragon, unicorn or baby
phoenix, gather starlight and wake five Singapore landmarks. A little game by
Purpose at Work.

## Deploy to Vercel
Import this repository at vercel.com/new and select **Deploy**. There is no build
step: `vercel.json` serves the `public` folder. Each push to `main` updates the site.

## Run locally
    python3 -m http.server 8000 --directory public
Then open http://localhost:8000.

## Lives
Each run has three lives (`LIVES` in `game.js`). A magic shield blocks a bump without costing one.

## Controls
Swipe left or right to change lane, up to jump, down to slide. On a keyboard use
the arrow keys or WASD; Esc pauses.

## Where things are
| File | What it holds |
|---|---|
| `public/js/game.js` | The game. Story goals are in `CHAPTERS`, speed in `update()` |
| `public/js/pwa.js` | Install button and service worker registration |
| `public/sw.js` | Offline cache; add any new file to `FILES` |
| `public/icons/` | App icons (`icon.svg` is the source) |

Best score and story progress are saved in each player's own browser.
