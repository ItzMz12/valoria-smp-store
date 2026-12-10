/* ==========================================================================
   Ryzen SMP — site content
   News, roadmap, leaderboard, reviews and vote sites live here.
   Staff can edit these lists by hand. The pages read them and draw the parts.
   ========================================================================== */

window.RYZEN_CONTENT = {
  /* Season 1 news and changelog. Newest first. */
  news: [
    {
      date: "10 Dec 2026",
      tag: "Maintenance",
      title: "Season 1 world is under maintenance",
      text: "The world is closed while the team moves the server to a new host. Your builds, ranks and Plasmas stay safe. The Discord announcement has the time we come back."
    },
    {
      date: "02 Dec 2026",
      tag: "Update",
      title: "Altar PvP balance pass",
      text: "Three Altar weapons got a cooldown change. The Blood Sword heals less per hit. The Gravity Core pull is shorter. The Warden's Sword keeps its damage."
    },
    {
      date: "24 Nov 2026",
      tag: "Content",
      title: "Season 1 starts",
      text: "New world, new spawn and the full Plasma roster. Every player starts with the same kit. Ranks from this store work for the whole season."
    }
  ],

  /* What comes next. Change "state" to "done", "now" or "next". */
  roadmap: [
    { state: "now", title: "New server host", text: "Move to a host with lower ping for Asia and better uptime." },
    { state: "next", title: "Season 1 events", text: "Weekly build contest, a PvP night and a drop party at spawn." },
    { state: "next", title: "Altar boss fight", text: "A custom boss with its own arena and its own loot table." },
    { state: "done", title: "Plasma rework", text: "All 12 Plasmas now have one active and one passive ability." }
  ],

  /* Top players. Staff update this list from the in-game stats. */
  leaderboard: [
    { name: "Ryzen", plasma: "Galactic + Pulsar", kills: 412, playtime: "186h" },
    { name: "DakuKing", plasma: "Black Hole + Vampire Fang", kills: 387, playtime: "171h" },
    { name: "Aether", plasma: "Supernova + Overcharge", kills: 344, playtime: "164h" },
    { name: "Nova", plasma: "Kryptonite + Cyrofreeze", kills: 298, playtime: "152h" },
    { name: "Blaze", plasma: "Hellrain + Uranium", kills: 265, playtime: "148h" },
    { name: "Hexa", plasma: "Techtrip + Placelock", kills: 241, playtime: "139h" },
    { name: "Miko", plasma: "Pulsar + Galactic", kills: 228, playtime: "131h" },
    { name: "Void", plasma: "Black Hole + Supernova", kills: 204, playtime: "126h" },
    { name: "Sora", plasma: "Overcharge + Kryptonite", kills: 188, playtime: "118h" },
    { name: "Kira", plasma: "Vampire Fang + Hellrain", kills: 173, playtime: "112h" }
  ],

  /* Player reviews. Short quotes work best. */
  reviews: [
    { name: "Aether", rank: "MVP+", text: "The two Plasma slots make every fight different. I changed my mix three times this season and it still feels new." },
    { name: "Nova", rank: "Vip+", text: "Joined on Bedrock from my phone and it worked first try. Staff answered my ticket in ten minutes." },
    { name: "Blaze", rank: "Ryzen+", text: "No rank gives extra damage. That is why I bought one. The server stays fair for new players." },
    { name: "Miko", rank: "Vip", text: "The Altar weapons have real textures and real abilities. It does not feel like a normal survival server." }
  ],

  /* Vote sites. Replace each link with your own listing page. */
  voteSites: [
    { name: "Minecraft Server List", host: "minecraft-server-list.com", link: "https://minecraft-server-list.com/", reward: "1 vote key" },
    { name: "TopG Minecraft", host: "topg.org", link: "https://topg.org/minecraft-servers", reward: "1 vote key" },
    { name: "Minecraft-MP", host: "minecraft-mp.com", link: "https://minecraft-mp.com/", reward: "1 vote key" },
    { name: "Planet Minecraft", host: "planetminecraft.com", link: "https://www.planetminecraft.com/servers/", reward: "1 vote key" }
  ]
};
