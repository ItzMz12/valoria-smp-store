# Ryzen SMP — Store

Website for the Ryzen SMP Minecraft server. Static HTML, CSS and JavaScript. No build step and no database.

## Pages

| File | Page |
| --- | --- |
| `index.html` | Homepage: short server introduction, features, two concepts, how to join |
| `concept.html` | Plasma SMP guide: the 12 Plasmas, commands, Mythic items |
| `altar.html` | Altar SMP concept: custom weapons, legendary items, abilities, PvP, progression |
| `ranks.html` | Ranks with cart checkout through Discord |
| `suggestions.html` | Suggestion form: prepares a message and opens Discord |
| `login.html` | Sign in with a Minecraft name, saved in the browser |
| `admin.html` | Staff editor: changes the site data and saves it to GitHub |

## Edit the site in the browser

Staff can change the server details, the home page words and the ranks from
`admin.html` (there is an Admin link in the footer).

1. Make a fine-grained GitHub key for the repository with **Contents: Read and write**.
2. Open `admin.html`, paste the key and press **Connect**.
3. Change the fields and press **Save to website**.

A save is a commit to `assets/js/data.js`, so GitHub Pages publishes it in about one minute.
The key stays in that browser only. Anyone can open the page, but no one can save without a valid key.

## Edit the files by hand

Open `assets/js/data.js`. All settings live there:

```js
window.VALORIA = {
  name: "Ryzen SMP",
  season: "Season 1",
  ip: "sg.valoriasmp.fun",                       // server address shown on the site
  currency: "",                                  // symbol before prices, e.g. "$" or "₹"
  discord: "https://discord.gg/gap5XXab9G",      // invite link
  text: { ... },                                 // home page words
  ranks: [ ... ]
};
```

- **Server IP:** set `ip`. The address appears in the hero box, the server card and the join steps, and the Copy IP button uses it.
- **Prices and perks:** edit the `ranks` list. Each rank needs `id`, `name`, `price`, `tagline`, `icon` and `perks`.
- **Home page words:** edit `text`. The editor writes the same fields.
- **Currency:** set `currency` to a symbol. Leave `""` to show plain numbers.
- **Discord link:** change `discord` once and every button updates.
- **Colors:** the site has two colour options, blue gradient and purple gradient. The Theme button in the navigation switches them and saves the choice in the browser. Edit the gradients in `assets/css/minecraft.css`. The Minecraft look (block grid, pixel headings, blocky panels) also lives in that file.

## How checkout works

1. A visitor adds a rank to the cart.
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
git commit -m "Initial Ryzen SMP store"
git branch -M main
git remote add origin https://github.com/YOUR-NAME/ryzen-smp-store.git
git push -u origin main
```

Create the empty repository on github.com first. Do not add a README there, because this folder already has one.

## Publish with GitHub Pages

1. Push the code to GitHub.
2. Open the repository, then **Settings → Pages**.
3. Set **Source** to "Deploy from a branch", branch `main`, folder `/ (root)`.
4. Save. The site goes live at `https://YOUR-NAME.github.io/ryzen-smp-store/`.

## Notes

- Fonts load from Google Fonts. Without internet the site falls back to system fonts.
- The cart is stored in the browser with `localStorage`, so it survives a page reload.
- Login saves only the Minecraft name, in `localStorage`. There is no account server and no password.
- Not affiliated with Mojang or Microsoft.
