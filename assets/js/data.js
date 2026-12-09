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
        "1 Rare Key every month",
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
        "2 Rare Keys and 1 Epic Key every month",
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
        "3 Mythic Keys every month",
        "Private Discord channel with staff",
        "Your name in /ranks forever"
      ]
    }
  ],

  keys: [
    {
      id: "key-vote",
      name: "Vote Key",
      price: 1.49,
      tagline: "Small rewards, quick open.",
      icon: "vote",
      flag: "",
      perks: [
        "1 random vote crate reward",
        "Enchanted gear and food bundles",
        "Chance for a Rare Key",
        "Instant delivery in game"
      ]
    },
    {
      id: "key-rare",
      name: "Rare Key",
      price: 3.49,
      tagline: "The core crate of the season.",
      icon: "key",
      flag: "Popular",
      featured: true,
      perks: [
        "1 rare crate reward",
        "Enchanted books and spawners",
        "Chance for a Mythic Key",
        "Instant delivery in game"
      ]
    },
    {
      id: "key-epic",
      name: "Epic Key",
      price: 5.99,
      tagline: "Better loot, better odds.",
      icon: "gem",
      flag: "",
      perks: [
        "1 epic crate reward",
        "High-tier gear and rare items",
        "Guaranteed rare drop",
        "Instant delivery in game"
      ]
    },
    {
      id: "key-mythic",
      name: "Mythic Key",
      price: 9.99,
      tagline: "The best crate on Valoria.",
      icon: "star",
      flag: "Best odds",
      perks: [
        "1 mythic crate reward",
        "Legendary tools and cosmetics",
        "Chance for a permanent rank upgrade",
        "Instant delivery in game"
      ]
    },
    {
      id: "key-bundle-rare",
      name: "Rare Bundle",
      price: 14.99,
      was: 17.45,
      tagline: "Five Rare Keys for less.",
      icon: "gift",
      flag: "Save 14%",
      perks: [
        "5x Rare Keys in one order",
        "Save $2.46 compared to single keys",
        "Instant delivery in game",
        "One free Vote Key as a thank you"
      ]
    },
    {
      id: "key-bundle",
      name: "Mythic Bundle",
      price: 44.99,
      was: 49.95,
      tagline: "Five Mythic Keys, one better price.",
      icon: "gift",
      flag: "Save 10%",
      perks: [
        "5x Mythic Keys in one order",
        "Save $4.96 compared to single keys",
        "Instant delivery in game",
        "One free Rare Key as a thank you"
      ]
    }
  ]
};
