/* ==========================================================================
   Valoria SMP — store catalogue
   Edit prices, names and perks here. The site reads this file on every page.
   ========================================================================== */

window.VALORIA = {
  name: "Valoria SMP",
  season: "Season 1",
  // Put the server IP here when it is public, for example "play.valoria.net".
  // Leave it empty to show "Soon".
  ip: "",
  discord: "https://discord.gg/gap5XXab9G",

  ranks: [
    {
      id: "rank-squire",
      name: "Squire",
      price: 4.99,
      tagline: "The first step into Valoria.",
      icon: "shield",
      flag: "",
      perks: [
        "Coloured chat name and Squire tag",
        "1 extra home and /spawn",
        "+10% experience from all sources",
        "Squire role in Discord",
        "Access to the donor lounge"
      ]
    },
    {
      id: "rank-knight",
      name: "Knight",
      price: 9.99,
      tagline: "Tools for the everyday adventurer.",
      icon: "sword",
      flag: "Popular",
      featured: true,
      perks: [
        "Everything in Squire",
        "3 extra homes and /back",
        "+25% experience from all sources",
        "/workbench and /enderchest on the go",
        "1 extra Plasma slot at spawn",
        "Queue priority when the server restarts"
      ]
    },
    {
      id: "rank-baron",
      name: "Baron",
      price: 19.99,
      tagline: "Build bigger, travel further.",
      icon: "castle",
      flag: "",
      perks: [
        "Everything in Knight",
        "6 extra homes and /tpahere",
        "+40% experience from all sources",
        "Custom chat prefix",
        "2 bonus Plasma keys every month",
        "Early access to new seasons"
      ]
    },
    {
      id: "rank-monarch",
      name: "Monarch",
      price: 39.99,
      tagline: "The highest rank on the server.",
      icon: "crown",
      flag: "Best value",
      perks: [
        "Everything in Baron",
        "12 extra homes and /feed",
        "+60% experience from all sources",
        "Custom join message",
        "3 Mythic item rolls every month",
        "Private Discord channel with staff",
        "Your name in /ranks forever"
      ]
    }
  ]
};
