# API Contracts

## Product Detail

```json
{
  "id": "product-1",
  "name": "Cobalt Oversized Shirt",
  "brand": "Urban Thread",
  "price": 1499,
  "color": "blue",
  "category": "shirt",
  "sizes": ["S", "M", "L", "XL"],
  "stock": 18,
  "shop": {
    "id": "shop-1",
    "name": "Urban Thread Co.",
    "distanceKm": 1.4,
    "etaMinutes": 42
  }
}
```

## Try-on Job

```json
{
  "avatarId": "avatar-123",
  "productId": "product-1",
  "size": "M",
  "outputMode": "preview"
}
```

Response:

```json
{
  "jobId": "tryon-job-123",
  "status": "queued",
  "socketChannel": "tryon:tryon-job-123:progress"
}
```

## Outfit Recommendation

```json
{
  "headline": "Blue sharpens your neutral undertone.",
  "explanation": "Cobalt creates clean contrast without washing you out.",
  "matchWith": ["Loose ivory pants", "White court sneakers"],
  "colorsToWear": ["Ivory", "White", "Silver"],
  "colorsToAvoid": ["Neon green", "Rust orange"]
}
```

## Create Order

```json
{
  "items": [
    {
      "productId": "product-1",
      "size": "M",
      "quantity": 1
    }
  ],
  "deliveryAddressId": "addr-1",
  "paymentProvider": "razorpay"
}
```

Response:

```json
{
  "orderId": "ord_60min_2049",
  "status": "payment_pending",
  "etaMinutes": 42,
  "paymentIntent": {
    "provider": "razorpay",
    "clientSecret": "..."
  }
}
```
