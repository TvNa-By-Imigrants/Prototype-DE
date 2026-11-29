export type FeedAuthor = {
  name: string
  handle?: string
  avatar?: string
  verified?: boolean
}

/** Filter categories shared by the feed tabs and the image tag. */
export type FeedCategory = "food" | "cafe" | "events" | "volunteer" | "nightlife"
/** Adds the "All" filter chip to the post categories. */
export type FeedFilter = FeedCategory | "all"

export type FeedStats = {
  likes: number
  comments: number
  views: number
}

export type FeedPost = {
  id: string
  /** One or more photos. The card shows the first; the detail view carousels. */
  images: string[]
  title: string
  description: string
  location?: string
  /** Resolves to a `PlaceItem` for the tappable place link and Add to Plan. */
  placeId: string
  category: FeedCategory
  timestamp?: string
  tags?: string[]
  author: FeedAuthor
  stats: FeedStats
}

export const feedPosts: FeedPost[] = [
  {
    id: "feed-1",
    placeId: "cadt-community-centre",
    category: "volunteer",
    images: [
      "/assets/cadtLerkEyVan.webp",
      "/assets/museum.webp",
      "/assets/sajkoang.webp",
    ],
    title: "1000 bags of smile",
    description: "Tv cadt help ke klas tv kom dek teas ot pyouch pek all nop — come volunteer this weekend with our community!",
    location: "CADT, Chroy Changvar",
    timestamp: "2h",
    tags: ["#Community", "#Volunteer", "#PhnomPenh"],
    author: {
      name: "Chayy",
      handle: "@chayy",
      avatar: "/assets/chay.webp",
      verified: true,
    },
    stats: { likes: 210, comments: 18, views: 2400 },
  },
  {
    id: "feed-2",
    placeId: "russian-market-ttp",
    category: "events",
    images: ["/assets/klengofvintage.webp", "/assets/miMtes.webp"],
    title: "klengofvitage - Russian Market Thrift",
    description: "Come and thrift for some clothes on the weekend — a lot of heat in the racks!",
    location: "Russian Market (TTP)",
    timestamp: "4h",
    tags: ["#Vintage", "#Thrift", "#TTP"],
    author: {
      name: "Dara",
      handle: "@dara",
      avatar: "/assets/dara.webp",
      verified: true,
    },
    stats: { likes: 154, comments: 9, views: 1180 },
  },
  {
    id: "feed-3",
    placeId: "sisowath-riverside",
    category: "nightlife",
    images: ["/assets/goons.webp"],
    title: "WalkStreet Riverside",
    description: "Tv walk street pherk cocktail jis tuk pel weekend — riverside night vibes hit different.",
    location: "Sisowath Quay",
    timestamp: "6h",
    tags: ["#Riverside", "#Cocktails", "#Weekend"],
    author: {
      name: "Sophea",
      handle: "@sophea",
      avatar: "/assets/sophea.webp",
      verified: false,
    },
    stats: { likes: 98, comments: 6, views: 860 },
  },
  {
    id: "feed-4",
    placeId: "tsutaya-bkk1",
    category: "cafe",
    images: ["/assets/tsutayabookstore.webp", "/assets/miteanh.webp"],
    title: "Tatsuya Bookstore Cafe Matcha",
    description: "Pherk matcha open your macbook listen to CAS on wired earphones and read books — performative boss vibes.",
    location: "BKK1, Street 240",
    timestamp: "8h",
    tags: ["#Matcha", "#CoffeeShop", "#StudySpot"],
    author: {
      name: "Ashxioo",
      handle: "@ashxioo",
      avatar: "/assets/ashxio.webp",
      verified: true,
    },
    stats: { likes: 132, comments: 11, views: 1530 },
  },
  {
    id: "feed-5",
    placeId: "kohnorea-riverside",
    category: "events",
    images: ["/assets/noreaRiverSide.webp", "/assets/visitPhnomPenh.webp"],
    title: "Koh Norea Evening Walk",
    description: "Evening stroll after assignments and exams — watching the sun dip behind the bridge with zero stress.",
    location: "Koh Norea Promenade",
    timestamp: "12h",
    tags: ["#KohNorea", "#EveningWalk", "#Sunset"],
    author: {
      name: "Vichea",
      handle: "@vichea",
      avatar: "/assets/vichea.webp",
      verified: true,
    },
    stats: { likes: 184, comments: 15, views: 1920 },
  },
  {
    id: "feed-6",
    placeId: "fun-mall-tk",
    category: "food",
    images: ["/assets/kaixin.webp"],
    title: "Kaixin Hotpot with the Squad",
    description: "Hotpot zin at Fun Mall. Double-broth setup and endless dipping sauces before a movie night.",
    location: "Fun Mall, Toul Kork",
    timestamp: "1d",
    tags: ["#Hotpot", "#Dinner", "#FunMall"],
    author: {
      name: "Dara",
      handle: "@dara",
      avatar: "/assets/dara.webp",
      verified: true,
    },
    stats: { likes: 230, comments: 24, views: 2400 },
  },
  {
    id: "feed-7",
    placeId: "coconut-park-cafe",
    category: "cafe",
    images: ["/assets/coconutpark.webp"],
    title: "Coconut Park Cycling Sunday",
    description: "Breezy bike track and morning cold brew by the river. Great place to recharge before Monday.",
    location: "Coconut Park, Koh Pich",
    timestamp: "2d",
    tags: ["#Park", "#Cycling", "#KohPich"],
    author: {
      name: "Chayy",
      handle: "@chayy",
      avatar: "/assets/chay.webp",
      verified: true,
    },
    stats: { likes: 175, comments: 12, views: 1680 },
  },
  {
    id: "feed-8",
    placeId: "playroom-arcade",
    category: "nightlife",
    images: ["/assets/playroom.webp"],
    title: "Playroom Toul Kork High Score",
    description: "Rhythm arcade machines and Mario Kart with friends. AC is icy cold on hot afternoons.",
    location: "Playroom, Toul Kork",
    timestamp: "3d",
    tags: ["#Arcade", "#Gaming", "#ToulKork"],
    author: {
      name: "Sophea",
      handle: "@sophea",
      avatar: "/assets/sophea.webp",
      verified: false,
    },
    stats: { likes: 142, comments: 8, views: 1350 },
  },
]
