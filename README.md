# Ryzen SMP — Store

Website for the Ryzen SMP Minecraft server. Static HTML, CSS and JavaScript. No build step and no database.

## Pages

| File | Page |
| --- | --- |
| `index.html` | Homepage: short server introduction, features, two concepts, gallery, reviews, how to join |
| `concept.html` | Plasma SMP guide: the 12 Plasmas, commands, Mythic items |
| `altar.html` | Altar SMP concept: custom weapons, legendary items, abilities, PvP, progression |
| `ranks.html` | Ranks, rank comparison table, extra items and cart checkout through Discord |
| `rules.html` | Server rules, FAQ, refund policy and the no pay-to-win promise |
| `news.html` | Season 1 news, changelog and roadmap |
| `leaderboard.html` | Top ten players by kills and playtime |
| `vote.html` | Vote sites and vote rewards |
| `legal.html` | Privacy policy and store terms |
| `suggestions.html` | Suggestion form: prepares a message and opens Discord |
| `login.html` | Sign in with a Minecraft name, saved in the browser |
| `admin.html` | Staff editor: changes the site data, uploads pictures and saves it to GitHub |
| `assets/img/uploads/` | Pictures uploaded from the staff editor |

## Live server status

The home page and the news page ask `api.mcsrvstat.us` for the server status. The
card shows the real state: **Online**, **Maintenance** or **Offline**, plus the
player count, the ping and the version. The answer is cached for two minutes.
If the MOTD says "maintenance" or "closed", the card says Maintenance.

## News, leaderboard, reviews and vote sites

These lists live in `assets/js/content.js`:

- `news` — the changelog posts on `news.html`.
- `roadmap` — the plan list. Set `state` to `"done"`, `"now"` or `"next"`.
- `leaderboard` — name, Plasma mix, kills and playtime.
- `reviews` — player quotes on the home page.
- `voteSites` — name, host, link and reward.

Edit the file by hand and save it to GitHub. No build step is needed.

## Discord member widget

Open `assets/js/extras.js` and put the Discord Server ID in `DISCORD_GUILD` at the
top of the file. Turn the widget on first in Discord under **Server Settings →
Widget**. While the value is empty, the page shows a normal "Join the Discord" card.

## Sharing and search

- `assets/img/favicon.svg` is the tab icon.
- The gallery uses the art in `assets/img/src/` (SVG, so it always loads). Swap
  those files for real screenshots when you have them.
- Every main page has `og:title`, `og:description` and `og:image` tags, plus a
  `canonical` link.
- `sitemap.xml` and `robots.txt` list the public pages for search engines.

### Add the share picture

The tags point to `assets/img/og-image.jpg`. That file is not in the repo yet, so
a shared link shows the title and the text but no picture.

1. Open `assets/img/src/og.svg`.
2. Export it as a JPG that is 1200 by 630 pixels.
3. Save it as `assets/img/og-image.jpg` in the repository root folder.

The links use the GitHub Pages address. If the site moves to its own domain,
change that address in the `canonical` and `og:image` tags and in `sitemap.xml`.

## Edit the site in the browser

Staff can change the server details, the home page words, the ranks and the extra
items from `admin.html` (there is an Admin link in the footer).

1. Open `admin.html` and type the staff password.
2. Make a fine-grained GitHub key for the repository with **Contents: Read and write**.
3. Paste the key and press **Connect**.
4. Change the fields and press **Save to website**.

You can also:

- **Upload pictures.** Press “Upload picture” on a rank, an item or the home page banner.
  The file goes to `assets/img/uploads/` and shows on the site after the save.
  PNG, JPG, WEBP, GIF and SVG work, up to 2 MB each.
- **Add ranks** with “Add a rank” and **add other items** (crates, keys, cosmetics,
  event passes) with “Add an item”. Extra items show on the Ranks page and work in the cart.
- **Move or remove** any rank or item with the arrow and Remove buttons.

A save is a commit to `assets/js/data.js`, so GitHub Pages publishes it in about one minute.
The key stays in that browser only. Anyone can open the page, but no one can save without a valid key.

### Edit the page itself

Open any page with `?edit=1`, for example `index.html?edit=1` or `ranks.html?edit=1`.
There is an **Edit the page itself** button in `admin.html` that opens this mode.
The page looks the same as the live site, and you change it where it stands.

1. Type the staff password.
2. If the page asks for a key, paste the same GitHub key once.
3. Click any word and type over it. Click a rank or an item card to change its
   name, price, short line, perks and picture.
4. Use **+ Rank** and **+ Item** to add new ones. Use **Theme** to set the colours
   that new visitors see first.
5. Press **Save**.

The words you change are saved in `assets/js/pagewords.js`. That file is separate,
so the older `admin.html` editor never erases them. Ranks, items, pictures and the
server details still go to `assets/js/data.js`.

### Staff password

The password is `ValoriaStoreAd`. The page keeps the editor open for the rest of the
browser tab session; the **Lock editor** button closes it again.

The password is checked in the page itself, so it only stops people who do not know it.
The real lock is the GitHub key: without a valid key nothing can be saved.
To change the password, edit `PASS_B64` in `assets/js/admin.js`. It holds the password
in Base64 form. Make it with `btoa("new password")` in the browser console.

## Edit the files by hand

Open `assets/js/data.js`. All settings live there:

```js
window.VALORIA = {
  name: "Ryzen SMP",
  season: "Season 1",
  ip: "sg.valoriasmp.fun",                       // server address shown on the site
  currency: "₹",                                 // symbol before prices, e.g. "$" or "₹"
  discord: "https://discord.gg/gap5XXab9G",      // invite link
  theme: "blue",                                 // colours new visitors see: "blue" or "purple"
  text: { ... },                                 // home page words, plus text.heroImage
  ranks: [ ... ],
  items: [ ... ]                                 // extra store items, same shape as a rank
};
```

- **Server IP:** set `ip`. The address appears in the hero box, the server card, the join steps and the footer, and the Copy IP button uses it.
- **Prices and perks:** edit the `ranks` list. Each rank needs `id`, `name`, `price`, `tagline`, `icon` and `perks`. Add `img` to show a picture in place of the icon.
- **Extra items:** edit the `items` list. It has the same shape as a rank, so the same fields work.
- **Home page words and banner:** edit `text`. Set `text.heroImage` to a picture path or web link to show a banner under the hero.
- **Page words:** words changed in the page editor are stored in `assets/js/pagewords.js`, one list per page.
- **Pictures:** uploaded files are stored as a path such as `assets/img/uploads/vip-1.png`. You can also paste a full web link.
- **Currency:** set `currency` to a symbol, for example `"₹"`, `"$"` or `"€"`. The site now uses `"₹"`. Leave `""` to show plain numbers.
- **Server status:** the status card reads `ip` and checks it live. No setting is needed.
- **Discord link:** change `discord` once and every button updates.
- **Colors:** the site has two colour options, blue gradient and purple gradient. The Theme button in the navigation switches them and saves the choice in the browser. Edit the gradients in `assets/css/minecraft.css`. The Minecraft look (block grid, pixel headings, blocky panels) also lives in that file.

## How checkout works

1. A visitor adds a rank or an item to the cart.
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
