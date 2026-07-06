
CREATE EXTENSION IF NOT EXISTS "uuid-ossp"; -- ???
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS base_types (
      name VARCHAR(40) UNIQUE NOT NULL
    , description TEXT NOT NULL
    , price CURRENCY CHECK (total >= 0) NOT NULL  -- price ₹ in  per inch square
    , id SERIAL PRIMARY KEY NOT NULL
);
INSERT INTO base_types (name, description, price) VALUES (
    'Acrylic', 'clear plastic in various thicknesses', 0.50 );

CREATE TABLE IF NOT EXISTS quality_types (
      name VARCHAR(40) UNIQUE NOT NULL
    , price_factor NOT NULL  -- price factor per inch square
    , id SERIAL PRIMARY KEY NOT NULL
);
INSERT INTO quality_types (name, price_factor) VALUES (
      ( '3 mm', 1 ), ( '5 mm', 1.5 );

CREATE TABLE IF NOT EXISTS finish_types (

CREATE TABLE IF NOT EXISTS print_types (

CREATE TABLE IF NOT EXISTS sizes (

CREATE TABLE IF NOT EXISTS mount_types (

    ,
    , id SERIAL PRIMARY KEY NOT NULL
);
INSERT INTO mount_types () VALUES (

    ,
);

CREATE TABLE IF NOT EXISTS products (
      name VARCHAR(200) UNIQUE NOT NULL
    , weight INTEGER NOT NULL -- in grams
    , height INTEGER NOT NULL -- in centimeters
    , width  INTEGER NOT NULL -- in centimeters
    , depth  INTEGER NOT NULL -- in centimeters
    , description TEXT NOT NULL
    , id SERIAL PRIMARY KEY NOT NULL
);
1. Acrylic Wall Photo Frame, 3mm Acrylic, Gloss Finish, Wall Mount
Size: 6x8, 8x12, 12x18, A4, A3
Starting Price: ₹299
2. Premium Acrylic Wall Photo, 5mm Acrylic, UV Printed, Crystal Clear Finish, Premium Wall Decor
Starting Price: ₹499
3. Acrylic Family Portrait, Vertical Layout, Living Room Decoration, Custom Size Available
Starting Price: ₹599
6. Acrylic Desktop Photo Stand, Table Top Display, Office / Home Use
Starting Price: ₹249
7. Acrylic Baby Memory Frame, Newborn & Birthday Photos, Custom Design
Starting Price: ₹499
8. Acrylic Name & Photo Frame, Photo + Name + Quote, Personalized Gift
Starting Price: ₹599
9. Acrylic Religious Wall Art, Durga, Krishna, Shiva, Kali, Temple & Home Decoration
Starting Price: ₹399
10. Acrylic Corporate Wall Branding, Office Reception Display, Company Logo + Graphics
Custom Quote

CREATE TABLE IF NOT EXISTS customers (
      username VARCHAR(40) UNIQUE NOT NULL
    , password TEXT NOT NULL
    , full_name VARCHAR(200) NOT NULL
    , address_1 VARCHAR(200) NOT NULL
    , address_2 VARCHAR(200)
    , locality VARCHAR(80)
    , state CHAR(2) NOT NULL
    , pin CHAR(6) NOT NULL
    , phone CHAR(10) NOT NULL
    , phone_verified BOOLEAN DEFAULT False NOT NULL
    , email VARCHAR(120)
    , email_verified BOOLEAN DEFAULT False
    , dob DATE
    , lang CHAR(2)
    , insert_date DATE DEFAULT CURRENT_DATE NOT NULL
    , id SERIAL PRIMARY KEY NOT NULL
);
-- INSERT INTO users (email, password_hash) VALUES (
--     'user@example.com',
--     crypt('my_secret_password', gen_salt('bf'))
-- );
-- SELECT id, email FROM users
-- WHERE email = 'user@example.com'
--   AND password_hash = crypt('my_secret_password', password_hash);

CREATE TABLE IF NOT EXISTS carts (
      customer_id INTEGER REFERENCES customers(id) NOT NULL
    , order_id INTEGER REFERENCES orders(id)
    , insert_date DATE DEFAULT CURRENT_DATE NOT NULL
    , id SERIAL PRIMARY KEY NOT NULL
);
CREATE TABLE IF NOT EXISTS cart_items (
      cart_id INTEGER REFERENCES carts(id) NOT NULL
    , product_id INTEGER REFERENCES products(id) NOT NULL
    , insert_date DATE DEFAULT CURRENT_DATE NOT NULL
    , id SERIAL PRIMARY KEY NOT NULL
);

CREATE TABLE IF NOT EXISTS shippers (
      name VARCHAR(200) UNIQUE NOT NULL
    , description TEXT NOT NULL
    , insert_date DATE DEFAULT CURRENT_DATE NOT NULL
    , id SERIAL PRIMARY KEY NOT NULL
);

CREATE TABLE IF NOT EXISTS orders (
      customer_id INTEGER REFERENCES customers(id) NOT NULL
    , payment CHAR(3) CHECK (payment IN ('UPI', 'CRD', 'COD')) NOT NULL,
    , total INTEGER CHECK (total >= 0) NOT NULL
    , status VARCHAR(50) DEFAULT 'placed' CHECK (status IN ('placed', 'shipped', 'delivered', 'cancelled')),
    , ship_date DATE
    , shipper_id INTEGER REFERENCES shippers(id)
    , shipment_no VARCHAR(80)
    , insert_date DATE DEFAULT CURRENT_DATE NOT NULL
    , id SERIAL PRIMARY KEY NOT NULL
);
CREATE TABLE IF NOT EXISTS order_items (
      customer_id INTEGER REFERENCES customers(id) NOT NULL
    , product_id INTEGER REFERENCES products(id) NOT NULL
    , gift_wrapped BOOLEAN DEFAULT FALSE,
    , gift_message TEXT
    , id SERIAL PRIMARY KEY NOT NULL
);

CREATE TABLE IF NOT EXISTS artists (
      name VARCHAR(100) NOT NULL
    , bio TEXT NOT NULL
    , pic BLOB NOT NULL -- as png or jpg
    , sig BLOB NOT NULL -- as svg
    , insert_date DATE DEFAULT CURRENT_DATE NOT NULL
    , id SERIAL PRIMARY KEY NOT NULL
);
CREATE TABLE IF NOT EXISTS artist_works (
      artist_id INTEGER REFERENCES artists(id) NOT NULL
    , title VARCHAR(120) NOT NULL
    , description TEXT NOT NULL
    , image BLOB NOT NULL
    --, sell_copy CHAR(4) DEFAULT '' CHECK (sell_copy IN ('both', 'orig', 'copy')) NOT NULL
    , price INTEGER NOT NULL CHECK (price >= 0)
    , insert_date DATE DEFAULT CURRENT_DATE NOT NULL
    , id SERIAL PRIMARY KEY NOT NULL
);

-----------------------------------------------------
CREATE TABLE IF NOT EXISTS  (
      name VARCHAR(200) UNIQUE NOT NULL
    , description TEXT NOT NULL
    , insert_date DATE DEFAULT CURRENT_DATE NOT NULL
    , id SERIAL PRIMARY KEY NOT NULL
);

-----------------------------------------------------
-- Printora Bespoke Framing Studio
-- PostgreSQL Database Schema

-- Enable UUID extension if needed (optional, just in case)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- -----------------------------------------------------
-- 1. Artists Table
-- Holds profiles of featured artists in the Signature Collection
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS artists (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    bio TEXT,
    style VARCHAR(50),
    avatar VARCHAR(10),
    signature_svg TEXT
);

-- -----------------------------------------------------
-- 2. Artist Products (Signature Collections) Table
-- Holds individual art pieces available for purchase with default framing setups
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS artist_products (
    id VARCHAR(50) PRIMARY KEY
    artist_id VARCHAR(50) NOT NULL REFERENCES artists(id)
    title VARCHAR(150) NOT NULL
    price INTEGER NOT NULL CHECK (price >= 0)
    style VARCHAR(50)
    category VARCHAR(50)
    medium VARCHAR(100),
    year VARCHAR(10),
    orientation VARCHAR(20),
    inspiration TEXT,
    image_type VARCHAR(10) DEFAULT 'svg',
    image_src VARCHAR(100),
    default_config JSONB NOT NULL -- Stores size, frameStyle, etc.
);

-- -----------------------------------------------------
-- 3. Customer Orders Table
-- Stores billing/shipping details and tracking status of purchases
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(50) PRIMARY KEY, -- e.g., 'PR-123456'
    customer_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL,
    phone VARCHAR(30),
    address TEXT NOT NULL, -- Combined address, city, and zip
    payment VARCHAR(50) NOT NULL, -- UPI, CARD, COD
    order_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    total_price INTEGER NOT NULL CHECK (total_price >= 0),
    status VARCHAR(50) DEFAULT 'placed' CHECK (status IN ('placed', 'carpentry', 'shipped', 'delivered', 'cancelled')),
    gift_wrapped BOOLEAN DEFAULT FALSE,
    gift_message TEXT
);

-- Index for fast order lookups by email and tracking ID
CREATE INDEX idx_orders_email ON orders(email);
CREATE INDEX idx_orders_date ON orders(order_date);

-- -----------------------------------------------------
-- 4. Order Items Table
-- Details each customized framed item inside a customer's order
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS order_items (
    id SERIAL PRIMARY KEY,
    order_id VARCHAR(50) NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    item_title VARCHAR(150) NOT NULL,
    price INTEGER NOT NULL CHECK (price >= 0),
    configuration JSONB NOT NULL -- Stores chosen frame, size, mat, glass, and image
);

-- Index for searching items in an order
CREATE INDEX idx_order_items_order_id ON order_items(order_id);

-- -----------------------------------------------------
-- 5. Saved Configurations Table
-- Stores user configurations saved from the customizer dashboard
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS saved_configurations (
    id SERIAL PRIMARY KEY,
    user_email VARCHAR(150) NOT NULL,
    title VARCHAR(150) NOT NULL DEFAULT 'My Custom Frame',
    frame_style VARCHAR(50),
    mat_color VARCHAR(50),
    glass_type VARCHAR(50),
    print_size VARCHAR(50),
    image_src TEXT, -- URL or source reference
    price INTEGER NOT NULL CHECK (price >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_saved_config_email ON saved_configurations(user_email);

-- -----------------------------------------------------
-- 6. Admin Pricing Rates Table
-- Stores base rates for custom sizes, frames, and price modifiers
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS pricing_rates (
    option_key VARCHAR(100) PRIMARY KEY, -- e.g., 'size-A5', 'frame-walnut', 'multiplier'
    option_value NUMERIC(10,2) NOT NULL
);


-- =====================================================
-- SEED DATA SECTION
-- Populate tables with initial records from the app.js models
-- =====================================================

-- Seed Artists
INSERT INTO artists (id, name, bio, style, avatar, signature_svg) VALUES
('art_1', 'Aarav Dev', 'Capturing the mist and textures of the Himalayan valleys using hand-ground natural watercolors on cold-press paper.', 'watercolor', 'AD', '<svg viewBox="0 0 100 40" fill="none" stroke="%233A506B" stroke-width="2" style="width: 100%; height: 100%;"><path d="M10,25 C20,10 25,35 35,20 C45,5 50,30 65,15 C75,5 80,30 90,20" stroke-linecap="round" stroke-linejoin="round"/></svg>'),
('art_2', 'Ananya Sen', 'Exploring warm terracotta shapes, botanical line illustrations, and minimal textures that bring comfort into modern interior walls.', 'illustration', 'AS', '<svg viewBox="0 0 100 40" fill="none" stroke="%236B2D5C" stroke-width="2" style="width: 100%; height: 100%;"><path d="M10,20 C25,5 30,35 45,15 C55,0 65,30 75,10 C85,0 90,25 95,15" stroke-linecap="round" stroke-linejoin="round"/></svg>'),
('art_3', 'Vihaan Mehta', 'Recreating structural details, depth, and raw textures using graphite shading and fine-line drafting technical pens.', 'sketch', 'VM', '<svg viewBox="0 0 100 40" fill="none" stroke="%232B2D42" stroke-width="2" style="width: 100%; height: 100%;"><path d="M15,15 C20,25 25,35 35,15 C45,-5 50,30 60,10 C70,-10 75,25 85,15 C90,10 95,20 98,15" stroke-linecap="round" stroke-linejoin="round"/></svg>')
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name, bio = EXCLUDED.bio, style = EXCLUDED.style, avatar = EXCLUDED.avatar, signature_svg = EXCLUDED.signature_svg;

-- Seed Artist Products
INSERT INTO artist_products (id, title, artist_id, price, style, category, medium, year, orientation, inspiration, image_type, image_src, default_config) VALUES
('art_prod_1', 'Mist Over Mussoorie', 'art_1', 2800, 'watercolor', 'landscape', 'Watercolor & Ink on Paper', '2026', 'landscape', 'The early morning fog rolling through the tall pine trees of Mussoorie valley.', 'svg', 'watercolor_mist', '{"size": "A3", "frameStyle": "walnut"}'),
('art_prod_2', 'Terracotta Palm Shadows', 'art_2', 2400, 'illustration', 'minimalist', 'Digital Giclée Illustration', '2025', 'portrait', 'Combining warm earth tones with organic shadows cast by a tropical palm branch.', 'svg', 'terracotta_palm', '{"size": "A4", "frameStyle": "metal-gold"}'),
('art_prod_3', 'Colaba Heritage Foyer', 'art_3', 3200, 'sketch', 'sketch-port', 'Fine-Line technical ink & Charcoal', '2026', 'portrait', 'Detailing the arched gateway arches of heritage buildings in South Mumbai.', 'svg', 'colaba_foyer', '{"size": "12x18", "frameStyle": "walnut"}'),
('art_prod_4', 'Vembanad Lake Sunset', 'art_1', 2900, 'watercolor', 'landscape', 'Watercolor & Ink Wash', '2026', 'landscape', 'A golden twilight reflecting off the tranquil backwaters of Kumarakom.', 'svg', 'lake_sunset', '{"size": "A3", "frameStyle": "oak"}'),
('art_prod_5', 'Sage Botanical Study', 'art_2', 2300, 'illustration', 'minimalist', 'Digital Botanical Print', '2026', 'portrait', 'Restoring calm using minimalist eucalyptus lines on textured sage backdrops.', 'svg', 'sage_botanical', '{"size": "A4", "frameStyle": "birch"}'),
('art_prod_6', 'Gateway Arch Silhouette', 'art_3', 3500, 'sketch', 'sketch-port', 'Graphite pencil shading', '2025', 'square', 'A high-contrast study of scale, shadows, and arches on the Arabian Sea front.', 'svg', 'gateway_arch', '{"size": "12x12", "frameStyle": "metal-black"}')
ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title, artist_id = EXCLUDED.artist_id, price = EXCLUDED.price, style = EXCLUDED.style, category = EXCLUDED.category, medium = EXCLUDED.medium, year = EXCLUDED.year, orientation = EXCLUDED.orientation, inspiration = EXCLUDED.inspiration, image_type = EXCLUDED.image_type, image_src = EXCLUDED.image_src, default_config = EXCLUDED.default_config;

-- Seed Base Customizer Rates
INSERT INTO pricing_rates (option_key, option_value) VALUES
('multiplier', 1.0),
('size-A5', 800),
('size-A4', 1100),
('size-A3', 1700),
('size-12x12', 1200),
('size-12x18', 1600),
('size-16x20', 2100),
('size-24x36', 3500),
('frame-walnut', 750),
('frame-vintage-gold', 950),
('frame-metal-black', 600),
('frame-metal-gold', 650),
('frame-oak', 700),
('frame-birch', 650)
ON CONFLICT (option_key) DO UPDATE SET option_value = EXCLUDED.option_value;
