# OutFyt Scalable Database Design

Primary database: PostgreSQL.

Why PostgreSQL:

- Strong transactions for cart, stock reservation, orders, payments, and delivery.
- PostGIS support for nearby shop lookup and delivery radius.
- JSONB support for flexible AI metadata such as landmarks, segmentation masks, prompts, and model outputs.
- Mature indexing, partitioning, replication, and analytics pipeline support.

MongoDB can still be used later for event streams or experimentation logs, but the marketplace core should stay relational.

## 1. ER Diagram

```text
users
  1 ── 1 user_style_profiles
  1 ── * user_body_scans
  1 ── * ai_generated_outfits
  1 ── * carts
  1 ── * orders
  1 ── * outfit_posts
  1 ── * wishlists
  1 ── * recently_viewed_products

shops
  1 ── * products
  1 ── * shop_inventory
  1 ── * orders

products
  1 ── * product_images
  1 ── * product_variants
  1 ── * shop_inventory
  1 ── * ai_generated_outfits
  1 ── * cart_items
  1 ── * order_items
  1 ── * wishlists
  1 ── * recently_viewed_products

orders
  1 ── * order_items
  1 ── 1 deliveries
  1 ── * delivery_tracking_events

delivery_partners
  1 ── * deliveries

outfit_posts
  1 ── * post_likes
  1 ── * post_comments
  1 ── * post_shares

recommendations
  * ── 1 users
  * ── 1 products
```

## 2. SQL Schema

Enable extensions:

```sql
create extension if not exists "uuid-ossp";
create extension if not exists postgis;
create extension if not exists pg_trgm;
```

### Users

```sql
create table users (
  id uuid primary key default uuid_generate_v4(),
  firebase_uid text unique,
  name text not null,
  email text unique,
  phone text unique,
  profile_image_url text,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table user_style_profiles (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null unique references users(id) on delete cascade,
  gender text,
  height_cm numeric(5,2),
  body_type text,
  skin_tone_category text check (skin_tone_category in ('Fair', 'Light', 'Medium', 'Olive', 'Brown', 'Dark')),
  skin_tone_hex char(7),
  preferred_styles text[] not null default '{}',
  preferred_colors text[] not null default '{}',
  avoided_colors text[] not null default '{}',
  size_preferences jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table user_body_scans (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  raw_image_url text not null,
  avatar_image_url text,
  background_removed_url text,
  body_landmarks jsonb,
  face_box jsonb,
  segmentation_masks jsonb,
  scan_quality jsonb,
  model_version text,
  status text not null default 'processing',
  created_at timestamptz not null default now()
);
```

### Shops And Products

```sql
create table shops (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  owner_user_id uuid references users(id),
  phone text,
  address text,
  city text not null,
  location geography(point, 4326) not null,
  delivery_radius_km numeric(5,2) not null default 5.0,
  rating numeric(3,2) not null default 0,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table products (
  id uuid primary key default uuid_generate_v4(),
  shop_id uuid not null references shops(id) on delete cascade,
  name text not null,
  brand text,
  category text not null,
  description text,
  base_price_cents integer not null check (base_price_cents >= 0),
  colors text[] not null default '{}',
  tags text[] not null default '{}',
  ai_product_metadata jsonb not null default '{}',
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table product_images (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid not null references products(id) on delete cascade,
  image_url text not null,
  image_type text not null default 'catalog',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table product_variants (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid not null references products(id) on delete cascade,
  sku text unique,
  size text not null,
  color text not null,
  price_cents integer not null,
  status text not null default 'active',
  created_at timestamptz not null default now()
);

create table shop_inventory (
  id uuid primary key default uuid_generate_v4(),
  shop_id uuid not null references shops(id) on delete cascade,
  product_variant_id uuid not null references product_variants(id) on delete cascade,
  stock integer not null default 0 check (stock >= 0),
  reserved_stock integer not null default 0 check (reserved_stock >= 0),
  updated_at timestamptz not null default now(),
  unique (shop_id, product_variant_id)
);
```

### AI Generated Outfits

```sql
create table ai_generated_outfits (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  body_scan_id uuid references user_body_scans(id),
  product_id uuid not null references products(id),
  generated_image_url text not null,
  prompt text,
  negative_prompt text,
  provider text not null,
  provider_job_id text,
  model_version text,
  generation_ms integer,
  fit_confidence numeric(4,3),
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);
```

### Cart, Wishlist, Recently Viewed

```sql
create table carts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table cart_items (
  id uuid primary key default uuid_generate_v4(),
  cart_id uuid not null references carts(id) on delete cascade,
  product_variant_id uuid not null references product_variants(id),
  quantity integer not null check (quantity > 0),
  created_at timestamptz not null default now(),
  unique (cart_id, product_variant_id)
);

create table wishlists (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  product_id uuid not null references products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

create table recently_viewed_products (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  product_id uuid not null references products(id) on delete cascade,
  viewed_at timestamptz not null default now(),
  source text,
  unique (user_id, product_id)
);
```

### Orders And Delivery

```sql
create table orders (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id),
  shop_id uuid not null references shops(id),
  status text not null default 'pending',
  subtotal_cents integer not null,
  delivery_fee_cents integer not null default 0,
  total_price_cents integer not null,
  delivery_status text not null default 'not_assigned',
  estimated_delivery_time timestamptz,
  delivered_at timestamptz,
  delivery_address jsonb not null,
  payment_provider text,
  payment_status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table order_items (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid not null references products(id),
  product_variant_id uuid not null references product_variants(id),
  quantity integer not null check (quantity > 0),
  unit_price_cents integer not null,
  total_price_cents integer not null
);

create table delivery_partners (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  phone text unique not null,
  current_location geography(point, 4326),
  status text not null default 'offline',
  rating numeric(3,2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table deliveries (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid not null unique references orders(id) on delete cascade,
  delivery_partner_id uuid references delivery_partners(id),
  pickup_location geography(point, 4326) not null,
  drop_location geography(point, 4326) not null,
  status text not null default 'assigned',
  eta_minutes integer,
  assigned_at timestamptz,
  picked_up_at timestamptz,
  delivered_at timestamptz,
  created_at timestamptz not null default now()
);

create table delivery_tracking_events (
  id bigserial primary key,
  delivery_id uuid not null references deliveries(id) on delete cascade,
  location geography(point, 4326),
  eta_minutes integer,
  status text not null,
  created_at timestamptz not null default now()
);
```

### Social Feed

```sql
create table outfit_posts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  ai_generated_outfit_id uuid references ai_generated_outfits(id),
  image_url text not null,
  caption text,
  occasion text,
  style_tags text[] not null default '{}',
  visibility text not null default 'public',
  score numeric not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table post_likes (
  id uuid primary key default uuid_generate_v4(),
  post_id uuid not null references outfit_posts(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  vote_type text not null check (vote_type in ('slay', 'mid', 'nah')),
  created_at timestamptz not null default now(),
  unique (post_id, user_id)
);

create table post_comments (
  id uuid primary key default uuid_generate_v4(),
  post_id uuid not null references outfit_posts(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

create table post_shares (
  id uuid primary key default uuid_generate_v4(),
  post_id uuid not null references outfit_posts(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  destination text,
  created_at timestamptz not null default now()
);
```

### Recommendations

```sql
create table recommendations (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  product_id uuid not null references products(id) on delete cascade,
  reason text,
  score numeric not null,
  model_version text not null,
  context jsonb not null default '{}',
  created_at timestamptz not null default now()
);
```

## 3. Relationships

- A user has one style profile and many body scans.
- A user can generate many AI outfits from many products.
- A shop owns many products and inventory rows.
- A product has many images and variants.
- Inventory is tracked per shop and product variant.
- A cart belongs to one user and has many cart items.
- An order belongs to one user and one shop.
- An order has many order items and one delivery.
- A delivery can have many tracking events.
- A social post belongs to one user and can optionally reference an AI-generated outfit.
- Likes, comments, and shares belong to posts.
- Recommendations connect users to products with a model score and reason.

## 4. Indexing Strategy

Core lookup indexes:

```sql
create index idx_users_email on users(email);
create index idx_users_phone on users(phone);
create index idx_products_shop on products(shop_id);
create index idx_products_category on products(category);
create index idx_products_status on products(status);
create index idx_product_variants_product on product_variants(product_id);
create index idx_inventory_variant on shop_inventory(product_variant_id);
create index idx_orders_user_created on orders(user_id, created_at desc);
create index idx_orders_shop_status on orders(shop_id, status);
create index idx_order_items_order on order_items(order_id);
create index idx_ai_outfits_user_created on ai_generated_outfits(user_id, created_at desc);
create index idx_posts_created on outfit_posts(created_at desc);
create index idx_posts_score_created on outfit_posts(score desc, created_at desc);
create index idx_comments_post_created on post_comments(post_id, created_at desc);
create index idx_wishlist_user on wishlists(user_id, created_at desc);
create index idx_recent_user_viewed on recently_viewed_products(user_id, viewed_at desc);
create index idx_recommendations_user_score on recommendations(user_id, score desc);
```

Geospatial indexes:

```sql
create index idx_shops_location on shops using gist(location);
create index idx_delivery_partners_location on delivery_partners using gist(current_location);
create index idx_delivery_tracking_location on delivery_tracking_events using gist(location);
```

Search indexes:

```sql
create index idx_products_name_trgm on products using gin(name gin_trgm_ops);
create index idx_products_brand_trgm on products using gin(brand gin_trgm_ops);
create index idx_products_tags on products using gin(tags);
create index idx_products_colors on products using gin(colors);
create index idx_posts_style_tags on outfit_posts using gin(style_tags);
```

JSONB indexes for AI metadata:

```sql
create index idx_body_scans_landmarks on user_body_scans using gin(body_landmarks);
create index idx_ai_outfits_metadata on ai_generated_outfits using gin(metadata);
```

## 5. API Mapping

### User APIs

```text
POST /auth/session
GET /users/me
PATCH /users/me
GET /users/me/style-profile
PATCH /users/me/style-profile
POST /users/me/body-scans
GET /users/me/body-scans/latest
GET /users/me/recently-viewed
GET /users/me/wishlist
POST /users/me/wishlist/:productId
DELETE /users/me/wishlist/:productId
```

### Product APIs

```text
GET /products?category=&q=&color=&size=&lat=&lng=
GET /products/:id
GET /products/:id/variants
GET /products/:id/similar
GET /shops/nearby?lat=&lng=
GET /shops/:id/products
PATCH /shops/:id/inventory/:variantId
```

### Order APIs

```text
GET /cart
POST /cart/items
PATCH /cart/items/:id
DELETE /cart/items/:id
POST /orders
GET /orders
GET /orders/:id
GET /orders/:id/tracking
POST /orders/:id/cancel
POST /orders/:id/confirm-delivery
```

### AI Try-On APIs

```text
POST /ai/avatar/upload-url
POST /ai/avatar/analyze
GET /ai/avatar/me
POST /ai/try-on/jobs
GET /ai/try-on/jobs/:id
GET /ai/try-on/history
POST /ai/generated-outfits/:id/share
```

### Social APIs

```text
GET /feed
POST /feed/posts
GET /feed/posts/:id
POST /feed/posts/:id/votes
POST /feed/posts/:id/comments
POST /feed/posts/:id/shares
```

## 6. Scalability Design For Millions Of Users

### Database Scaling

- Use PostgreSQL primary plus read replicas.
- Route writes to primary, reads/search/feed queries to replicas.
- Partition high-volume tables by time:
  - `delivery_tracking_events` monthly or weekly.
  - `recently_viewed_products` monthly.
  - `ai_generated_outfits` monthly after scale.
  - `outfit_posts` monthly if feed volume grows.
- Archive old delivery tracking events into cheaper storage after 30 to 90 days.
- Keep `orders` and `order_items` strongly consistent.

### Inventory And Order Consistency

- Reserve stock inside a transaction when order is created.
- Use row-level locking on `shop_inventory`.
- Keep `stock` and `reserved_stock` separate.
- Release reserved stock on payment failure or timeout.

Example:

```sql
select * from shop_inventory
where shop_id = $1 and product_variant_id = $2
for update;
```

### Redis Usage

- Cart cache for fast reads.
- Product and inventory cache.
- Feed ranking cache per user.
- Nearby shop cache by geohash.
- Delivery location latest state.
- Rate limits for auth, try-on, upload, and posting.
- AI generation queues.

### Feed Scaling

- Fan-out-on-write for celebrity/creator posts only when needed.
- Hybrid feed:
  - Fresh posts by followed/similar users.
  - Trending by score.
  - Personalized recommendations by skin tone, style tags, and engagement.
- Precompute feed candidates in Redis.
- Store canonical social data in PostgreSQL.

### Recommendation Scaling

- Use event stream:
  - product_viewed
  - tryon_generated
  - wishlist_added
  - cart_added
  - order_completed
  - post_voted
- Write events to Kafka/PubSub later.
- Batch generate recommendations into `recommendations`.
- Cache top recommendations per user in Redis.

### AI Try-On Scaling

- Store generated assets in S3/Firebase Storage, not DB.
- Store metadata, URLs, and model version in DB.
- GPU workers consume queue jobs.
- Use provider fallback for high traffic.
- Cache product masks and garment embeddings.
- Reuse user body scans and segmentation masks.

### Delivery Scaling

- Use PostGIS for nearby partner/shop search.
- Use Redis for live partner location.
- Persist only important tracking events or sampled location points.
- Use Socket.io rooms per order for live updates.

### Reliability

- Use idempotency keys for order creation and payment callbacks.
- Use outbox pattern for order events and notifications.
- Use database migrations with backward-compatible deploys.
- Add audit logs for stock changes, order state changes, and shop inventory edits.

## 7. Production Notes

- Prices should be stored in cents/paise as integers.
- Product variants should own size/color SKU data, not the product row alone.
- Avoid storing large image blobs in PostgreSQL.
- Use private buckets for body scans and generated try-on images.
- Use CDN-signed URLs for viewing.
- Use soft delete/status fields for products, shops, users, and posts.
- Use `created_at` cursor pagination, not offset pagination, for feeds and orders.
