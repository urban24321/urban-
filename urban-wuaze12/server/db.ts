import Database from 'better-sqlite3';
import path from 'path';
import type {
  Category,
  ChatMessage,
  ChatThread,
  CollectionKey,
  CustomerRequest,
  EmailInquiry,
  GraphicStyle,
  Product,
  ProductColor,
  RequestItem,
  RequestStatus,
  SilhouetteType,
} from '../src/types.ts';

const DB_PATH = path.resolve(process.cwd(), 'urban_wuaze.db');
const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    collection_key TEXT NOT NULL,
    description TEXT NOT NULL,
    image_url TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    collection TEXT NOT NULL,
    subcategory_slug TEXT NOT NULL,
    description TEXT NOT NULL,
    price_usd REAL NOT NULL,
    rating REAL NOT NULL DEFAULT 4.8,
    review_count INTEGER NOT NULL DEFAULT 100,
    silhouette TEXT NOT NULL,
    graphic_style TEXT NOT NULL DEFAULT 'script',
    colors_json TEXT NOT NULL,
    sizes_json TEXT NOT NULL,
    material TEXT NOT NULL,
    min_quantity INTEGER NOT NULL DEFAULT 1,
    customizable INTEGER NOT NULL DEFAULT 1,
    is_bestseller INTEGER NOT NULL DEFAULT 0,
    bestseller_order INTEGER NOT NULL DEFAULT 99,
    studio_image TEXT,
    lifestyle_image TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tracking_code TEXT UNIQUE NOT NULL,
    status TEXT NOT NULL DEFAULT 'New Request',
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    organization TEXT NOT NULL DEFAULT '',
    items_json TEXT NOT NULL,
    customization_notes TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL DEFAULT '',
    attachment_urls_json TEXT NOT NULL DEFAULT '[]',
    admin_notes TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS chat_threads (
    thread_id TEXT PRIMARY KEY,
    visitor_token TEXT NOT NULL,
    visitor_name TEXT NOT NULL,
    visitor_email TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'open',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS chat_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    thread_id TEXT NOT NULL,
    sender_role TEXT NOT NULL,
    message_text TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (thread_id) REFERENCES chat_threads(thread_id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS email_inquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    organization TEXT NOT NULL DEFAULT '',
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'New',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS admin_settings (
    id TEXT PRIMARY KEY,
    password_hash TEXT NOT NULL,
    password_salt TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

const COLORS = {
  cream: { name: 'Warm Cream', hex: '#F3DEC5' },
  green: { name: 'Forest Green', hex: '#0D4A36' },
  burgundy: { name: 'Burgundy', hex: '#6E1423' },
  navy: { name: 'Navy Blue', hex: '#15233E' },
  black: { name: 'Jet Black', hex: '#18181B' },
  pink: { name: 'Soft Pink', hex: '#F6C1CC' },
  peach: { name: 'Sandstone Cream', hex: '#F7DFC4' },
  charcoal: { name: 'Charcoal Slate', hex: '#374151' },
  white: { name: 'Chalk White', hex: '#F8FAFC' },
  lightGreen: { name: 'Light Green', hex: '#A3B18A' },
  brown: { name: 'Rich Brown', hex: '#6F4E37' },
};

const productCols = db.prepare(`PRAGMA table_info(products)`).all() as Array<{ name: string }>;
if (!productCols.some((c) => c.name === 'studio_image')) {
  db.exec(`ALTER TABLE products ADD COLUMN studio_image TEXT`);
}

const SEED_CATEGORIES: Array<Omit<Category, 'id'>> = [
  // Men's 3 unique subcategories
  {
    slug: 'mens-hoodies',
    title: "Men's Hoodies",
    collectionKey: 'men',
    description: 'Distinct heavyweight pullover, streetwear full-zip, and branded matte hoodies tailored for men.',
    imageUrl: '/src/assets/images/model_man_classic_logo_hoodie_1795869184331.jpg',
    sortOrder: 1,
  },
  {
    slug: 'mens-sweatshirts',
    title: "Men's Sweatshirts",
    collectionKey: 'men',
    description: 'Hood-free heavyweight round-neck crewneck sweatshirts engineered for structured everyday layering.',
    imageUrl: '/src/assets/images/model_man_crewneck_sweatshirt_1795869185201.jpg',
    sortOrder: 2,
  },
  {
    slug: 'mens-tshirts',
    title: "Men's T-Shirts",
    collectionKey: 'men',
    description: '260gsm combed organic jersey tees with crisp mock-rib neckline and Urban Wuaze chest script.',
    imageUrl: '/src/assets/images/model_everyday_tee_matched_1795871024646.jpg',
    sortOrder: 3,
  },
  // Women's 2 core categories
  {
    slug: 'womens-cardigans',
    title: "Women's Cardigans",
    collectionKey: 'women',
    description: 'Light green women’s knit cardigans featuring tortoiseshell buttons and premium knit texture.',
    imageUrl: '/src/assets/images/model_blush_branded_1795871023744.jpg',
    sortOrder: 5,
  },
  {
    slug: 'womens-sweaters',
    title: "Women's Sweaters",
    collectionKey: 'women',
    description: 'Rich brown women’s ribbed turtleneck sweaters crafted with ultra-soft stretch cotton.',
    imageUrl: '/src/assets/images/model_hoodie_sandstone_1795868170648.jpg',
    sortOrder: 6,
  },
  // Group Trip Essentials 3 subcategories
  {
    slug: 'matching-group-hoodies',
    title: 'Matching Group Hoodies',
    collectionKey: 'group-trips',
    description: 'Coordinated multi-colorway group hoodies engineered for European tours and student cohorts.',
    imageUrl: '/src/assets/images/collection_group_hoodies_1795865133280.jpg',
    sortOrder: 13,
  },
  {
    slug: 'class-of-2027-collections',
    title: 'Class of 2027 Collections',
    collectionKey: 'group-trips',
    description: 'Signature graduating class hoodies and leavers apparel with custom student roster backs.',
    imageUrl: '/src/assets/images/promo_europe_school_trip_1795865132048.jpg',
    sortOrder: 14,
  },
  {
    slug: 'group-accessories',
    title: 'Group Accessories',
    collectionKey: 'group-trips',
    description: 'Matched UW headwear and heavy canvas tote bundles curated for tour leaders and groups.',
    imageUrl: '/src/assets/images/accessories_uw_connected_logo_1795866776902.jpg',
    sortOrder: 15,
  },
  // Accessories 4 subcategories
  {
    slug: 'uw-caps',
    title: 'UW Caps',
    collectionKey: 'accessories',
    description: 'Structured 6-panel navy cotton twill caps with 3D raised white UW embroidery.',
    imageUrl: '/assets/products/uw-cap.webp',
    sortOrder: 16,
  },
  {
    slug: 'tote-bags',
    title: 'Tote Bags',
    collectionKey: 'accessories',
    description: '16oz heavy natural canvas carryalls with crisp black connected UW monogram.',
    imageUrl: '/assets/products/tote-bag.webp',
    sortOrder: 17,
  },
  {
    slug: 'backpacks',
    title: 'Backpacks',
    collectionKey: 'accessories',
    description: 'Weather-resistant matte black roll-top commuter backpack with padded 16-inch laptop sleeve.',
    imageUrl: '/src/assets/images/studio_backpack_uw_1795868169306.jpg',
    sortOrder: 18,
  },
  {
    slug: 'custom-accessories',
    title: 'Custom Accessories',
    collectionKey: 'accessories',
    description: 'Unbranded heavyweight twill cap and canvas tote kit ready for custom group crests.',
    imageUrl: '/src/assets/images/studio_accessories_cap_tote_1795865134782.jpg',
    sortOrder: 19,
  },
];

interface SeedProduct {
  slug: string;
  name: string;
  collection: CollectionKey;
  subcategorySlug: string;
  description: string;
  priceUsd: number;
  rating: number;
  reviewCount: number;
  silhouette: SilhouetteType;
  graphicStyle: GraphicStyle;
  colors: ProductColor[];
  sizes: string[];
  material: string;
  minQuantity: number;
  customizable: boolean;
  isBestseller: boolean;
  bestsellerOrder: number;
  studioImage: string | null;
  lifestyleImage: string | null;
}

const SEED_PRODUCTS: SeedProduct[] = [
  // 1. Classic Logo Hoodie (Men's — Ivory-Oatmeal classic pullover hoodie, 100% matched studio + male model)
  {
    slug: 'classic-logo-hoodie',
    name: 'Classic Logo Hoodie',
    collection: 'men',
    subcategorySlug: 'mens-hoodies',
    description: 'Our classic ivory-oatmeal pullover hoodie featuring thick knotted cream drawstrings, deep kangaroo pocket, double-lined hood, and centered black Urban Wuaze script logo.',
    priceUsd: 49.99,
    rating: 4.9,
    reviewCount: 240,
    silhouette: 'hoodie',
    graphicStyle: 'script',
    colors: [COLORS.cream],
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    material: '420gsm 100% Organic Brushed Cotton Fleece',
    minQuantity: 1,
    customizable: true,
    isBestseller: true,
    bestsellerOrder: 1,
    studioImage: '/src/assets/images/studio_classic_logo_hoodie_1795871020609.jpg',
    lifestyleImage: '/src/assets/images/model_man_classic_logo_hoodie_1795869184331.jpg',
  },
  // 2. Urban Wuaze Hoodie (Men's — Forest Green full-zip streetwear hoodie, 100% matched)
  {
    slug: 'urban-wuaze-hoodie',
    name: 'Urban Wuaze Hoodie',
    collection: 'men',
    subcategorySlug: 'mens-hoodies',
    description: 'Boxy deep forest green streetwear full-zip hoodie featuring an antique silver metal zipper, split kangaroo pockets, and bold arched cream-white URBAN WUAZE chest branding.',
    priceUsd: 58.99,
    rating: 4.9,
    reviewCount: 195,
    silhouette: 'zip-hoodie',
    graphicStyle: 'campus',
    colors: [COLORS.green],
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    material: '460gsm Heavyweight Boxy Streetwear Fleece',
    minQuantity: 1,
    customizable: true,
    isBestseller: true,
    bestsellerOrder: 2,
    studioImage: '/src/assets/images/studio_urban_wuaze_street_hoodie_1795869183908.jpg',
    lifestyleImage: '/src/assets/images/model_man_urban_wuaze_hoodie_1795869184614.jpg',
  },
  // 3. Blush Studio Hoodie (Women's — Soft Pink oversized drawcord-free hoodie with Urban Wuaze script, 100% matched)
  {
    slug: 'blush-studio-hoodie',
    name: 'Blush Studio Hoodie',
    collection: 'women',
    subcategorySlug: 'womens-hoodies',
    description: 'Signature Soft Pink oversized women’s fleece hoodie built without drawstrings for a clean drape, finished with crisp charcoal-black Urban Wuaze chest script.',
    priceUsd: 52.99,
    rating: 4.9,
    reviewCount: 204,
    silhouette: 'hoodie',
    graphicStyle: 'script',
    colors: [COLORS.pink],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    material: '410gsm Ultra-Soft Brushed Cotton',
    minQuantity: 1,
    customizable: true,
    isBestseller: true,
    bestsellerOrder: 3,
    studioImage: '/src/assets/images/studio_blush_branded_1795871023791.jpg',
    lifestyleImage: '/src/assets/images/model_blush_branded_1795871023744.jpg',
  },
  // 4. Crewneck Sweatshirt (Men's — Hoodless round-neck burgundy sweatshirt, 100% matched)
  {
    slug: 'crewneck-sweatshirt',
    name: 'Crewneck Sweatshirt',
    collection: 'men',
    subcategorySlug: 'mens-sweatshirts',
    description: 'Structured rich burgundy crewneck sweatshirt with a ribbed round neckline, no hood, no drawstrings, and crisp white Urban Wuaze chest embroidery.',
    priceUsd: 44.99,
    rating: 4.8,
    reviewCount: 212,
    silhouette: 'sweatshirt',
    graphicStyle: 'script',
    colors: [COLORS.burgundy],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    material: '400gsm Loopback French Terry Cotton',
    minQuantity: 1,
    customizable: true,
    isBestseller: true,
    bestsellerOrder: 4,
    studioImage: '/src/assets/images/studio_sweatshirt_burgundy_1795868168677.jpg',
    lifestyleImage: '/src/assets/images/model_man_crewneck_sweatshirt_1795869185201.jpg',
  },

  // 6. UW Cap (Accessories — 100% matched)
  {
    slug: 'uw-cap',
    name: 'UW Cap',
    collection: 'accessories',
    subcategorySlug: 'uw-caps',
    description: 'Structured 6-panel navy twill dad cap finished with bold raised white connected UW embroidery and adjustable brass strap.',
    priceUsd: 19.99,
    rating: 4.7,
    reviewCount: 310,
    silhouette: 'cap',
    graphicStyle: 'monogram',
    colors: [COLORS.navy],
    sizes: ['One Size'],
    material: '100% Brushed Heavyweight Cotton Twill',
    minQuantity: 1,
    customizable: true,
    isBestseller: true,
    bestsellerOrder: 6,
    studioImage: '/assets/products/uw-cap.webp',
    lifestyleImage: '/src/assets/images/model_cap_tote_uw_1795868172072.jpg',
  },
  // 7. Tote Bag (Accessories — 100% matched)
  {
    slug: 'tote-bag',
    name: 'Tote Bag',
    collection: 'accessories',
    subcategorySlug: 'tote-bags',
    description: '16oz heavy unbleached canvas tote bag with reinforced box-stitched handles and bold black connected UW monogram.',
    priceUsd: 14.99,
    rating: 4.9,
    reviewCount: 284,
    silhouette: 'tote',
    graphicStyle: 'monogram',
    colors: [COLORS.cream],
    sizes: ['One Size'],
    material: '16oz Natural Unbleached Cotton Canvas',
    minQuantity: 1,
    customizable: true,
    isBestseller: true,
    bestsellerOrder: 7,
    studioImage: '/assets/products/tote-bag.webp',
    lifestyleImage: '/src/assets/images/model_cap_tote_uw_1795868172072.jpg',
  },
  // 8. Stealth Noir Pullover (Men's — Drawcord-free matte black hoodie with crisp white Urban Wuaze script, 100% matched)
  {
    slug: 'stealth-noir-hoodie',
    name: 'Stealth Noir Pullover',
    collection: 'men',
    subcategorySlug: 'mens-hoodies',
    description: 'Architectural drawcord-free matte black pullover hoodie finished with crisp centered white Urban Wuaze chest script and structured double-lined hood.',
    priceUsd: 56.0,
    rating: 4.9,
    reviewCount: 148,
    silhouette: 'hoodie',
    graphicStyle: 'script',
    colors: [COLORS.black],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    material: '460gsm Heavyweight Cotton Fleece',
    minQuantity: 1,
    customizable: true,
    isBestseller: false,
    bestsellerOrder: 8,
    studioImage: '/src/assets/images/studio_stealth_noir_hoodie_1795869182941.jpg',
    lifestyleImage: '/src/assets/images/model_stealth_noir_branded_1795871022549.jpg',
  },
  // 9. Everyday Heavyweight Tee (Men's — Boxy jet-black cotton t-shirt with single-line white Urban Wuaze script, 100% matched)
  {
    slug: 'everyday-heavy-tee-men',
    name: 'Everyday Heavyweight Tee',
    collection: 'men',
    subcategorySlug: 'mens-tshirts',
    description: '260gsm boxy jet-black streetwear t-shirt with thick mock-rib collar and clean single-line white Urban Wuaze chest script.',
    priceUsd: 29.99,
    rating: 4.8,
    reviewCount: 152,
    silhouette: 'tshirt',
    graphicStyle: 'script',
    colors: [COLORS.black],
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    material: '260gsm 100% Combed Organic Cotton',
    minQuantity: 1,
    customizable: true,
    isBestseller: false,
    bestsellerOrder: 9,
    studioImage: '/src/assets/images/studio_tshirt_black_1795868169580.jpg',
    lifestyleImage: '/src/assets/images/model_everyday_tee_matched_1795871024646.jpg',
  },

  // 2 Unique Women's Collection Products
  {
    slug: 'light-green-womens-cardigan',
    name: "Light Green Women's Cardigan",
    collection: 'women',
    subcategorySlug: 'womens-cardigans',
    description: 'Light green women’s knit cardigan featuring tortoiseshell buttons, ribbed placket, and subtle Urban Wuaze script embroidery.',
    priceUsd: 58.0,
    rating: 4.9,
    reviewCount: 124,
    silhouette: 'sweatshirt',
    graphicStyle: 'script',
    colors: [COLORS.lightGreen],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    material: '380gsm Organic Cotton Knit',
    minQuantity: 1,
    customizable: true,
    isBestseller: true,
    bestsellerOrder: 1,
    studioImage: '/src/assets/images/studio_uw_cream_hoodie_1795871020775.jpg',
    lifestyleImage: '/src/assets/images/model_blush_branded_1795871023744.jpg',
  },
  {
    slug: 'brown-womens-turtleneck',
    name: "Brown Women's Turtleneck Sweater",
    collection: 'women',
    subcategorySlug: 'womens-sweaters',
    description: 'Rich brown women’s ribbed turtleneck sweater crafted with ultra-soft stretch cotton jersey and tonal Urban Wuaze monogram chest stitch.',
    priceUsd: 54.0,
    rating: 4.8,
    reviewCount: 102,
    silhouette: 'sweatshirt',
    graphicStyle: 'monogram',
    colors: [COLORS.brown],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    material: '350gsm Cotton-Cashmere Blend Rib',
    minQuantity: 1,
    customizable: true,
    isBestseller: true,
    bestsellerOrder: 2,
    studioImage: '/src/assets/images/studio_sweatshirt_burgundy_1795868168677.jpg',
    lifestyleImage: '/src/assets/images/model_hoodie_sandstone_1795868170648.jpg',
  },
  // 26-28. Group Trip Essentials
  {
    slug: 'eu-tour-matching-hoodie',
    name: 'Euro Tour Matching Hoodie',
    collection: 'group-trips',
    subcategorySlug: 'matching-group-hoodies',
    description: 'Coordinated 4-color group hoodies (Jet Black, Warm Cream, Forest Green, Navy Blue) tailored for school trips and European city tours.',
    priceUsd: 42.0,
    rating: 4.9,
    reviewCount: 342,
    silhouette: 'hoodie',
    graphicStyle: 'monogram',
    colors: [COLORS.green, COLORS.cream, COLORS.navy, COLORS.black],
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    material: '400gsm Durable Travel Fleece',
    minQuantity: 10,
    customizable: true,
    isBestseller: false,
    bestsellerOrder: 26,
    studioImage: '/src/assets/images/collection_group_hoodies_1795865133280.jpg',
    lifestyleImage: '/src/assets/images/hero_urban_wuaze_uw_cap_tote_1795866636386.jpg',
  },
  {
    slug: 'class-of-2027-leavers-hoodie',
    name: 'Class of 2027 Leavers Hoodie',
    collection: 'group-trips',
    subcategorySlug: 'class-of-2027-collections',
    description: 'Commemorative graduating cohort hoodie set with custom student roster typography across the back for school trips and leavers.',
    priceUsd: 43.99,
    rating: 5.0,
    reviewCount: 410,
    silhouette: 'hoodie',
    graphicStyle: 'class2027',
    colors: [COLORS.cream, COLORS.black, COLORS.green, COLORS.navy, COLORS.burgundy],
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    material: '420gsm Premium Commemorative Fleece',
    minQuantity: 12,
    customizable: true,
    isBestseller: false,
    bestsellerOrder: 27,
    studioImage: '/src/assets/images/promo_europe_school_trip_1795865132048.jpg',
    lifestyleImage: null,
  },
  {
    slug: 'group-tour-cap-pack',
    name: 'Group Tour Cap & Tote Pack',
    collection: 'group-trips',
    subcategorySlug: 'group-accessories',
    description: 'Matched excursion Navy UW cap and heavy natural canvas UW tote bundle built for school tour leaders and students.',
    priceUsd: 32.0,
    rating: 4.8,
    reviewCount: 145,
    silhouette: 'cap',
    graphicStyle: 'monogram',
    colors: [COLORS.navy, COLORS.cream],
    sizes: ['One Size'],
    material: 'Brushed Cotton Twill & 16oz Canvas',
    minQuantity: 15,
    customizable: true,
    isBestseller: false,
    bestsellerOrder: 28,
    studioImage: '/src/assets/images/accessories_uw_connected_logo_1795866776902.jpg',
    lifestyleImage: '/src/assets/images/model_cap_tote_uw_1795868172072.jpg',
  },
  // 29-30. Remaining Accessories
  {
    slug: 'commuter-daypack',
    name: 'UW Commuter Backpack',
    collection: 'accessories',
    subcategorySlug: 'backpacks',
    description: 'Weather-resistant matte black roll-top canvas backpack featuring a padded 16" laptop sleeve, side bottle pocket, and embroidered UW monogram.',
    priceUsd: 64.0,
    rating: 4.8,
    reviewCount: 89,
    silhouette: 'backpack',
    graphicStyle: 'monogram',
    colors: [COLORS.black],
    sizes: ['22L'],
    material: '900D Recycled Ballistic Canvas',
    minQuantity: 1,
    customizable: true,
    isBestseller: false,
    bestsellerOrder: 29,
    studioImage: '/src/assets/images/studio_backpack_uw_1795868169306.jpg',
    lifestyleImage: null,
  },
  {
    slug: 'custom-accessories-kit',
    name: 'Custom Blank Cap & Tote Kit',
    collection: 'accessories',
    subcategorySlug: 'custom-accessories',
    description: 'Unbranded heavyweight navy cotton twill cap and natural canvas tote blank duo prepared for custom embroidery or screen printing.',
    priceUsd: 28.0,
    rating: 4.9,
    reviewCount: 112,
    silhouette: 'cap',
    graphicStyle: 'minimal',
    colors: [COLORS.navy, COLORS.cream],
    sizes: ['One Size'],
    material: '100% Brushed Twill & 16oz Canvas',
    minQuantity: 10,
    customizable: true,
    isBestseller: false,
    bestsellerOrder: 30,
    studioImage: '/src/assets/images/studio_accessories_cap_tote_1795865134782.jpg',
    lifestyleImage: null,
  },
];

function syncCuratedCatalog() {
  const seedSlugs = new Set(SEED_PRODUCTS.map((p) => p.slug));
  const seedCatSlugs = new Set(SEED_CATEGORIES.map((c) => c.slug));

  const tx = db.transaction(() => {
    const existingCats = db.prepare('SELECT id, slug FROM categories').all() as Array<{ id: number; slug: string }>;
    for (const c of existingCats) {
      if (!seedCatSlugs.has(c.slug)) {
        db.prepare('DELETE FROM categories WHERE id = ?').run(c.id);
      }
    }

    const upsertCat = db.prepare(
      `INSERT INTO categories (slug, title, collection_key, description, image_url, sort_order)
       VALUES (@slug, @title, @collectionKey, @description, @imageUrl, @sortOrder)
       ON CONFLICT(slug) DO UPDATE SET
         title = excluded.title,
         collection_key = excluded.collection_key,
         description = excluded.description,
         image_url = excluded.image_url,
         sort_order = excluded.sort_order`
    );
    for (const cat of SEED_CATEGORIES) {
      upsertCat.run(cat);
    }

    const existingProds = db.prepare('SELECT id, slug FROM products').all() as Array<{ id: number; slug: string }>;
    for (const p of existingProds) {
      if (!seedSlugs.has(p.slug)) {
        db.prepare('DELETE FROM products WHERE id = ?').run(p.id);
      }
    }

    const upsertProd = db.prepare(
      `INSERT INTO products (
        slug, name, collection, subcategory_slug, description, price_usd, rating, review_count,
        silhouette, graphic_style, colors_json, sizes_json, material, min_quantity, customizable,
        is_bestseller, bestseller_order, studio_image, lifestyle_image
      ) VALUES (
        @slug, @name, @collection, @subcategorySlug, @description, @priceUsd, @rating, @reviewCount,
        @silhouette, @graphicStyle, @colorsJson, @sizesJson, @material, @minQuantity, @customizable,
        @isBestseller, @bestsellerOrder, @studioImage, @lifestyleImage
      )
      ON CONFLICT(slug) DO UPDATE SET
        name = excluded.name,
        collection = excluded.collection,
        subcategory_slug = excluded.subcategory_slug,
        description = excluded.description,
        price_usd = excluded.price_usd,
        rating = excluded.rating,
        review_count = excluded.review_count,
        silhouette = excluded.silhouette,
        graphic_style = excluded.graphic_style,
        colors_json = excluded.colors_json,
        sizes_json = excluded.sizes_json,
        material = excluded.material,
        min_quantity = excluded.min_quantity,
        customizable = excluded.customizable,
        is_bestseller = excluded.is_bestseller,
        bestseller_order = excluded.bestseller_order,
        studio_image = excluded.studio_image,
        lifestyle_image = excluded.lifestyle_image`
    );

    for (const p of SEED_PRODUCTS) {
      upsertProd.run({
        slug: p.slug,
        name: p.name,
        collection: p.collection,
        subcategorySlug: p.subcategorySlug,
        description: p.description,
        priceUsd: p.priceUsd,
        rating: p.rating,
        reviewCount: p.reviewCount,
        silhouette: p.silhouette,
        graphicStyle: p.graphicStyle,
        colorsJson: JSON.stringify(p.colors),
        sizesJson: JSON.stringify(p.sizes),
        material: p.material,
        minQuantity: p.minQuantity,
        customizable: p.customizable ? 1 : 0,
        isBestseller: p.isBestseller ? 1 : 0,
        bestsellerOrder: p.bestsellerOrder,
        studioImage: p.studioImage,
        lifestyleImage: p.lifestyleImage,
      });
    }
  });

  tx();
}

syncCuratedCatalog();

function mapCategory(row: any): Category {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    collectionKey: row.collection_key as CollectionKey,
    description: row.description,
    imageUrl: row.image_url,
    sortOrder: row.sort_order,
  };
}

function mapProduct(row: any): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    collection: row.collection as CollectionKey,
    subcategorySlug: row.subcategory_slug,
    description: row.description,
    priceUsd: row.price_usd,
    rating: row.rating,
    reviewCount: row.review_count,
    silhouette: row.silhouette as SilhouetteType,
    graphicStyle: row.graphic_style as GraphicStyle,
    colors: JSON.parse(row.colors_json) as ProductColor[],
    sizes: JSON.parse(row.sizes_json) as string[],
    material: row.material,
    minQuantity: row.min_quantity,
    customizable: Boolean(row.customizable),
    isBestseller: Boolean(row.is_bestseller),
    bestsellerOrder: row.bestseller_order,
    studioImage: row.studio_image || null,
    lifestyleImage: row.lifestyle_image || null,
  };
}

function mapRequest(row: any): CustomerRequest {
  return {
    id: row.id,
    trackingCode: row.tracking_code,
    status: row.status as RequestStatus,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    organization: row.organization,
    items: JSON.parse(row.items_json) as RequestItem[],
    customizationNotes: row.customization_notes,
    message: row.message,
    attachmentUrls: JSON.parse(row.attachment_urls_json) as string[],
    adminNotes: row.admin_notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function getCatalog(filters?: { collection?: string; subcategory?: string; q?: string }) {
  const categories = db
    .prepare('SELECT * FROM categories ORDER BY sort_order ASC, id ASC')
    .all()
    .map(mapCategory);

  let query = 'SELECT * FROM products WHERE 1=1';
  const params: any[] = [];

  if (filters?.collection) {
    query += ' AND collection = ?';
    params.push(filters.collection);
  }
  if (filters?.subcategory) {
    query += ' AND subcategory_slug = ?';
    params.push(filters.subcategory);
  }
  if (filters?.q) {
    query += ' AND (LOWER(name) LIKE ? OR LOWER(description) LIKE ? OR LOWER(subcategory_slug) LIKE ?)';
    const pattern = `%${filters.q.toLowerCase()}%`;
    params.push(pattern, pattern, pattern);
  }

  query += ' ORDER BY is_bestseller DESC, bestseller_order ASC, id ASC';
  const products = db.prepare(query).all(...params).map(mapProduct);

  return { categories, products };
}

export function getProductBySlug(slug: string) {
  const row = db.prepare('SELECT * FROM products WHERE slug = ?').get(slug);
  if (!row) return null;
  const product = mapProduct(row);
  const related = db
    .prepare('SELECT * FROM products WHERE collection = ? AND id != ? ORDER BY is_bestseller DESC, id ASC LIMIT 4')
    .all(product.collection, product.id)
    .map(mapProduct);
  return { product, related };
}

export function createProduct(input: Omit<Product, 'id'>): Product {
  const result = db
    .prepare(
      `INSERT INTO products (
        slug, name, collection, subcategory_slug, description, price_usd, rating, review_count,
        silhouette, graphic_style, colors_json, sizes_json, material, min_quantity, customizable,
        is_bestseller, bestseller_order, studio_image, lifestyle_image
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      input.slug,
      input.name,
      input.collection,
      input.subcategorySlug,
      input.description,
      input.priceUsd,
      input.rating,
      input.reviewCount,
      input.silhouette,
      input.graphicStyle,
      JSON.stringify(input.colors),
      JSON.stringify(input.sizes),
      input.material,
      input.minQuantity,
      input.customizable ? 1 : 0,
      input.isBestseller ? 1 : 0,
      input.bestsellerOrder,
      input.studioImage || null,
      input.lifestyleImage
    );

  const created = db.prepare('SELECT * FROM products WHERE id = ?').get(result.lastInsertRowid);
  return mapProduct(created);
}

export function updateProduct(id: number, input: Partial<Omit<Product, 'id'>>): Product | null {
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  if (!existing) return null;
  const current = mapProduct(existing);
  const merged: Product = {
    ...current,
    ...input,
    id: current.id,
  };
  db.prepare(
    `UPDATE products SET
      slug = ?, name = ?, collection = ?, subcategory_slug = ?, description = ?, price_usd = ?,
      silhouette = ?, graphic_style = ?, colors_json = ?, sizes_json = ?, material = ?,
      min_quantity = ?, customizable = ?, is_bestseller = ?, studio_image = ?, lifestyle_image = ?
     WHERE id = ?`
  ).run(
    merged.slug,
    merged.name,
    merged.collection,
    merged.subcategorySlug,
    merged.description,
    merged.priceUsd,
    merged.silhouette,
    merged.graphicStyle,
    JSON.stringify(merged.colors),
    JSON.stringify(merged.sizes),
    merged.material,
    merged.minQuantity,
    merged.customizable ? 1 : 0,
    merged.isBestseller ? 1 : 0,
    merged.studioImage || null,
    merged.lifestyleImage,
    id
  );
  const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  return mapProduct(updated);
}

export function deleteProduct(id: number): boolean {
  const res = db.prepare('DELETE FROM products WHERE id = ?').run(id);
  return res.changes > 0;
}

export function upsertCategory(input: Omit<Category, 'id'> & { id?: number }): Category {
  if (input.id) {
    db.prepare(
      `UPDATE categories SET slug = ?, title = ?, collection_key = ?, description = ?, image_url = ?, sort_order = ? WHERE id = ?`
    ).run(input.slug, input.title, input.collectionKey, input.description, input.imageUrl, input.sortOrder, input.id);
    const updated = db.prepare('SELECT * FROM categories WHERE id = ?').get(input.id);
    return mapCategory(updated);
  }
  const res = db
    .prepare(
      `INSERT INTO categories (slug, title, collection_key, description, image_url, sort_order) VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(input.slug, input.title, input.collectionKey, input.description, input.imageUrl, input.sortOrder);
  const created = db.prepare('SELECT * FROM categories WHERE id = ?').get(res.lastInsertRowid);
  return mapCategory(created);
}

export function deleteCategory(id: number): boolean {
  const res = db.prepare('DELETE FROM categories WHERE id = ?').run(id);
  return res.changes > 0;
}

export function createCustomerRequest(input: {
  trackingCode: string;
  fullName: string;
  email: string;
  phone: string;
  organization: string;
  items: RequestItem[];
  customizationNotes: string;
  message: string;
  attachmentUrls: string[];
}): CustomerRequest {
  const res = db
    .prepare(
      `INSERT INTO requests (
        tracking_code, status, full_name, email, phone, organization,
        items_json, customization_notes, message, attachment_urls_json
      ) VALUES (?, 'New Request', ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      input.trackingCode,
      input.fullName,
      input.email,
      input.phone,
      input.organization,
      JSON.stringify(input.items),
      input.customizationNotes,
      input.message,
      JSON.stringify(input.attachmentUrls)
    );
  const row = db.prepare('SELECT * FROM requests WHERE id = ?').get(res.lastInsertRowid);
  return mapRequest(row);
}

export function getRequestTrackingSummary(trackingCode: string) {
  const row = db
    .prepare('SELECT * FROM requests WHERE UPPER(tracking_code) = UPPER(?)')
    .get(trackingCode);
  if (!row) return null;
  const req = mapRequest(row);
  return {
    trackingCode: req.trackingCode,
    status: req.status,
    organization: req.organization || 'Personal Request',
    itemCount: req.items.reduce((sum, item) => sum + item.quantity, 0),
    itemsSummary: req.items.map((item) => ({
      productName: item.productName,
      colorName: item.colorName,
      size: item.size,
      quantity: item.quantity,
    })),
    createdAt: req.createdAt,
    updatedAt: req.updatedAt,
  };
}

export function getAllRequests(): CustomerRequest[] {
  return db
    .prepare('SELECT * FROM requests ORDER BY id DESC')
    .all()
    .map(mapRequest);
}

export function updateCustomerRequest(
  id: number,
  updates: { status?: RequestStatus; adminNotes?: string }
): CustomerRequest | null {
  const existing = db.prepare('SELECT * FROM requests WHERE id = ?').get(id);
  if (!existing) return null;
  const current = mapRequest(existing);
  const nextStatus = updates.status || current.status;
  const nextNotes = updates.adminNotes !== undefined ? updates.adminNotes : current.adminNotes;

  db.prepare(
    `UPDATE requests SET status = ?, admin_notes = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(nextStatus, nextNotes, id);

  const row = db.prepare('SELECT * FROM requests WHERE id = ?').get(id);
  return mapRequest(row);
}

export function createChatThread(input: {
  threadId: string;
  visitorToken: string;
  visitorName: string;
  visitorEmail: string;
  initialMessage?: string;
}) {
  const tx = db.transaction(() => {
    db.prepare(
      `INSERT INTO chat_threads (thread_id, visitor_token, visitor_name, visitor_email, status)
       VALUES (?, ?, ?, ?, 'open')`
    ).run(input.threadId, input.visitorToken, input.visitorName, input.visitorEmail);

    db.prepare(
      `INSERT INTO chat_messages (thread_id, sender_role, message_text) VALUES (?, 'admin', ?)`
    ).run(
      input.threadId,
      `Hi ${input.visitorName}! Welcome to Urban Wuaze Studio Support. Ask us about sizing, custom embroidery, or school trip group quotes anytime.`
    );

    if (input.initialMessage?.trim()) {
      db.prepare(
        `INSERT INTO chat_messages (thread_id, sender_role, message_text) VALUES (?, 'customer', ?)`
      ).run(input.threadId, input.initialMessage.trim());
    }
  });
  tx();
}

export function getChatThread(threadId: string, visitorToken?: string, bypassToken = false) {
  const thread = db
    .prepare('SELECT * FROM chat_threads WHERE thread_id = ?')
    .get(threadId) as any;
  if (!thread) return null;
  if (!bypassToken && thread.visitor_token !== visitorToken) return null;

  const messages = db
    .prepare('SELECT * FROM chat_messages WHERE thread_id = ? ORDER BY id ASC')
    .all(threadId)
    .map((m: any) => ({
      id: m.id,
      threadId: m.thread_id,
      senderRole: m.sender_role as 'customer' | 'admin',
      messageText: m.message_text,
      createdAt: m.created_at,
    })) as ChatMessage[];

  return {
    thread: {
      threadId: thread.thread_id,
      visitorName: thread.visitor_name,
      visitorEmail: thread.visitor_email,
      status: thread.status,
      createdAt: thread.created_at,
      updatedAt: thread.updated_at,
    } as ChatThread,
    messages,
  };
}

export function appendChatMessage(
  threadId: string,
  senderRole: 'customer' | 'admin',
  messageText: string,
  visitorToken?: string
): ChatMessage | null {
  const thread = db
    .prepare('SELECT * FROM chat_threads WHERE thread_id = ?')
    .get(threadId) as any;
  if (!thread) return null;
  if (senderRole === 'customer' && thread.visitor_token !== visitorToken) {
    return null;
  }

  const res = db
    .prepare(`INSERT INTO chat_messages (thread_id, sender_role, message_text) VALUES (?, ?, ?)`)
    .run(threadId, senderRole, messageText);

  db.prepare(`UPDATE chat_threads SET updated_at = datetime('now') WHERE thread_id = ?`).run(threadId);

  const row = db.prepare('SELECT * FROM chat_messages WHERE id = ?').get(res.lastInsertRowid) as any;
  return {
    id: row.id,
    threadId: row.thread_id,
    senderRole: row.sender_role,
    messageText: row.message_text,
    createdAt: row.created_at,
  };
}

export function getAllChatThreads(): Array<{ thread: ChatThread; messages: ChatMessage[] }> {
  const threads = db
    .prepare('SELECT * FROM chat_threads ORDER BY updated_at DESC')
    .all() as any[];

  return threads.map((t) => {
    const messages = db
      .prepare('SELECT * FROM chat_messages WHERE thread_id = ? ORDER BY id ASC')
      .all(t.thread_id)
      .map((m: any) => ({
        id: m.id,
        threadId: m.thread_id,
        senderRole: m.sender_role as 'customer' | 'admin',
        messageText: m.message_text,
        createdAt: m.created_at,
      }));
    return {
      thread: {
        threadId: t.thread_id,
        visitorName: t.visitor_name,
        visitorEmail: t.visitor_email,
        status: t.status,
        createdAt: t.created_at,
        updatedAt: t.updated_at,
        lastMessage: messages[messages.length - 1]?.messageText || '',
        messageCount: messages.length,
      },
      messages,
    };
  });
}

export function createEmailInquiry(input: {
  name: string;
  email: string;
  organization: string;
  subject: string;
  message: string;
}): EmailInquiry {
  const res = db
    .prepare(
      `INSERT INTO email_inquiries (name, email, organization, subject, message) VALUES (?, ?, ?, ?, ?)`
    )
    .run(input.name, input.email, input.organization, input.subject, input.message);
  const row = db.prepare('SELECT * FROM email_inquiries WHERE id = ?').get(res.lastInsertRowid) as any;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    organization: row.organization,
    subject: row.subject,
    message: row.message,
    status: row.status,
    createdAt: row.created_at,
  };
}

export function getAllEmailInquiries(): EmailInquiry[] {
  return db
    .prepare('SELECT * FROM email_inquiries ORDER BY id DESC')
    .all()
    .map((row: any) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      organization: row.organization,
      subject: row.subject,
      message: row.message,
      status: row.status,
      createdAt: row.created_at,
    }));
}

export function getAdminCredentialRecord() {
  return db
    .prepare("SELECT password_hash, password_salt FROM admin_settings WHERE id = 'singleton'")
    .get() as { password_hash: string; password_salt: string } | undefined;
}

export function saveInitialAdminCredential(passwordHash: string, passwordSalt: string): boolean {
  const existing = getAdminCredentialRecord();
  if (existing) return false;
  db.prepare(
    `INSERT INTO admin_settings (id, password_hash, password_salt) VALUES ('singleton', ?, ?)`
  ).run(passwordHash, passwordSalt);
  return true;
}
