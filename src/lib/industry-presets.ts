export interface IndustryPresetCategory {
  name: string;
  slug: string;
  description: string;
  icon: string;
  subcategories: { name: string; slug: string; description: string }[];
}

export interface IndustryPreset {
  key: string;
  name: string;
  description: string;
  categories: IndustryPresetCategory[];
}

export const INDUSTRY_PRESETS: IndustryPreset[] = [
  {
    key: "fashion-apparel",
    name: "Fashion & Apparel",
    description: "Clothing, footwear, bags, accessories, and jewellery.",
    categories: [
      {
        name: "Men",
        slug: "men",
        description: "Men's clothing, shirts, trousers, and outerwear.",
        icon: "shirt",
        subcategories: [
          { name: "Clothing", slug: "men-clothing", description: "Shirts, t-shirts, jackets, and trousers." },
          { name: "Shoes", slug: "men-shoes", description: "Sneakers, formal shoes, and boots." },
        ],
      },
      {
        name: "Women",
        slug: "women",
        description: "Women's apparel, dresses, tops, and ethnic wear.",
        icon: "sparkles",
        subcategories: [
          { name: "Clothing", slug: "women-clothing", description: "Dresses, tops, kurtis, and outerwear." },
          { name: "Shoes", slug: "women-shoes", description: "Heels, flats, and sneakers." },
        ],
      },
      {
        name: "Kids",
        slug: "kids",
        description: "Everyday clothing and footwear for kids.",
        icon: "smile",
        subcategories: [],
      },
      {
        name: "Bags & Accessories",
        slug: "bags-accessories",
        description: "Backpacks, handbags, belts, wallets, and sunglasses.",
        icon: "shopping-bag",
        subcategories: [
          { name: "Bags", slug: "bags", description: "Backpacks, totes, and travel bags." },
          { name: "Accessories", slug: "accessories", description: "Belts, watches, and eyewear." },
          { name: "Jewellery", slug: "jewellery", description: "Necklaces, rings, and earrings." },
        ],
      },
    ],
  },
  {
    key: "electronics-tech",
    name: "Electronics & Technology",
    description: "Mobile phones, laptops, audio, cameras, and smart home.",
    categories: [
      {
        name: "Mobile Phones",
        slug: "mobile-phones",
        description: "Smartphones, cases, chargers, and power banks.",
        icon: "smartphone",
        subcategories: [],
      },
      {
        name: "Laptops & Computers",
        slug: "laptops-computers",
        description: "Laptops, desktops, monitors, and peripherals.",
        icon: "laptop",
        subcategories: [],
      },
      {
        name: "Audio & Headphones",
        slug: "audio-headphones",
        description: "Wireless headphones, earbuds, and speakers.",
        icon: "headphones",
        subcategories: [],
      },
      {
        name: "Cameras & Smart Home",
        slug: "cameras-smart-home",
        description: "Digital cameras, smart lights, and security.",
        icon: "camera",
        subcategories: [],
      },
    ],
  },
  {
    key: "home-living",
    name: "Home & Living",
    description: "Furniture, kitchen & dining, decor, lighting, and bedding.",
    categories: [
      { name: "Furniture", slug: "furniture", description: "Sofas, tables, chairs, and shelving.", icon: "armchair", subcategories: [] },
      { name: "Kitchen & Dining", slug: "kitchen-dining", description: "Cookware, tableware, and appliances.", icon: "utensils", subcategories: [] },
      { name: "Home Decor & Lighting", slug: "home-decor-lighting", description: "Lamps, wall art, and accents.", icon: "lamp", subcategories: [] },
      { name: "Bedding & Storage", slug: "bedding-storage", description: "Sheets, pillows, and organizers.", icon: "bed", subcategories: [] },
    ],
  },
  {
    key: "grocery-food",
    name: "Grocery & Food",
    description: "Fresh produce, food grains, snacks, beverages, and dairy.",
    categories: [
      { name: "Fruits & Vegetables", slug: "fruits-vegetables", description: "Fresh seasonal fruits and vegetables.", icon: "apple", subcategories: [] },
      { name: "Food Grains & Cooking", slug: "food-grains-cooking", description: "Rice, lentils, oils, and spices.", icon: "wheat", subcategories: [] },
      { name: "Snacks & Beverages", slug: "snacks-beverages", description: "Tea, coffee, juices, and packaged snacks.", icon: "coffee", subcategories: [] },
      { name: "Dairy & Bakery", slug: "dairy-bakery", description: "Milk, cheese, bread, and pastries.", icon: "croissant", subcategories: [] },
    ],
  },
  {
    key: "beauty-personal-care",
    name: "Beauty & Personal Care",
    description: "Skincare, haircare, makeup, fragrances, and grooming.",
    categories: [
      { name: "Skincare", slug: "skincare", description: "Cleansers, serums, and moisturizers.", icon: "droplets", subcategories: [] },
      { name: "Haircare", slug: "haircare", description: "Shampoos, conditioners, and styling.", icon: "sparkles", subcategories: [] },
      { name: "Makeup & Fragrances", slug: "makeup-fragrances", description: "Cosmetics and perfumes.", icon: "heart", subcategories: [] },
      { name: "Bath, Body & Grooming", slug: "bath-body-grooming", description: "Soaps, lotions, and grooming kits.", icon: "sun", subcategories: [] },
    ],
  },
  {
    key: "health-wellness",
    name: "Health & Wellness",
    description: "Personal wellness, fitness equipment, and medical supplies.",
    categories: [
      { name: "Personal Wellness", slug: "personal-wellness", description: "Vitamins, supplements, and wellness.", icon: "heart-pulse", subcategories: [] },
      { name: "Fitness Equipment", slug: "fitness-equipment", description: "Weights, yoga mats, and resistance bands.", icon: "dumbbell", subcategories: [] },
      { name: "Health Accessories", slug: "health-accessories", description: "Monitors, braces, and recovery tools.", icon: "activity", subcategories: [] },
      { name: "Medical Equipment", slug: "medical-equipment", description: "First aid, thermometers, and oximeters.", icon: "stethoscope", subcategories: [] },
    ],
  },
  {
    key: "sports-outdoors",
    name: "Sports & Outdoors",
    description: "Sports gear, cycling, camping, and outdoor accessories.",
    categories: [
      { name: "Sports Equipment", slug: "sports-equipment", description: "Football, cricket, badminton, and gear.", icon: "trophy", subcategories: [] },
      { name: "Fitness & Training", slug: "fitness-training", description: "Gym apparel and training accessories.", icon: "dumbbell", subcategories: [] },
      { name: "Cycling & Camping", slug: "cycling-camping", description: "Tents, sleeping bags, and bike gear.", icon: "tent", subcategories: [] },
      { name: "Outdoor Accessories", slug: "outdoor-accessories", description: "Bottles, headlamps, and backpacks.", icon: "compass", subcategories: [] },
    ],
  },
  {
    key: "automotive",
    name: "Automotive",
    description: "Car & motorcycle accessories, spare parts, lubricants, and tools.",
    categories: [
      { name: "Car Accessories", slug: "car-accessories", description: "Seat covers, chargers, and dash cams.", icon: "car", subcategories: [] },
      { name: "Motorcycle Accessories", slug: "motorcycle-accessories", description: "Helmets, gloves, and riding gear.", icon: "bike", subcategories: [] },
      { name: "Spare Parts & Lubricants", slug: "spare-parts-lubricants", description: "Engine oils, filters, and brake pads.", icon: "wrench", subcategories: [] },
      { name: "Garage Tools", slug: "garage-tools", description: "Toolkits, inflators, and cleaning.", icon: "hammer", subcategories: [] },
    ],
  },
  {
    key: "books-stationery",
    name: "Books & Stationery",
    description: "Books, notebooks, stationery, and office supplies.",
    categories: [
      { name: "Books", slug: "books", description: "Fiction, non-fiction, and academic books.", icon: "book-open", subcategories: [] },
      { name: "Notebooks & Stationery", slug: "notebooks-stationery", description: "Journals, pens, and art supplies.", icon: "pen-tool", subcategories: [] },
      { name: "Office Supplies", slug: "office-supplies", description: "Desk organizers, paper, and printers.", icon: "briefcase", subcategories: [] },
      { name: "Educational Materials", slug: "educational-materials", description: "Study guides and learning kits.", icon: "graduation-cap", subcategories: [] },
    ],
  },
  {
    key: "baby-kids-toys",
    name: "Baby, Kids & Toys",
    description: "Baby care, clothing, toys, games, and school essentials.",
    categories: [
      { name: "Baby Care", slug: "baby-care", description: "Diapers, feeding, and baby skincare.", icon: "baby", subcategories: [] },
      { name: "Baby Clothing", slug: "baby-clothing", description: "Soft onesies, rompers, and blankets.", icon: "shirt", subcategories: [] },
      { name: "Toys & Games", slug: "toys-games", description: "Educational toys, puzzles, and board games.", icon: "gamepad-2", subcategories: [] },
      { name: "School Essentials", slug: "school-essentials", description: "School bags, lunchboxes, and bottles.", icon: "backpack", subcategories: [] },
    ],
  },
  {
    key: "furniture-hardware",
    name: "Furniture & Hardware",
    description: "Furniture, building materials, hardware, tools, and electrical.",
    categories: [
      { name: "Home & Office Furniture", slug: "home-office-furniture", description: "Desks, chairs, and cabinets.", icon: "armchair", subcategories: [] },
      { name: "Building Materials", slug: "building-materials", description: "Tiles, paints, and fittings.", icon: "layers", subcategories: [] },
      { name: "Hardware & Tools", slug: "hardware-tools", description: "Power tools, fasteners, and locks.", icon: "wrench", subcategories: [] },
      { name: "Electrical Supplies", slug: "electrical-supplies", description: "Switches, cables, and LED fixtures.", icon: "zap", subcategories: [] },
    ],
  },
  {
    key: "jewellery-gifts",
    name: "Jewellery & Gifts",
    description: "Jewellery, watches, gifts, and handmade products.",
    categories: [
      { name: "Jewellery", slug: "jewellery", description: "Rings, necklaces, bracelets, and earrings.", icon: "gem", subcategories: [] },
      { name: "Watches", slug: "watches", description: "Analog, digital, and luxury timepieces.", icon: "watch", subcategories: [] },
      { name: "Gift Hampers", slug: "gift-hampers", description: "Curated gift boxes for every occasion.", icon: "gift", subcategories: [] },
      { name: "Handmade & Crafts", slug: "handmade-crafts", description: "Artisan-made decor and keepsakes.", icon: "palette", subcategories: [] },
    ],
  },
  {
    key: "pet-supplies",
    name: "Pet Supplies",
    description: "Pet food, accessories, grooming, and pet care.",
    categories: [
      { name: "Pet Food", slug: "pet-food", description: "Dog, cat, and small pet nutrition.", icon: "bone", subcategories: [] },
      { name: "Pet Accessories", slug: "pet-accessories", description: "Collars, leashes, beds, and toys.", icon: "paw-print", subcategories: [] },
      { name: "Grooming & Care", slug: "pet-grooming-care", description: "Shampoos, brushes, and supplements.", icon: "heart", subcategories: [] },
    ],
  },
  {
    key: "wholesale-b2b",
    name: "Wholesale & B2B",
    description: "Bulk products, business supplies, packaging, and equipment.",
    categories: [
      { name: "Bulk Products", slug: "bulk-products", description: "Case-lot and wholesale inventory.", icon: "boxes", subcategories: [] },
      { name: "Business Supplies", slug: "business-supplies", description: "POS paper, uniforms, and supplies.", icon: "building-2", subcategories: [] },
      { name: "Packaging", slug: "packaging", description: "Boxes, mailers, tape, and labels.", icon: "package", subcategories: [] },
      { name: "Commercial Equipment", slug: "commercial-equipment", description: "Industrial and retail machinery.", icon: "factory", subcategories: [] },
    ],
  },
  {
    key: "digital-products",
    name: "Digital Products & Services",
    description: "Software, digital downloads, online courses, and subscriptions.",
    categories: [
      { name: "Software & Licenses", slug: "software-licenses", description: "Productivity apps and license keys.", icon: "code", subcategories: [] },
      { name: "Digital Downloads", slug: "digital-downloads", description: "Templates, e-books, and design assets.", icon: "download", subcategories: [] },
      { name: "Online Courses", slug: "online-courses", description: "Self-paced video courses and workshops.", icon: "video", subcategories: [] },
      { name: "Subscriptions & Services", slug: "subscriptions-services", description: "Memberships and consulting packages.", icon: "repeat", subcategories: [] },
    ],
  },
];
