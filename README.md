# Valoria SMP — Store

Website for the Valoria SMP Minecraft server. Static HTML, CSS and JavaScript. No build step and no database.

## Pages

| File | Page |
| --- | --- |
| `index.html` | Homepage: server information, features, how to join |
| `ranks.html` | Ranks with cart checkout through Discord |
| `keys.html` | Crate keys and bundles with cart checkout through Discord |
| `suggestions.html` | Suggestion form: prepares a message and opens Discord |
| `status.html` | Live server status (Minecraft server-list API) |
| `login.html` | Login interface, marked Coming Soon |

## Edit the site

Open `assets/js/data.js`. All settings live there:

```js
window.VALORIA = {
  name: "Valoria SMP",
  season: "Season 1",
  ip: "",                                        // put the server IP here when it is public
  discord: "https://discord.gg/gap5XXab9G",      // invite link
  ranks: [ ... ],
  keys: [ ... ]
};
```

- **Server IP:** set `ip` to a value such as `"play.valoria.net"`. Every "Coming Soon" IP label changes to the real address, and the status page starts live checks.
- **Prices and perks:** edit the `ranks` and `keys` lists. Each product needs `id`, `name`, `price`, `tagline`, `icon` and `perks`.
- **Discord link:** change `discord` once and every button updates.
- **Colors:** edit the CSS variables at the top of `assets/css/style.css`.

## How checkout works

1. A visitor adds a rank or key to the cart.
2. In the cart they type their Minecraft username.
3. "Checkout on Discord" copies the full order to the clipboard and opens the Discord invite.
4. The visitor pastes the order in a store ticket and staff complete the payment and delivery.

There is no payment processor and no server-side code, so no card data touches this site. Staff confirm each payment by hand in Discord.

## Run locally

Open `index.html` in a browser, or start a small server:

```bash
python3 -m http.server 3000
```

Then open `http://localhost:3000`.

## Put the code on GitHub

```bash
git init
git add .
git commit -m "Initial Valoria SMP store"
git branch -M main
git remote add origin https://github.com/YOUR-NAME/valoria-store.git
git push -u origin main
```

Create the empty repository on github.com first. Do not add a README there, because this folder already has one.

## Publish with GitHub Pages

1. Push the code to GitHub.
2. Open the repository, then **Settings → Pages**.
3. Set **Source** to "Deploy from a branch", branch `main`, folder `/ (root)`.
4. Save. The site goes live at `https://YOUR-NAME.github.io/valoria-store/`.

## Notes

- Fonts load from Google Fonts. Without internet the site falls back to system fonts.
- The cart is stored in the browser with `localStorage`, so it survives a page reload.
- The status page uses `https://api.mcsrvstat.us/3/<ip>`. It only runs when the IP is set.
- Not affiliated with Mojang or Microsoft.
