/*
  EDIT THIS FILE to change business details, categories, products and prices.
  Values in [square brackets] are placeholders. Replace them with real details.
*/
/* Frame price list: rupees for each size. Used by the frame products below. */
var FRAME_PRICES = {
  "6x8": 249, "8x10": 399, "8x12": 449, "10x12": 469, "12x15": 649, "12x18": 749,
  "16x20": 1399, "18x20": 1599, "18x24": 1899, "20x30": 2599, "30x40": 3199
};
// Only the listed sizes, taken from the price list.
function sizes() {
  var out = {};
  Array.prototype.forEach.call(arguments, function (k) { out[k] = FRAME_PRICES[k]; });
  return out;
}

window.AURA = {
  business: {
    name: "Aura Design Studio",
    tagline: "Photo frames, events, video editing and posters",
    slogan: "Feel the aura of creativity",
    phone: "+91 80561 02342",
    whatsapp: "+91 80561 02342",   // digits only with country code, e.g. 91 followed by 10 digits
    email: ["auradesignstudio14@gmail.com", "chennaigifts28@gmail.com"],
    instagram: ["aura_design_studio._", "aura_design_studios_"], // usernames without @
    address: "[Studio address]",
    siteUrl: "https://vikki9121.github.io/aura-design-studio"                      // e.g. "https://your-domain" once you have it
  },

  // Home page headline and hanging frames. "frames" are product ids, left to right.
  // Pictures are assets/images/home/hang-<slide>-<position>.jpg
  heroSlides: [
    { title: "Your best moments, framed to stay.", text: "Custom photo frames made from your own pictures. We also cover functions, edit videos and design posters.",
      frames: ["textured-black", "sparkle-border", "classic-black"] },
    { title: "One wall, many memories.", text: "Polaroid prints and clip lights that turn a plain wall into your story.",
      frames: [{ href: "gifts.html#polaroid", alt: "Photo wall with fairy lights" }, { href: "gifts.html#polaroid", alt: "Polaroid prints on a string of lights" }, { href: "gifts.html#polaroid", alt: "LED photo clip lights" }] },
    { title: "Carry Your Memories Everywhere.", text: "Photo key chains made from your own pictures, for couples, friends and companies.",
      frames: [{ href: "gifts.html", alt: "Couple photo key chain" }, { href: "gifts.html", alt: "Printed photo key chains" }, { href: "gifts.html", alt: "Logo key chains for companies" }] }
  ],

  // Customer photos on the Home page. Show a photo only with the customer's permission.
  // quote and name stay empty until a customer really says something: never write one for them.
  testimonials: [
    { image: "assets/images/home/customer-1.jpg", caption: "Wedding portrait in a sparkle border frame", quote: "", name: "" },
    { image: "assets/images/home/customer-2.jpg", caption: "Friends photo in a textured black frame", quote: "", name: "" }
  ],

  // Customer feedback on testimonials.html. Only real words, shown with the customer's permission.
  // stars: 0 hides the stars.
  reviews: [
    {"image": "assets/images/reviews/rey.jpg", "name": "Rey", "service": "", "stars": 5, "quote": "Amazing experience! Will definitely order again."},
    {"image": "assets/images/reviews/lakshmi.jpg", "name": "Lakshmi", "service": "", "stars": 0, "quote": "Viki, you’re incredible! Thank you so much. Exactly what I was expecting happened today.\n\nWithout you, this wouldn’t have been possible. Your work is so clean and professional—the picture quality is amazing and absolutely phenomenal.\n\nAnd on top of all that, the note card was simply beautiful. Every little detail reflected your care and effort. I truly appreciate everything you did. Thank you once again!"},
    {"image": "assets/images/reviews/neha.jpg", "name": "Neha", "service": "Photo Frames", "stars": 0, "quote": "The photo frame quality was excellent! The finishing was neat, and the final product looked even better than expected. Really happy with the experience."},
    {"image": "assets/images/reviews/maddy.jpg", "name": "Maddy", "service": "Event Photography", "stars": 5, "quote": "Amazing photography and beautiful captures. Every special moment was covered perfectly. Very friendly and professional service."},
    {"image": "assets/images/reviews/rupak.jpg", "name": "Rupak", "service": "", "stars": 5, "quote": "Really loved the photo frame! The quality and finishing were excellent. Very happy with the purchase."},
    {"image": "assets/images/reviews/senthil.jpg", "name": "Senthil", "service": "", "stars": 0, "quote": "Beautiful photos and great coverage. Every special moment was captured perfectly. Highly recommended!"},
    {"image": "assets/images/reviews/kavitha.jpg", "name": "Kavitha", "service": "", "stars": 5, "quote": "Amazing video editing! The music, transitions and final output were exactly what I expected."},
    {"image": "assets/images/reviews/vasigaran.jpg", "name": "Vasigaran", "service": "", "stars": 0, "quote": "Smooth ordering process and timely delivery."}
  ],

  // Photo upload, so customers do not have to attach photos in WhatsApp.
  // From your Cloudinary account: the cloud name and an UNSIGNED upload preset. Never put an API secret here.
  upload: { cloudName: "ty0uit5x", preset: "v43pkdhc" },

  // Welcome pop-up on the Home page, shown once per visit.
  // offer and code are left empty: fill them ONLY for a real offer, e.g. offer: "10% off collage frames"
  popup: {
    enabled: true,
    delaySeconds: 4,
    title: "Welcome to Aura",
    text: "Turn a photo on your phone into a frame for your wall.",
    offer: "",
    code: "",
    points: ["Preview your photo in the frame first", "Order on WhatsApp", "No online payment needed"]
  },

  // Running banner at the top of every page. Add only real offers.
  banner: {
    enabled: true,
    messages: [
      "Preview your photo in the frame before you order",
      "Order on WhatsApp, no online payment needed",
      "Event coverage for weddings and family functions",
      "Reels, highlight videos and posters made to order"
    ]
  },

  // Shown on the FAQ, Shipping and Returns pages.
  policy: {
    deliveryAreas:  "[delivery areas]",
    deliveryCharge: "[delivery charges]",
    dispatchTime:   "[number of working days]",
    reportWindow:   "[number of days]",
    advance:        "[advance and payment terms]",
    updated:        "[date approved]"
  },

  frameCategories: [
    { id: "single",      name: "Single Photo" },
    { id: "collage",     name: "Collage" },
    { id: "wedding",     name: "Wedding" },
    { id: "baby",        name: "Baby" },
    { id: "celebration", name: "Birthday & Anniversary" },
    { id: "devotional",  name: "Devotional" }
  ],

  // Frame sizes in inches, written as portrait (w is the shorter side).
  sizes: {
    "6x8": { w: 6, h: 8, label: "6 × 8 in" },
    "8x10": { w: 8, h: 10, label: "8 × 10 in" },
    "8x12": { w: 8, h: 12, label: "8 × 12 in" },
    "10x12": { w: 10, h: 12, label: "10 × 12 in" },
    "12x15": { w: 12, h: 15, label: "12 × 15 in" },
    "12x18": { w: 12, h: 18, label: "12 × 18 in" },
    "16x20": { w: 16, h: 20, label: "16 × 20 in" },
    "18x20": { w: 18, h: 20, label: "18 × 20 in" },
    "18x24": { w: 18, h: 24, label: "18 × 24 in" },
    "20x30": { w: 20, h: 30, label: "20 × 30 in" },
    "30x40": { w: 30, h: 40, label: "30 × 40 in" }
  },

  /*
    One entry per product.
      prices : price in rupees for each size offered (size names from "sizes")
      sample : true shows a "sample" label. Set false once the prices are real.
      frame  : frame colour shown in the preview
      mat    : white border inside the frame, in inches (0 for none)
      grid   : [columns, rows] of photos in portrait; [1, 1] is a single photo
    The card image is assets/images/frames/product-<id>.jpg
  */
  frames: [
    { id: "textured-black", name: "Textured Black Frame", category: "single", featured: true,
      text: "A raised block pattern in glossy black. The preview shows the colour, not the texture.", frame: "#121212", mat: 0, grid: [1, 1],
      sample: false, prices: FRAME_PRICES },
    { id: "sparkle-border", name: "Sparkle Border Frame", category: "wedding", featured: true,
      text: "A speckled dark border for wedding and function portraits. The preview shows the colour, not the sparkle.", frame: "#2b2733", mat: 0, grid: [1, 1],
      sample: false, prices: FRAME_PRICES },
    { id: "classic-black", name: "Classic Black Frame", category: "single", featured: true,
      text: "One photo in a clean black frame.", frame: "#141414", mat: 0, grid: [1, 1],
      sample: false, prices: FRAME_PRICES },
    { id: "collage-memories", name: "Memories Collage", category: "collage", featured: true,
      text: "Four photos together in one frame.", frame: "#141414", mat: 0.5, grid: [2, 2],
      sample: false, prices: sizes("12x15", "12x18", "16x20", "18x24", "20x30") },
    { id: "wedding-keepsake", name: "Wedding Keepsake", category: "wedding",
      text: "A wide white border for your wedding portrait.", frame: "#b8912f", mat: 1.2, grid: [1, 1],
      sample: false, prices: sizes("12x18", "16x20", "18x24", "20x30", "30x40") },
    { id: "baby-first-year", name: "Baby First Year", category: "baby",
      text: "Six moments from the first year.", frame: "#f1ede4", mat: 0.4, grid: [2, 3],
      sample: false, prices: sizes("12x18", "16x20", "18x24") },
    { id: "celebration-moments", name: "Celebration Moments", category: "celebration",
      text: "Two photos for birthdays and anniversaries.", frame: "#141414", mat: 0.6, grid: [1, 2],
      sample: false, prices: sizes("8x12", "12x18", "16x20", "18x24") },
    { id: "devotional-wood", name: "Devotional Wood Frame", category: "devotional",
      text: "Your devotional picture in a warm wood-colour frame.", frame: "#6b3f1f", mat: 0, grid: [1, 1],
      sample: false, prices: sizes("6x8", "8x10", "8x12", "12x15", "12x18", "16x20") }
  ],

  /* ---------- Events ----------
     Gallery images are assets/images/events/gallery-<number>.jpg
     price: null shows "Price on enquiry". Put a number to show a price. */
  eventTypes: [
    { id: "marriage",    name: "Marriage",    text: "Muhurtham, rituals, portraits and family groups." },
    { id: "reception",   name: "Reception",   text: "Stage moments, guests and candid shots." },
    { id: "engagement",  name: "Engagement",  text: "Ring exchange and both families together." },
    { id: "birthday",    name: "Birthday",    text: "Cake cutting, decorations and happy faces." },
    { id: "babyshower",  name: "Baby Shower", text: "Ceremony, blessings and family photos." },
    { id: "other",       name: "Other Functions", text: "Housewarming, openings and get-togethers." }
  ],
  eventPackages: [
    { name: "Basic",    price: 8000,  sample: false, items: ["110 edited photos", "18-sheet premium album", "Album carry bag", "Photo calendar"] },
    { name: "Standard", price: 10000, sample: false, items: ["150 edited photos", "22-sheet premium album", "Album carry bag", "Standard photo frame", "Photo calendar"] },
    { name: "Premium",  price: 15000, sample: false, items: ["200 edited photos", "30-sheet premium album", "Album carry bag", "Standard photo frame", "Photo calendar"] }
  ],
  eventServices: [
    { name: "Pre-Wedding Shoot",     price: 7000,  sample: false, items: ["5 hours, 3 PM to 8 PM", "All raw photos with colour correction"] },
    { name: "Reception Photography", price: 15000, sample: false, items: ["200 selected photos", "25-sheet album with album bag", "Standard photo frame", "Photo calendar"] },
    { name: "Reception Videography", price: 10000, sample: false, items: ["Full video coverage", "1 to 2 hour edited video", "Delivered on a pen drive"] }
  ],
  eventGallery: [
    { n: 1, type: "marriage" }, { n: 5, type: "birthday" },
    { n: 6, type: "other" }, { n: 8, type: "birthday" }
  ],

  /* ---------- Video and Instagram editing ----------
     Sample images are assets/images/editing/sample-<number>.jpg
     link: paste the address of the finished video to make the card open it. */
  editingServices: [
    { name: "Instagram Reels",      text: "Short vertical videos cut to the beat, with text and transitions.", price: null },
    { name: "Function Highlights",  text: "A short highlight film from your wedding or function footage.", price: null },
    { name: "Full Function Video",  text: "The whole event trimmed, ordered and colour corrected.", price: null },
    { name: "Invitation Videos",    text: "Animated invitations to share on WhatsApp.", price: null },
    { name: "Business Promos",      text: "Short promotional videos for shops and services.", price: null },
    { name: "YouTube Editing",      text: "Cuts, captions and thumbnails for your channel.", price: null }
  ],
  editingSamples: [
    { n: 1, title: "Wedding reel", link: "" },
    { n: 2, title: "Birthday highlight", link: "" },
    { n: 3, title: "Invitation video", link: "" },
    { n: 4, title: "Shop promo", link: "" }
  ],

  /* ---------- Movie and series posters ----------
     Add images to assets/images/posters/movies/<category id>/ then run: python tools/add_posters.py
     prices: rupees per poster. null shows "Price on enquiry". */
  posterShop: {
    prices: { A4: null, A3: null },
    max: 50,
    categories: [
      { id: "tamil", name: "Tamil Movies" },
      { id: "hollywood", name: "Hollywood" },
      { id: "marvel", name: "Marvel" },
      { id: "dc", name: "DC" },
      { id: "series", name: "Web Series" },
      { id: "classics", name: "Cult Classics" },
      { id: "artists", name: "Artists" },
      { id: "songs", name: "Song Posters" }
    ]
  },

  /* ---------- Posters ----------
     Card images are assets/images/posters/poster-<id>.jpg */
  posterCategories: [
    { id: "invitation", name: "Invitations" },
    { id: "wishes",     name: "Wishes" },
    { id: "business",   name: "Business" },
    { id: "event",      name: "Events & Openings" }
  ],
  posters: [
    { id: "wedding-invite",  name: "Wedding Invitation Poster", category: "invitation", price: null, sample: false },
    { id: "function-invite", name: "Function Invitation",       category: "invitation", price: null, sample: false },
    { id: "birthday-wish",   name: "Birthday Wishes Poster",    category: "wishes",     price: null, sample: false },
    { id: "anniversary",     name: "Anniversary Poster",        category: "wishes",     price: null, sample: false },
    { id: "offer",           name: "Shop Offer Poster",         category: "business",   price: null, sample: false },
    { id: "opening",         name: "Grand Opening Poster",      category: "event",      price: null, sample: false }
  ],

  /* ---------- Photo gifts ----------
     Card images are assets/images/gifts/<id>.jpg. price is the starting price, upTo the highest. */
  gifts: [
    { id: "frames",       name: "Photo Frames",            price: 249, upTo: "3,199",  sample: false },
    { id: "prints",       name: "Photo Prints",            price: 10,  upTo: "100+",   sample: false },
    { id: "mugs",         name: "Photo Mugs",              price: 199, upTo: "399",    sample: false },
    { id: "keychains",    name: "Key Chains",              price: 99,  upTo: "299",    sample: false },
    { id: "crystal",      name: "Photo Crystal",           price: 399, upTo: "2,500+", sample: false },
    { id: "wooden",       name: "Wooden Frame (Laser)",    price: 399, upTo: "1,500+", sample: false },
    { id: "mirror",       name: "Magic Mirrors",           price: 399, upTo: "1,200+", sample: false },
    { id: "caricature",   name: "Caricature Cutouts",      price: 399, upTo: "1,000+", sample: false },
    { id: "clock",        name: "Photo Clocks",            price: 499, upTo: "1,200+", sample: false },
    { id: "music",        name: "Spotify Frames",          price: 399, upTo: "1,500+", sample: false },
    { id: "photo-lights", name: "Home Decor Photo Lights", price: 499, upTo: "1,500+", sample: false },
    { id: "clip-lights",  name: "Polaroid Clip Lights (12 clips with LEDs)", price: 249, sample: false },
    { id: "backcase",     name: "Phone Back Cases",        price: 199, upTo: "499",    sample: false },
    { id: "backskin",     name: "Phone Back Skins",        price: 149, upTo: "399",    sample: false }
  ],
  // Polaroid prints: price for each photo by quantity ordered.
  polaroid: [
    { qty: "10 to 20 photos", each: 18 },
    { qty: "21 to 35 photos", each: 16 },
    { qty: "36 to 50 photos", each: 13 },
    { qty: "Above 50 photos", each: 9 }
  ]
};
