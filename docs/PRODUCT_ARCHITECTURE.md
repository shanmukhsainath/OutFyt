# OutFyt Product Architecture

## React Native Folder Structure

```text
src/
  components/        Reusable UI primitives and product cards
  data/              Mock data that mirrors future API contracts
  navigation/        Root stack and exactly five bottom tabs
  screens/           Screen-level product flows
  store/             Zustand app state for avatar, cart, and try-on state
  theme/             Light/dark tokens and React Navigation theme bridge
  types/             Shared TypeScript domain models
```

The current mobile app is a production starter: it uses Expo, TypeScript, React Navigation, Zustand, Reanimated, Expo Linear Gradient, Expo Blur, and Haptics. Network calls are intentionally mocked so the first UX loops can be reviewed before backend integration.

## Navigation Flow

Bottom tabs contain exactly:

1. Home
2. Feed
3. Post
4. Messages
5. Profile

Root stack screens:

```text
MainTabs
  Home -> ProductDetail -> Checkout -> OrderTracking
  Home -> BodyScan
  Feed
  Post
  Messages
  Profile
```

## Screen-wise UI Breakdown

### Onboarding and Body Scan

- Animated scan frame placeholder for camera-based full-body capture.
- Manual-first profile: username, height, body type, skin tone.
- Avatar status stored in app state and ready for secure cloud avatar storage.
- Future implementation should use Expo Camera, signed upload URLs, and AI-service pose validation.

### Home

- Delivery-first header and avatar CTA.
- AI avatar readiness hero.
- Horizontal AI recommendation carousel.
- Nearby shop cards with distance and ETA.
- Trending outfit preview grid.
- Skeleton loading component available for real API loading states.

### Product Detail and AI Try-on

- Product image, price, size, stock, shop distance, and delivery ETA.
- TRY WITH AI switch that toggles from shop model to user avatar preview.
- Trust-building color and outfit recommendation panel.
- Add to cart and buy-now actions.

### Ordering and Delivery

- Checkout summary with product, size, matched shop, ETA, and payment provider abstraction.
- Order tracking screen with live-map placeholder and delivery lifecycle.
- Future implementation connects Socket.io order status updates and Google Maps courier tracking.

### Feed

- Outfit post cards for real outfits and AI try-on looks.
- Occasion and style tags.
- Voting model: Slay, Mid, Nah.
- Ranking model should blend similar skin tone, similar style, trend velocity, and vote score.

### Post

- Upload slot for real outfit or AI try-on.
- Content type selector, caption, tags, preview and post CTA.
- Future implementation should call image moderation before publishing.

### Messages

- 1-to-1 chat thread list.
- AI Suggest Outfit CTA.
- Future implementation uses Socket.io rooms and signed media sharing.

### Profile

- User style profile, AI avatar status, saved looks, orders, posts, and preferences.

## Backend API List

NestJS REST API modules:

```text
Auth
  POST /auth/firebase/session
  GET /auth/me

Users
  PATCH /users/me/profile
  GET /users/me/style-profile
  PATCH /users/me/style-profile

Avatar
  POST /avatars/upload-url
  POST /avatars
  GET /avatars/me
  DELETE /avatars/me

Products
  GET /products
  GET /products/:id
  GET /products/:id/recommendations
  GET /products/nearby?lat=&lng=

Shops
  GET /shops/nearby
  GET /shops/:id
  PATCH /shops/:id/inventory

TryOn
  POST /try-on/jobs
  GET /try-on/jobs/:id

Cart
  GET /cart
  POST /cart/items
  PATCH /cart/items/:id
  DELETE /cart/items/:id

Orders
  POST /orders
  GET /orders/:id
  GET /orders/:id/tracking
  POST /orders/:id/confirm-delivery

Feed
  GET /feed
  POST /feed/posts
  POST /feed/posts/:id/votes
  POST /feed/posts/:id/comments

Messages
  GET /messages/threads
  GET /messages/threads/:id
  POST /messages/threads/:id/messages

Payments
  POST /payments/intent
  POST /payments/webhook/razorpay
  POST /payments/webhook/stripe
```

Socket.io channels:

```text
order:{orderId}:status
delivery:{orderId}:location
chat:{threadId}:message
tryon:{jobId}:progress
inventory:{shopId}:updated
```

## Database Schema

PostgreSQL core tables:

```sql
users(id, firebase_uid, username, email, created_at)
style_profiles(id, user_id, gender, height_cm, body_type, skin_tone, preferences_json)
avatars(id, user_id, storage_key, body_landmarks_json, status, created_at)
shops(id, owner_id, name, locality, lat, lng, commission_bps, status)
products(id, shop_id, name, brand, category, color, price_cents, description, status)
product_images(id, product_id, storage_key, sort_order)
inventory(id, product_id, size, stock, reserved_stock, updated_at)
carts(id, user_id, status, created_at)
cart_items(id, cart_id, product_id, size, quantity)
orders(id, user_id, shop_id, status, subtotal_cents, delivery_fee_cents, payment_provider, eta_minutes)
order_items(id, order_id, product_id, size, quantity, price_cents)
deliveries(id, order_id, partner_id, status, pickup_lat, pickup_lng, drop_lat, drop_lng)
feed_posts(id, user_id, image_key, source_type, caption, occasion, style, created_at)
feed_votes(id, post_id, user_id, vote_type)
feed_comments(id, post_id, user_id, body, created_at)
message_threads(id, created_at)
message_members(id, thread_id, user_id)
messages(id, thread_id, sender_id, body, media_key, created_at)
tryon_jobs(id, user_id, product_id, status, output_key, error, created_at)
```

Redis usage:

```text
feed:ranked:{userId}
inventory:product:{productId}
shop:nearby:{geohash}
order:tracking:{orderId}
rate-limit:{userId}:{route}
tryon:job:{jobId}
```

## AI Service Endpoints

Python FastAPI service:

```text
POST /scan/validate
  Input: body image
  Output: pose quality score, landmarks, retry guidance

POST /avatar/create
  Input: validated scan image, manual measurements
  Output: avatar asset key, body landmarks, size confidence

POST /tryon/generate
  Input: avatar key, product image key, product mask, body landmarks
  Output: generated preview key, fit confidence, warnings

POST /color/analyze
  Input: product image or hex color, user skin tone
  Output: detected colors, harmony score, avoid colors

POST /outfit/recommend
  Input: user style profile, product, catalog context
  Output: pants, shoes, accessories, explanation text

POST /moderation/image
  Input: uploaded image
  Output: safe/unsafe, labels, confidence
```

AI approach:

- MediaPipe Pose for body landmarks.
- OpenCV segmentation and product color extraction.
- Rule-based color harmony for MVP trust and explainability.
- ML ranking layer later using purchase, save, try-on, and vote events.

## MVP to Scale Roadmap

### MVP

- Firebase Auth.
- Manual profile and skin tone.
- Reusable avatar placeholder with scan validation.
- Product catalog, shop distance matching, add to cart, buy now.
- AI try-on job queue with generated preview.
- Feed posts, voting, comments.
- 1-to-1 messaging.
- Razorpay first, Stripe adapter ready.

### V1 City Launch

- Real shop inventory dashboard.
- Courier assignment and Google Maps live tracking.
- Inventory reservation to prevent overselling.
- Basic image moderation.
- Redis feed and inventory caching.
- Rate limiting and signed S3 uploads.

### V2 Growth

- AI drip score.
- Outfit bundles.
- Creator profiles and influencer collections.
- AR live try-on.
- Premium subscription recommendations.
- Brand dashboards and campaign analytics.

### V3 Scale

- City-wise marketplace expansion.
- Multi-warehouse and shop hybrid fulfillment.
- ML feed ranking.
- Personal color model trained from user actions.
- Demand forecasting for local shops.

## Production Quality Notes

- Use Firebase ID token verification in NestJS guards.
- Validate all REST DTOs with class-validator and class-transformer.
- Store images through signed URLs only.
- Keep avatar assets private by default.
- Run moderation before feed publish and try-on share.
- Use Redis-backed rate limits for auth, uploads, chat, and try-on.
- Wrap inventory purchase flow in database transactions.
- Use idempotency keys for order and payment creation.
