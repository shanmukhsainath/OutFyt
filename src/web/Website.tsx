import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useMemo, useState } from "react";
import {
  Image,
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Platform,
  Switch,
  Text,
  TextInput,
  useWindowDimensions,
  View
} from "react-native";

import { blueShirtRecommendation, feedPosts, products, shops } from "../data/mockData";
import { CartItem, FeedPost, Product } from "../types/domain";

type ViewKey = "home" | "shop" | "feed" | "post" | "messages" | "profile" | "cart";
type VoteKey = "slay" | "mid" | "nah";
type ScanStatus = "idle" | "requesting_camera" | "capturing" | "analyzing" | "complete" | "error";
type TryOnStatus = "idle" | "preparing" | "generating" | "complete" | "error";

type BodyAnalysisResult = {
  face: { box: number[]; confidence: number } | null;
  body_landmarks: Array<Record<string, number>>;
  skin_tone: { hex: string; category: string; confidence: number; sample_points: number[][] } | null;
  quality: { pose_ok: boolean; lighting_ok: boolean; retry_reason: string | null };
  background_removed_key?: string;
  masks?: Record<string, string>;
};

type TryOnResult = {
  output_url: string;
  provider_job_id: string;
  fit_confidence: number;
  generation_ms: number;
};

const AI_SERVICE_URL = "http://localhost:8001";
const DEMO_SCAN_IMAGE_URL =
  "https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=1800&auto=format&fit=crop";

const tabs: Array<{ key: ViewKey; label: string; icon: keyof typeof Ionicons.glyphMap }> = [
  { key: "home", label: "Home", icon: "home" },
  { key: "shop", label: "Shop", icon: "shirt" },
  { key: "feed", label: "Feed", icon: "sparkles" },
  { key: "post", label: "Post", icon: "add-circle" },
  { key: "messages", label: "Messages", icon: "chatbubble-ellipses" },
  { key: "profile", label: "Profile", icon: "person-circle" },
  { key: "cart", label: "Cart", icon: "bag" }
];

const heroImage =
  "https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=1800&auto=format&fit=crop";

export function Website() {
  const { width } = useWindowDimensions();
  const isWide = width >= 980;
  const isCompact = width < 720;
  const [activeView, setActiveView] = useState<ViewKey>("home");
  const [selectedProductId, setSelectedProductId] = useState(products[0].id);
  const [selectedSize, setSelectedSize] = useState(products[0].sizes[1]);
  const [tryOnEnabled, setTryOnEnabled] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orderStatus, setOrderStatus] = useState<"none" | "placed" | "packed" | "on_the_way">("none");
  const [posts, setPosts] = useState<FeedPost[]>(feedPosts);
  const [caption, setCaption] = useState("");
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState([
    "Maya: White sneakers make the cobalt shirt cleaner.",
    "Style AI: Add ivory pants and a silver chain for balance."
  ]);
  const [avatarReady, setAvatarReady] = useState(false);
  const [scanStatus, setScanStatus] = useState<ScanStatus>("idle");
  const [scanError, setScanError] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<BodyAnalysisResult | null>(null);
  const [scanImageBase64, setScanImageBase64] = useState<string | null>(null);
  const [scanPreviewUrl, setScanPreviewUrl] = useState<string | null>(null);
  const [tryOnStatus, setTryOnStatus] = useState<TryOnStatus>("idle");
  const [tryOnError, setTryOnError] = useState<string | null>(null);
  const [tryOnResult, setTryOnResult] = useState<TryOnResult | null>(null);

  const selectedProduct = products.find((product) => product.id === selectedProductId) ?? products[0];
  const selectedShop = shops.find((shop) => shop.id === selectedProduct.shopId) ?? shops[0];
  const subtotal = cart.reduce((sum, item) => {
    const product = products.find((entry) => entry.id === item.productId);
    return sum + (product?.price ?? 0) * item.quantity;
  }, 0);
  const deliveryFee = cart.length > 0 ? 49 : 0;
  const total = subtotal + deliveryFee;

  const orderSteps = useMemo(
    () => [
      { key: "placed", label: "Order placed", done: orderStatus !== "none" },
      { key: "packed", label: "Shop packing", done: orderStatus === "packed" || orderStatus === "on_the_way" },
      { key: "on_the_way", label: "Delivery partner assigned", done: orderStatus === "on_the_way" },
      { key: "delivered", label: "Delivered", done: false }
    ],
    [orderStatus]
  );

  function openProduct(product: Product) {
    setSelectedProductId(product.id);
    setSelectedSize(product.sizes[0]);
    setActiveView("shop");
  }

  function addSelectedToCart() {
    setCart((current) => {
      const existing = current.find((item) => item.productId === selectedProduct.id && item.size === selectedSize);
      if (existing) {
        return current.map((item) =>
          item.productId === selectedProduct.id && item.size === selectedSize
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...current, { productId: selectedProduct.id, size: selectedSize, quantity: 1 }];
    });
    setActiveView("cart");
  }

  function placeOrder() {
    if (cart.length === 0) {
      setCart([{ productId: selectedProduct.id, size: selectedSize, quantity: 1 }]);
    }
    setOrderStatus("placed");
    setActiveView("cart");
  }

  function vote(postId: string, voteKey: VoteKey) {
    setPosts((current) =>
      current.map((post) =>
        post.id === postId
          ? { ...post, votes: { ...post.votes, [voteKey]: post.votes[voteKey] + 1 } }
          : post
      )
    );
  }

  function publishPost() {
    if (!caption.trim()) {
      return;
    }
    setPosts((current) => [
      {
        id: `feed-${Date.now()}`,
        username: "shan.styles",
        avatarUrl:
          "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=300&auto=format&fit=crop",
        imageUrl: selectedProduct.imageUrl,
        caption: caption.trim(),
        occasion: "AI Try-on",
        style: "Street minimal",
        votes: { slay: 0, mid: 0, nah: 0 }
      },
      ...current
    ]);
    setCaption("");
    setActiveView("feed");
  }

  function sendMessage() {
    if (!chatInput.trim()) {
      return;
    }
    setMessages((current) => [...current, `You: ${chatInput.trim()}`]);
    setChatInput("");
  }

  async function requestCameraFrame() {
    if (Platform.OS !== "web") {
      throw new Error("Camera capture is available on web only in this demo.");
    }

    const mediaDevices = typeof navigator !== "undefined" ? navigator.mediaDevices : undefined;
    if (!mediaDevices?.getUserMedia) {
      throw new Error("This browser does not support camera capture.");
    }

    const stream = await mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: "user" }
    });

    const video = document.createElement("video") as HTMLVideoElement & { srcObject?: MediaStream | null };
    video.autoplay = true;
    video.playsInline = true;
    video.muted = true;
    video.srcObject = stream;

    try {
      await new Promise<void>((resolve, reject) => {
        video.onloadedmetadata = () => resolve();
        video.onerror = () => reject(new Error("Unable to start the camera stream."));
      });
      await video.play();

      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth || 720;
      canvas.height = video.videoHeight || 960;
      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error("Camera canvas unavailable.");
      }

      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
      const [, base64] = dataUrl.split(",");
      if (!base64) {
        throw new Error("Could not capture the camera frame.");
      }

      return { base64, previewUrl: dataUrl };
    } finally {
      stream.getTracks().forEach((track) => track.stop());
      video.srcObject = null;
    }
  }

  async function postJson<T>(path: string, body: Record<string, unknown>) {
    const response = await fetch(`${AI_SERVICE_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });

    const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>;
    if (!response.ok) {
      const message = typeof payload.detail === "string" ? payload.detail : `Request failed (${response.status})`;
      throw new Error(message);
    }

    return payload as T;
  }

  async function loadImageAsBase64(imageUrl: string) {
    const response = await fetch(imageUrl);
    if (!response.ok) {
      throw new Error("Could not load the demo scan image.");
    }

    const blob = await response.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result !== "string") {
          reject(new Error("Could not convert the demo scan image."));
          return;
        }

        const [, base64] = reader.result.split(",");
        if (!base64) {
          reject(new Error("Could not convert the demo scan image."));
          return;
        }

        resolve(base64);
      };
      reader.onerror = () => reject(new Error("Could not convert the demo scan image."));
      reader.readAsDataURL(blob);
    });
  }

  function formatError(error: unknown) {
    return error instanceof Error ? error.message : "Something went wrong.";
  }

  async function startAvatarScan() {
    setActiveView("profile");
    setScanError(null);
    setScanResult(null);
    setScanImageBase64(null);
    setScanPreviewUrl(null);
    setAvatarReady(false);
    setScanStatus("requesting_camera");
    setMessages((current) => [...current, "Style AI: Requesting camera access for avatar scanning."]);

    try {
      let frame: { base64: string; previewUrl: string };
      try {
        frame = await requestCameraFrame();
        setMessages((current) => [...current, "Style AI: Camera access granted. Capturing a live scan."]);
      } catch {
        const base64 = await loadImageAsBase64(DEMO_SCAN_IMAGE_URL);
        frame = { base64, previewUrl: DEMO_SCAN_IMAGE_URL };
        setMessages((current) => [...current, "Style AI: Camera unavailable here, using a demo scan image."]);
      }

      setScanStatus("capturing");
      setScanImageBase64(frame.base64);
      setScanPreviewUrl(frame.previewUrl);
      setScanStatus("analyzing");

      const result = await postJson<BodyAnalysisResult>("/v1/analyze/body", {
        image_base64: frame.base64
      });

      setScanResult(result);
      setAvatarReady(true);
      setScanStatus("complete");
      setMessages((current) => [...current, "Style AI: Avatar scan complete. Fit profile updated."]);
    } catch (error) {
      setScanStatus("error");
      setAvatarReady(false);
      setScanError(formatError(error));
    }
  }

  async function startTryOnRender() {
    setActiveView("shop");
    setTryOnError(null);
    setTryOnResult(null);

    if (!scanImageBase64) {
      setTryOnStatus("error");
      setTryOnError("Scan your avatar first so TRY WITH AI can use a camera capture.");
      return;
    }

    setTryOnStatus("preparing");

    try {
      const result = await postJson<TryOnResult>("/v1/generate/try-on", {
        user_image_base64: scanImageBase64,
        product_image_url: selectedProduct.imageUrl,
        product_description: `${selectedProduct.color} ${selectedProduct.name.toLowerCase()}`,
        skin_tone_hex: scanResult?.skin_tone?.hex ?? "#A8755B",
        body_landmarks: scanResult?.body_landmarks ?? [],
        provider: "replicate"
      });

      setTryOnResult(result);
      setTryOnEnabled(true);
      setTryOnStatus("complete");
    } catch (error) {
      setTryOnEnabled(true);
      setTryOnStatus("error");
      setTryOnError(formatError(error));
      setTryOnResult({
        output_url: selectedProduct.imageUrl,
        provider_job_id: "demo-fallback",
        fit_confidence: 0.74,
        generation_ms: 0
      });
    }
  }

  return (
    <View style={styles.appShell}>
      <View style={[styles.sidebar, !isWide && styles.topbar]}>
        <Pressable onPress={() => setActiveView("home")} style={styles.brand}>
          <View style={styles.logoMark}>
            <Text style={styles.logoMarkText}>F</Text>
          </View>
          {!isCompact ? <Text style={styles.logoText}>OutFyt</Text> : null}
        </Pressable>

        <ScrollView
          horizontal={!isWide}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[styles.navList, !isWide && styles.navListRow]}
        >
          {tabs.map((tab) => {
            const active = activeView === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setActiveView(tab.key)}
                style={[styles.navItem, active && styles.navItemActive, !isWide && styles.navItemCompact]}
              >
                <Ionicons name={tab.icon} size={18} color={active ? "white" : "#696676"} />
                <Text style={[styles.navText, active && styles.navTextActive]}>{tab.label}</Text>
                {tab.key === "cart" && cart.length > 0 ? (
                  <View style={styles.cartBadge}>
                    <Text style={styles.cartBadgeText}>{cart.length}</Text>
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentInner}>
        {activeView === "home" ? (
          <HomeView
            isWide={isWide}
            isCompact={isCompact}
            selectedProduct={selectedProduct}
            openProduct={openProduct}
            goShop={() => setActiveView("shop")}
            goScan={startAvatarScan}
            tryOnEnabled={tryOnEnabled}
            setTryOnEnabled={setTryOnEnabled}
            scanStatus={scanStatus}
            avatarReady={avatarReady}
          />
        ) : null}

        {activeView === "shop" ? (
          <ShopView
            isWide={isWide}
            selectedProduct={selectedProduct}
            selectedShop={selectedShop}
            selectedSize={selectedSize}
            setSelectedSize={setSelectedSize}
            tryOnEnabled={tryOnEnabled}
            setTryOnEnabled={(enabled) => {
              setTryOnEnabled(enabled);
              if (enabled) {
                void startTryOnRender();
              } else {
                setTryOnStatus("idle");
                setTryOnError(null);
              }
            }}
            openProduct={openProduct}
            addSelectedToCart={addSelectedToCart}
            placeOrder={placeOrder}
            tryOnStatus={tryOnStatus}
            tryOnError={tryOnError}
            tryOnResult={tryOnResult}
            scanResult={scanResult}
            startTryOnRender={startTryOnRender}
          />
        ) : null}

        {activeView === "feed" ? <FeedView posts={posts} vote={vote} /> : null}

        {activeView === "post" ? (
          <PostView
            caption={caption}
            setCaption={setCaption}
            publishPost={publishPost}
            selectedProduct={selectedProduct}
            tryOnEnabled={tryOnEnabled}
          />
        ) : null}

        {activeView === "messages" ? (
          <MessagesView
            messages={messages}
            chatInput={chatInput}
            setChatInput={setChatInput}
            sendMessage={sendMessage}
            suggest={() =>
              setMessages((current) => [
                ...current,
                "Style AI: Book the cobalt shirt with ivory pants. It is the strongest 60-minute look."
              ])
            }
          />
        ) : null}

        {activeView === "profile" ? (
          <ProfileView
            avatarReady={avatarReady}
            setAvatarReady={setAvatarReady}
            cartCount={cart.length}
            startAvatarScan={startAvatarScan}
            scanStatus={scanStatus}
            scanError={scanError}
            scanResult={scanResult}
            scanPreviewUrl={scanPreviewUrl}
          />
        ) : null}

        {activeView === "cart" ? (
          <CartView
            cart={cart}
            subtotal={subtotal}
            deliveryFee={deliveryFee}
            total={total}
            orderStatus={orderStatus}
            orderSteps={orderSteps}
            selectedProduct={selectedProduct}
            placeOrder={placeOrder}
            advanceOrder={() =>
              setOrderStatus((current) =>
                current === "none" ? "placed" : current === "placed" ? "packed" : "on_the_way"
              )
            }
            removeItem={(productId, size) =>
              setCart((current) => current.filter((item) => item.productId !== productId || item.size !== size))
            }
          />
        ) : null}
      </ScrollView>
    </View>
  );
}

function HomeView({
  isWide,
  isCompact,
  selectedProduct,
  openProduct,
  goShop,
  goScan,
  tryOnEnabled,
  setTryOnEnabled,
  scanStatus,
  avatarReady
}: {
  isWide: boolean;
  isCompact: boolean;
  selectedProduct: Product;
  openProduct: (product: Product) => void;
  goShop: () => void;
  goScan: () => void;
  tryOnEnabled: boolean;
  setTryOnEnabled: (enabled: boolean) => void;
  scanStatus: ScanStatus;
  avatarReady: boolean;
}) {
  return (
    <View>
      <ImageBackground source={{ uri: heroImage }} imageStyle={styles.heroImage} style={styles.hero}>
        <LinearGradient colors={["rgba(9,9,14,0.24)", "rgba(9,9,14,0.9)"]} style={styles.heroOverlay}>
          <View style={[styles.heroLayout, isWide && styles.heroLayoutWide]}>
            <View style={styles.heroCopy}>
              <Text style={styles.eyebrow}>AI fashion quick commerce</Text>
              <Text style={[styles.heroTitle, isCompact && styles.heroTitleCompact]}>
                Try with AI, book the look, get it fast.
              </Text>
              <Text style={styles.heroBody}>
                A responsive web app for browsing local shop inventory, trying products on your AI avatar, buying, and
                tracking 60-90 minute delivery.
              </Text>
              <View style={styles.ctaRow}>
                <Pressable onPress={goShop} style={styles.primaryCta}>
                  <Text style={styles.primaryCtaText}>Shop now</Text>
                </Pressable>
                <Pressable onPress={goScan} style={styles.secondaryCta}>
                  <Ionicons name="body" color="white" size={18} />
                  <Text style={styles.secondaryCtaText}>
                    {scanStatus === "requesting_camera" || scanStatus === "capturing" || scanStatus === "analyzing"
                      ? "Scanning..."
                      : avatarReady
                        ? "Rescan avatar"
                        : "Scan avatar"}
                  </Text>
                </Pressable>
              </View>
            </View>
            <View style={styles.heroTryCard}>
              <Text style={styles.panelLabel}>Selected drop</Text>
              <Text style={styles.panelTitle}>{selectedProduct.name}</Text>
              <View style={styles.toggleRowDark}>
                <Text style={styles.toggleLabelDark}>AI try-on preview</Text>
                <Switch value={tryOnEnabled} onValueChange={setTryOnEnabled} />
              </View>
              <View style={styles.flowHintCard}>
                <Text style={styles.flowHintTitle}>
                  {avatarReady ? "Avatar ready for AI try-on" : "Camera scan needed for AI avatar"}
                </Text>
                <Text style={styles.flowHintBody}>
                  {scanStatus === "requesting_camera" || scanStatus === "capturing" || scanStatus === "analyzing"
                    ? "Requesting browser camera access, capturing a frame, and sending it to the analysis endpoint."
                    : "Use Scan avatar to request the camera, then turn on TRY WITH AI for a generated preview."}
                </Text>
              </View>
              <Pressable onPress={() => openProduct(selectedProduct)} style={styles.darkButton}>
                <Text style={styles.darkButtonText}>View product detail</Text>
              </Pressable>
            </View>
          </View>
        </LinearGradient>
      </ImageBackground>

      <Section title="Trending products" eyebrow="Discover">
        <View style={[styles.cardGrid, isWide && styles.cardGridWide]}>
          {products.map((product) => (
            <ProductTile key={product.id} product={product} onPress={() => openProduct(product)} />
          ))}
        </View>
      </Section>

      <Section title="Nearby shops ready to fulfill" eyebrow="Local delivery">
        <View style={[styles.shopGrid, isWide && styles.shopGridWide]}>
          {shops.map((shop) => (
            <View key={shop.id} style={styles.shopCard}>
              <Text style={styles.shopName}>{shop.name}</Text>
              <Text style={styles.shopMeta}>
                {shop.locality} | {shop.distanceKm} km | stock {shop.inventoryHealth}
              </Text>
              <Text style={styles.shopEta}>{shop.etaMinutes} min delivery</Text>
            </View>
          ))}
        </View>
      </Section>
    </View>
  );
}

function ShopView({
  isWide,
  selectedProduct,
  selectedShop,
  selectedSize,
  setSelectedSize,
  tryOnEnabled,
  setTryOnEnabled,
  openProduct,
  addSelectedToCart,
  placeOrder,
  tryOnStatus,
  tryOnError,
  tryOnResult,
  scanResult,
  startTryOnRender
}: {
  isWide: boolean;
  selectedProduct: Product;
  selectedShop: (typeof shops)[number];
  selectedSize: string;
  setSelectedSize: (size: string) => void;
  tryOnEnabled: boolean;
  setTryOnEnabled: (enabled: boolean) => void;
  openProduct: (product: Product) => void;
  addSelectedToCart: () => void;
  placeOrder: () => void;
  tryOnStatus: TryOnStatus;
  tryOnError: string | null;
  tryOnResult: TryOnResult | null;
  scanResult: BodyAnalysisResult | null;
  startTryOnRender: () => void;
}) {
  return (
    <View>
      <View style={[styles.shopDetailLayout, isWide && styles.shopDetailLayoutWide]}>
        <ImageBackground source={{ uri: selectedProduct.imageUrl }} imageStyle={styles.productHeroImage} style={styles.productHero}>
          {tryOnEnabled ? (
            <View style={styles.avatarOverlay}>
              <View style={styles.avatarShape}>
                <Text style={styles.avatarText}>Your AI Avatar</Text>
              </View>
              <Text style={styles.fitPill}>Fit mapped to body shape</Text>
            </View>
          ) : (
            <LinearGradient colors={["transparent", "rgba(0,0,0,0.72)"]} style={styles.productHeroShade}>
              <Text style={styles.visualBadge}>Shop model</Text>
            </LinearGradient>
          )}
        </ImageBackground>

        <View style={styles.productInfoPanel}>
          <Text style={styles.cardKicker}>{selectedProduct.brand}</Text>
          <Text style={styles.detailTitleDark}>{selectedProduct.name}</Text>
          <Text style={styles.priceText}>Rs {selectedProduct.price}</Text>
          <Text style={styles.detailBodyDark}>
            {selectedShop.name} | {selectedShop.distanceKm} km away | {selectedProduct.deliveryMinutes} min ETA |{" "}
            {selectedProduct.stock} in stock
          </Text>

          <View style={styles.toggleRow}>
            <View>
              <Text style={styles.controlTitleDark}>TRY WITH AI</Text>
              <Text style={styles.controlSubDark}>Switch from model preview to your reusable avatar.</Text>
            </View>
            <Switch
              value={tryOnEnabled}
              onValueChange={(enabled) => {
                setTryOnEnabled(enabled);
                if (enabled) {
                  startTryOnRender();
                }
              }}
            />
          </View>

          <View style={styles.flowStatusCard}>
            <Text style={styles.flowStatusTitle}>
              {tryOnStatus === "generating"
                ? "Rendering AI preview..."
                : tryOnStatus === "complete"
                  ? "AI preview ready"
                  : tryOnStatus === "error"
                    ? "AI preview fallback"
                    : "Ready to generate"}
            </Text>
            <Text style={styles.flowStatusBody}>
              {tryOnStatus === "generating"
                ? "Calling the try-on endpoint with your scan and product image."
                : tryOnStatus === "complete"
                  ? `Provider ${tryOnResult?.provider_job_id ?? "unknown"} returned in ${tryOnResult?.generation_ms ?? 0} ms.`
                  : tryOnStatus === "error"
                    ? tryOnError ?? "The AI service returned a fallback preview."
                    : scanResult
                      ? `Scan ready with ${scanResult.skin_tone?.category ?? "unknown"} tone. Turn on TRY WITH AI to render.`
                      : "Scan your avatar first, then turn on TRY WITH AI to call the render API."}
            </Text>
            {tryOnResult ? (
              <View style={styles.resultPreviewCard}>
                <Image source={{ uri: tryOnResult.output_url }} style={styles.resultPreviewImage} />
                <View style={styles.resultPreviewMeta}>
                  <Text style={styles.resultPreviewLabel}>Fit confidence</Text>
                  <Text style={styles.resultPreviewValue}>{Math.round(tryOnResult.fit_confidence * 100)}%</Text>
                </View>
              </View>
            ) : null}
          </View>

          <Pressable onPress={startTryOnRender} style={styles.secondaryButtonFull}>
            <Text style={styles.secondaryButtonText}>Render TRY WITH AI preview</Text>
          </Pressable>

          <Text style={styles.controlTitleDark}>Choose size</Text>
          <View style={styles.sizeRow}>
            {selectedProduct.sizes.map((size) => {
              const active = selectedSize === size;
              return (
                <Pressable
                  key={size}
                  onPress={() => setSelectedSize(size)}
                  style={[styles.sizeButton, active && styles.sizeButtonActive]}
                >
                  <Text style={[styles.sizeText, active && styles.sizeTextActive]}>{size}</Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.actionRow}>
            <Pressable onPress={addSelectedToCart} style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonText}>Add to cart</Text>
            </Pressable>
            <Pressable onPress={placeOrder} style={styles.primaryButton}>
              <Text style={styles.primaryButtonText}>Book / Buy now</Text>
            </Pressable>
          </View>
        </View>
      </View>

      <Section title="AI outfit and color suggestions" eyebrow="Personal stylist">
        <View style={styles.recoCard}>
          <Text style={styles.recoTitle}>{blueShirtRecommendation.headline}</Text>
          <Text style={styles.recoBody}>{blueShirtRecommendation.explanation}</Text>
          <View style={styles.chipRow}>
            {blueShirtRecommendation.matchWith.map((item) => (
              <View key={item} style={styles.chip}>
                <Text style={styles.chipText}>{item}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.greenText}>Wear: {blueShirtRecommendation.colorsToWear.join(", ")}</Text>
          <Text style={styles.orangeText}>Avoid: {blueShirtRecommendation.colorsToAvoid.join(", ")}</Text>
        </View>
      </Section>

      <Section title="More available now" eyebrow="Inventory">
        <View style={[styles.cardGrid, isWide && styles.cardGridWide]}>
          {products.map((product) => (
            <ProductTile key={product.id} product={product} onPress={() => openProduct(product)} />
          ))}
        </View>
      </Section>
    </View>
  );
}

function FeedView({ posts, vote }: { posts: FeedPost[]; vote: (postId: string, voteKey: VoteKey) => void }) {
  return (
    <Section title="Social fashion feed" eyebrow="Vote-based style proof">
      <View style={styles.feedList}>
        {posts.map((post) => (
          <View key={post.id} style={styles.feedCard}>
            <View style={styles.feedAuthor}>
              <Image source={{ uri: post.avatarUrl }} style={styles.feedAvatar} />
              <View>
                <Text style={styles.feedName}>{post.username}</Text>
                <Text style={styles.feedMeta}>
                  {post.occasion} | {post.style}
                </Text>
              </View>
            </View>
            <Image source={{ uri: post.imageUrl }} style={styles.feedImage} />
            <Text style={styles.feedCaption}>{post.caption}</Text>
            <View style={styles.voteRow}>
              <VoteButton label="Slay" value={post.votes.slay} onPress={() => vote(post.id, "slay")} />
              <VoteButton label="Mid" value={post.votes.mid} onPress={() => vote(post.id, "mid")} />
              <VoteButton label="Nah" value={post.votes.nah} onPress={() => vote(post.id, "nah")} />
            </View>
          </View>
        ))}
      </View>
    </Section>
  );
}

function PostView({
  caption,
  setCaption,
  publishPost,
  selectedProduct,
  tryOnEnabled
}: {
  caption: string;
  setCaption: (value: string) => void;
  publishPost: () => void;
  selectedProduct: Product;
  tryOnEnabled: boolean;
}) {
  return (
    <Section title="Create a fashion post" eyebrow="Share real outfits or AI looks">
      <View style={styles.formGrid}>
        <ImageBackground source={{ uri: selectedProduct.imageUrl }} imageStyle={styles.postPreviewImage} style={styles.postPreview}>
          <LinearGradient colors={["transparent", "rgba(0,0,0,0.74)"]} style={styles.postPreviewShade}>
            <Text style={styles.visualBadge}>{tryOnEnabled ? "AI try-on" : "Real outfit"}</Text>
            <Text style={styles.visualTitleSmall}>{selectedProduct.name}</Text>
          </LinearGradient>
        </ImageBackground>
        <View style={styles.formPanel}>
          <Text style={styles.controlTitle}>Caption</Text>
          <TextInput
            value={caption}
            onChangeText={setCaption}
            multiline
            placeholder="Ask the feed: Is this a Slay, Mid, or Nah?"
            placeholderTextColor="#8A8498"
            style={styles.textArea}
          />
          <View style={styles.chipRow}>
            {["AI Try-on", "Brunch", "Street", "Minimal"].map((tag) => (
              <View key={tag} style={styles.lightChip}>
                <Text style={styles.lightChipText}>{tag}</Text>
              </View>
            ))}
          </View>
          <Pressable onPress={publishPost} style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>Preview and post</Text>
          </Pressable>
        </View>
      </View>
    </Section>
  );
}

function MessagesView({
  messages,
  chatInput,
  setChatInput,
  sendMessage,
  suggest
}: {
  messages: string[];
  chatInput: string;
  setChatInput: (value: string) => void;
  sendMessage: () => void;
  suggest: () => void;
}) {
  return (
    <Section title="Style chat" eyebrow="Messages">
      <View style={styles.messageShell}>
        <View style={styles.messageList}>
          {messages.map((message, index) => (
            <View key={`${message}-${index}`} style={message.startsWith("You:") ? styles.messageMine : styles.messageBubble}>
              <Text style={styles.messageText}>{message}</Text>
            </View>
          ))}
        </View>
        <View style={styles.inputRow}>
          <TextInput
            value={chatInput}
            onChangeText={setChatInput}
            placeholder="Ask for fashion advice"
            placeholderTextColor="#8A8498"
            style={styles.messageInput}
          />
          <Pressable onPress={sendMessage} style={styles.iconButton}>
            <Ionicons name="send" color="white" size={18} />
          </Pressable>
        </View>
        <Pressable onPress={suggest} style={styles.aiSuggestButton}>
          <Ionicons name="sparkles" color="white" size={18} />
          <Text style={styles.primaryButtonText}>AI Suggest Outfit</Text>
        </Pressable>
      </View>
    </Section>
  );
}

function ProfileView({
  avatarReady,
  setAvatarReady,
  cartCount,
  startAvatarScan,
  scanStatus,
  scanError,
  scanResult,
  scanPreviewUrl
}: {
  avatarReady: boolean;
  setAvatarReady: (ready: boolean) => void;
  cartCount: number;
  startAvatarScan: () => void;
  scanStatus: ScanStatus;
  scanError: string | null;
  scanResult: BodyAnalysisResult | null;
  scanPreviewUrl: string | null;
}) {
  return (
    <Section title="Profile and AI avatar" eyebrow="Your style identity">
      <View style={styles.profileGrid}>
        <View style={styles.profileCard}>
          <View style={styles.profileAvatar}>
            <Text style={styles.profileAvatarText}>AI</Text>
          </View>
          <Text style={styles.profileName}>@shan.styles</Text>
          <Text style={styles.profileMeta}>Neutral undertone | 172 cm | relaxed fit preference</Text>
          <Pressable onPress={startAvatarScan} style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>
              {scanStatus === "requesting_camera" || scanStatus === "capturing" || scanStatus === "analyzing"
                ? "Scanning..."
                : avatarReady
                  ? "Rescan avatar"
                  : "Scan avatar"}
            </Text>
          </Pressable>
        </View>
        <View style={styles.statsGrid}>
          {[
            ["Avatar", avatarReady ? "Ready" : "Needed"],
            ["Saved looks", "34"],
            ["Orders", String(cartCount)],
            ["Skin tone", "Neutral"]
          ].map(([label, value]) => (
            <View key={label} style={styles.statCard}>
              <Text style={styles.statValue}>{value}</Text>
              <Text style={styles.statLabel}>{label}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.scanPanel}>
        <Text style={styles.recoTitle}>Camera scan</Text>
        <Text style={styles.recoBody}>
          Scan avatar requests browser camera access, captures a frame, and sends it to the AI analysis endpoint.
        </Text>
        {scanError ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorTitle}>Scan failed</Text>
            <Text style={styles.errorBody}>{scanError}</Text>
          </View>
        ) : null}
        {scanPreviewUrl ? (
          <View style={styles.scanPreviewWrap}>
            <Image source={{ uri: scanPreviewUrl }} style={styles.scanPreview} />
            <Text style={styles.scanPreviewLabel}>Captured camera frame</Text>
          </View>
        ) : null}
        <View style={styles.flowStatusCard}>
          <Text style={styles.flowStatusTitle}>
            {scanStatus === "requesting_camera"
              ? "Requesting camera permission..."
              : scanStatus === "capturing"
                ? "Capturing scan frame..."
                : scanStatus === "analyzing"
                  ? "Analyzing body and skin tone..."
                  : scanStatus === "complete"
                    ? "Avatar scan complete"
                    : scanStatus === "error"
                      ? "Camera scan needs attention"
                      : "Ready to scan"}
          </Text>
          <Text style={styles.flowStatusBody}>
            {scanStatus === "complete" && scanResult
              ? `Skin tone ${scanResult.skin_tone?.category ?? "Unknown"} (${scanResult.skin_tone?.hex ?? "#000000"}), pose ${scanResult.quality.pose_ok ? "ok" : "needs retake"}.`
              : scanStatus === "error"
                ? "If the browser blocked camera access, allow it and try again."
                : "Use a full-body, front-facing frame with good light for the best result."}
          </Text>
          {scanStatus === "complete" && scanResult ? (
            <View style={styles.scanPillRow}>
              <View style={styles.scanPill}>
                <Text style={styles.scanPillLabel}>Tone</Text>
                <Text style={styles.scanPillValue}>{scanResult.skin_tone?.category ?? "Unknown"}</Text>
              </View>
              <View style={styles.scanPill}>
                <Text style={styles.scanPillLabel}>Lighting</Text>
                <Text style={styles.scanPillValue}>{scanResult.quality.lighting_ok ? "Good" : "Low"}</Text>
              </View>
              <View style={styles.scanPill}>
                <Text style={styles.scanPillLabel}>Pose</Text>
                <Text style={styles.scanPillValue}>{scanResult.quality.pose_ok ? "Good" : "Retake"}</Text>
              </View>
            </View>
          ) : null}
        </View>
      </View>
    </Section>
  );
}

function CartView({
  cart,
  subtotal,
  deliveryFee,
  total,
  orderStatus,
  orderSteps,
  selectedProduct,
  placeOrder,
  advanceOrder,
  removeItem
}: {
  cart: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  orderStatus: "none" | "placed" | "packed" | "on_the_way";
  orderSteps: Array<{ key: string; label: string; done: boolean }>;
  selectedProduct: Product;
  placeOrder: () => void;
  advanceOrder: () => void;
  removeItem: (productId: string, size: string) => void;
}) {
  return (
    <Section title="Cart, booking, and delivery tracking" eyebrow="Checkout">
      <View style={styles.cartLayout}>
        <View style={styles.cartPanel}>
          {cart.length === 0 ? (
            <View style={styles.emptyCart}>
              <Text style={styles.recoTitle}>Your cart is empty.</Text>
              <Text style={styles.recoBody}>Use Book / Buy now on {selectedProduct.name} to start a delivery order.</Text>
            </View>
          ) : (
            cart.map((item) => {
              const product = products.find((entry) => entry.id === item.productId) ?? selectedProduct;
              return (
                <View key={`${item.productId}-${item.size}`} style={styles.cartItem}>
                  <Image source={{ uri: product.imageUrl }} style={styles.cartImage} />
                  <View style={styles.cartCopy}>
                    <Text style={styles.cartName}>{product.name}</Text>
                    <Text style={styles.cartMeta}>
                      Size {item.size} | Qty {item.quantity} | {product.deliveryMinutes} min
                    </Text>
                  </View>
                  <Pressable onPress={() => removeItem(item.productId, item.size)} style={styles.removeButton}>
                    <Ionicons name="close" color="#696676" size={18} />
                  </Pressable>
                </View>
              );
            })
          )}
        </View>

        <View style={styles.summaryPanel}>
          <Text style={styles.controlTitle}>Payment summary</Text>
          <PriceRow label="Subtotal" value={`Rs ${subtotal}`} />
          <PriceRow label="Delivery" value={`Rs ${deliveryFee}`} />
          <PriceRow label="Total" value={`Rs ${total}`} strong />
          <Pressable onPress={placeOrder} style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>Confirm booking</Text>
          </Pressable>
          {orderStatus !== "none" ? (
            <Pressable onPress={advanceOrder} style={styles.secondaryButtonFull}>
              <Text style={styles.secondaryButtonText}>Advance demo tracking</Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      <View style={styles.trackingPanel}>
        <Text style={styles.recoTitle}>Order tracking</Text>
        <Text style={styles.recoBody}>
          {orderStatus === "none"
            ? "No active order yet."
            : "Urban Thread Co. is fulfilling the order with a nearby delivery partner."}
        </Text>
        <View style={styles.timeline}>
          {orderSteps.map((step) => (
            <View key={step.key} style={styles.timelineRow}>
              <View style={[styles.timelineDot, step.done && styles.timelineDotDone]} />
              <Text style={styles.timelineText}>{step.label}</Text>
            </View>
          ))}
        </View>
      </View>
    </Section>
  );
}

function ProductTile({ product, onPress }: { product: Product; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.productCard}>
      <ImageBackground source={{ uri: product.imageUrl }} imageStyle={styles.productImage} style={styles.productImageWrap}>
        <LinearGradient colors={["transparent", "rgba(0,0,0,0.72)"]} style={styles.productOverlay}>
          <Text style={styles.productName}>{product.name}</Text>
          <Text style={styles.productMeta}>
            Rs {product.price} | {product.deliveryMinutes} min | {product.stock} left
          </Text>
        </LinearGradient>
      </ImageBackground>
    </Pressable>
  );
}

function VoteButton({ label, value, onPress }: { label: string; value: number; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.voteButton}>
      <Text style={styles.voteLabel}>{label}</Text>
      <Text style={styles.voteValue}>{value}</Text>
    </Pressable>
  );
}

function PriceRow({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <View style={styles.priceRow}>
      <Text style={[styles.priceLabel, strong && styles.priceStrong]}>{label}</Text>
      <Text style={[styles.priceValue, strong && styles.priceStrong]}>{value}</Text>
    </View>
  );
}

function Section({ eyebrow, title, children }: { eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionEyebrow}>{eyebrow}</Text>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  appShell: {
    backgroundColor: "#F8F7FB",
    flex: 1,
    flexDirection: "row"
  },
  sidebar: {
    backgroundColor: "#FFFFFF",
    borderRightColor: "#E8E4F0",
    borderRightWidth: 1,
    padding: 16,
    width: 236
  },
  topbar: {
    alignItems: "center",
    borderRightWidth: 0,
    borderBottomColor: "#E8E4F0",
    borderBottomWidth: 1,
    flexDirection: "row",
    height: 78,
    left: 0,
    position: "absolute",
    right: 0,
    top: 0,
    width: "100%",
    zIndex: 5
  },
  brand: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    marginBottom: 24
  },
  logoMark: {
    alignItems: "center",
    backgroundColor: "#15131A",
    borderRadius: 12,
    height: 40,
    justifyContent: "center",
    width: 40
  },
  logoMarkText: {
    color: "white",
    fontSize: 20,
    fontWeight: "900"
  },
  logoText: {
    color: "#15131A",
    fontSize: 22,
    fontWeight: "900"
  },
  navList: {
    gap: 8
  },
  navListRow: {
    flexDirection: "row",
    paddingLeft: 8
  },
  navItem: {
    alignItems: "center",
    borderRadius: 14,
    flexDirection: "row",
    gap: 10,
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 10
  },
  navItemCompact: {
    minWidth: 110
  },
  navItemActive: {
    backgroundColor: "#7C3AED"
  },
  navText: {
    color: "#696676",
    fontSize: 14,
    fontWeight: "900"
  },
  navTextActive: {
    color: "white"
  },
  cartBadge: {
    alignItems: "center",
    backgroundColor: "#FF6B8B",
    borderRadius: 10,
    height: 20,
    justifyContent: "center",
    minWidth: 20,
    paddingHorizontal: 5
  },
  cartBadgeText: {
    color: "white",
    fontSize: 11,
    fontWeight: "900"
  },
  content: {
    flex: 1
  },
  contentInner: {
    paddingBottom: 64,
    paddingTop: 0
  },
  hero: {
    minHeight: 620
  },
  heroImage: {
    resizeMode: "cover"
  },
  heroOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    padding: 28
  },
  heroLayout: {
    gap: 20,
    marginHorizontal: "auto" as never,
    maxWidth: 1180,
    width: "100%"
  },
  heroLayoutWide: {
    alignItems: "flex-end",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  heroCopy: {
    maxWidth: 720
  },
  eyebrow: {
    color: "#C4B5FD",
    fontSize: 13,
    fontWeight: "900",
    marginBottom: 10,
    textTransform: "uppercase"
  },
  heroTitle: {
    color: "white",
    fontSize: 60,
    fontWeight: "900",
    lineHeight: 66
  },
  heroTitleCompact: {
    fontSize: 38,
    lineHeight: 44
  },
  heroBody: {
    color: "rgba(255,255,255,0.86)",
    fontSize: 18,
    lineHeight: 28,
    marginTop: 14,
    maxWidth: 640
  },
  ctaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 22
  },
  primaryCta: {
    backgroundColor: "white",
    borderRadius: 999,
    paddingHorizontal: 22,
    paddingVertical: 14
  },
  primaryCtaText: {
    color: "#15131A",
    fontSize: 15,
    fontWeight: "900"
  },
  secondaryCta: {
    alignItems: "center",
    borderColor: "rgba(255,255,255,0.42)",
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 22,
    paddingVertical: 14
  },
  secondaryCtaText: {
    color: "white",
    fontSize: 15,
    fontWeight: "900"
  },
  heroTryCard: {
    backgroundColor: "rgba(255,255,255,0.14)",
    borderColor: "rgba(255,255,255,0.22)",
    borderRadius: 24,
    borderWidth: 1,
    padding: 22,
    width: 360
  },
  panelLabel: {
    color: "#99F6E4",
    fontSize: 12,
    fontWeight: "900",
    textTransform: "uppercase"
  },
  panelTitle: {
    color: "white",
    fontSize: 24,
    fontWeight: "900",
    lineHeight: 30,
    marginTop: 8
  },
  toggleRowDark: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 18
  },
  toggleLabelDark: {
    color: "white",
    fontSize: 14,
    fontWeight: "800"
  },
  darkButton: {
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 14,
    marginTop: 18,
    paddingVertical: 13
  },
  darkButtonText: {
    color: "#15131A",
    fontWeight: "900"
  },
  flowHintCard: {
    backgroundColor: "rgba(255,255,255,0.08)",
    borderColor: "rgba(255,255,255,0.14)",
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 16,
    padding: 14
  },
  flowHintTitle: {
    color: "white",
    fontSize: 15,
    fontWeight: "900"
  },
  flowHintBody: {
    color: "rgba(255,255,255,0.78)",
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6
  },
  section: {
    marginHorizontal: "auto" as never,
    maxWidth: 1180,
    paddingHorizontal: 24,
    paddingTop: 52,
    width: "100%"
  },
  sectionEyebrow: {
    color: "#7C3AED",
    fontSize: 13,
    fontWeight: "900",
    marginBottom: 8,
    textTransform: "uppercase"
  },
  sectionTitle: {
    color: "#15131A",
    fontSize: 36,
    fontWeight: "900",
    lineHeight: 42,
    marginBottom: 22
  },
  cardGrid: {
    gap: 16
  },
  cardGridWide: {
    flexDirection: "row"
  },
  productCard: {
    flex: 1
  },
  productImageWrap: {
    aspectRatio: 0.78,
    justifyContent: "flex-end",
    minHeight: 330
  },
  productImage: {
    borderRadius: 22
  },
  productOverlay: {
    borderRadius: 22,
    flex: 1,
    justifyContent: "flex-end",
    padding: 20
  },
  productName: {
    color: "white",
    fontSize: 22,
    fontWeight: "900"
  },
  productMeta: {
    color: "rgba(255,255,255,0.82)",
    fontSize: 14,
    fontWeight: "800",
    marginTop: 5
  },
  shopGrid: {
    gap: 14
  },
  shopGridWide: {
    flexDirection: "row"
  },
  shopCard: {
    backgroundColor: "white",
    borderColor: "#E8E4F0",
    borderRadius: 18,
    borderWidth: 1,
    flex: 1,
    padding: 18
  },
  shopName: {
    color: "#15131A",
    fontSize: 18,
    fontWeight: "900"
  },
  shopMeta: {
    color: "#696676",
    fontSize: 14,
    lineHeight: 20,
    marginTop: 5
  },
  shopEta: {
    color: "#00A6A6",
    fontSize: 16,
    fontWeight: "900",
    marginTop: 14
  },
  shopDetailLayout: {
    gap: 18,
    marginHorizontal: "auto" as never,
    maxWidth: 1180,
    padding: 24,
    width: "100%"
  },
  shopDetailLayoutWide: {
    flexDirection: "row"
  },
  productHero: {
    flex: 1.1,
    minHeight: 560
  },
  productHeroImage: {
    borderRadius: 24
  },
  productHeroShade: {
    borderRadius: 24,
    flex: 1,
    justifyContent: "flex-end",
    padding: 20
  },
  avatarOverlay: {
    alignItems: "center",
    backgroundColor: "rgba(12,10,18,0.42)",
    borderRadius: 24,
    flex: 1,
    justifyContent: "center"
  },
  avatarShape: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.22)",
    borderColor: "rgba(255,255,255,0.6)",
    borderRadius: 90,
    borderWidth: 1,
    height: 280,
    justifyContent: "center",
    width: 160
  },
  avatarText: {
    color: "white",
    fontWeight: "900",
    maxWidth: 110,
    textAlign: "center"
  },
  fitPill: {
    backgroundColor: "white",
    borderRadius: 999,
    color: "#15131A",
    fontSize: 12,
    fontWeight: "900",
    marginTop: 16,
    paddingHorizontal: 14,
    paddingVertical: 8
  },
  visualBadge: {
    alignSelf: "flex-start",
    backgroundColor: "white",
    borderRadius: 999,
    color: "#15131A",
    fontSize: 12,
    fontWeight: "900",
    paddingHorizontal: 14,
    paddingVertical: 8
  },
  productInfoPanel: {
    backgroundColor: "#15131A",
    borderRadius: 24,
    flex: 0.9,
    justifyContent: "center",
    padding: 28
  },
  cardKicker: {
    color: "#99F6E4",
    fontSize: 13,
    fontWeight: "900",
    textTransform: "uppercase"
  },
  detailTitleDark: {
    color: "white",
    fontSize: 40,
    fontWeight: "900",
    lineHeight: 46,
    marginTop: 8
  },
  priceText: {
    color: "white",
    fontSize: 24,
    fontWeight: "900",
    marginTop: 14
  },
  detailBodyDark: {
    color: "rgba(255,255,255,0.76)",
    fontSize: 15,
    lineHeight: 24,
    marginTop: 12
  },
  toggleRow: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 22,
    padding: 16
  },
  controlTitle: {
    color: "#15131A",
    fontSize: 15,
    fontWeight: "900"
  },
  controlSub: {
    color: "rgba(255,255,255,0.68)",
    fontSize: 13,
    marginTop: 3,
    maxWidth: 260
  },
  controlTitleDark: {
    color: "white",
    fontSize: 15,
    fontWeight: "900"
  },
  controlSubDark: {
    color: "rgba(255,255,255,0.72)",
    fontSize: 13,
    lineHeight: 18,
    marginTop: 3,
    maxWidth: 260
  },
  sizeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 10
  },
  sizeButton: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.1)",
    borderColor: "rgba(255,255,255,0.16)",
    borderRadius: 999,
    borderWidth: 1,
    minWidth: 54,
    paddingHorizontal: 16,
    paddingVertical: 10
  },
  sizeButtonActive: {
    backgroundColor: "#7C3AED"
  },
  sizeText: {
    color: "white",
    fontWeight: "900"
  },
  sizeTextActive: {
    color: "white"
  },
  actionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 22
  },
  primaryButton: {
    alignItems: "center",
    backgroundColor: "#7C3AED",
    borderRadius: 15,
    flexGrow: 1,
    paddingHorizontal: 18,
    paddingVertical: 14
  },
  primaryButtonText: {
    color: "white",
    fontWeight: "900"
  },
  secondaryButton: {
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 15,
    flexGrow: 1,
    paddingHorizontal: 18,
    paddingVertical: 14
  },
  secondaryButtonFull: {
    alignItems: "center",
    backgroundColor: "#F0EEF7",
    borderRadius: 15,
    marginTop: 10,
    paddingHorizontal: 18,
    paddingVertical: 14
  },
  secondaryButtonText: {
    color: "#15131A",
    fontWeight: "900"
  },
  flowStatusCard: {
    backgroundColor: "rgba(255,255,255,0.08)",
    borderColor: "rgba(255,255,255,0.14)",
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 14,
    padding: 14
  },
  flowStatusTitle: {
    color: "white",
    fontSize: 15,
    fontWeight: "900"
  },
  flowStatusBody: {
    color: "rgba(255,255,255,0.78)",
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6
  },
  resultPreviewCard: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.08)",
    borderColor: "rgba(255,255,255,0.14)",
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 14,
    overflow: "hidden",
    padding: 10
  },
  resultPreviewImage: {
    borderRadius: 12,
    height: 220,
    width: "100%"
  },
  resultPreviewMeta: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    justifyContent: "space-between",
    marginTop: 10,
    width: "100%"
  },
  resultPreviewLabel: {
    color: "rgba(255,255,255,0.74)",
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase"
  },
  resultPreviewValue: {
    color: "white",
    fontSize: 18,
    fontWeight: "900"
  },
  recoCard: {
    backgroundColor: "white",
    borderColor: "#E8E4F0",
    borderRadius: 22,
    borderWidth: 1,
    padding: 22
  },
  recoTitle: {
    color: "#15131A",
    fontSize: 24,
    fontWeight: "900",
    lineHeight: 30
  },
  recoBody: {
    color: "#696676",
    fontSize: 15,
    lineHeight: 23,
    marginTop: 8
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 16
  },
  chip: {
    backgroundColor: "#15131A",
    borderRadius: 999,
    paddingHorizontal: 13,
    paddingVertical: 9
  },
  chipText: {
    color: "white",
    fontSize: 13,
    fontWeight: "800"
  },
  lightChip: {
    backgroundColor: "#F0EEF7",
    borderRadius: 999,
    paddingHorizontal: 13,
    paddingVertical: 9
  },
  lightChipText: {
    color: "#15131A",
    fontSize: 13,
    fontWeight: "800"
  },
  greenText: {
    color: "#17A56B",
    fontSize: 14,
    fontWeight: "900",
    marginTop: 18
  },
  orangeText: {
    color: "#F59E0B",
    fontSize: 14,
    fontWeight: "900",
    marginTop: 8
  },
  feedList: {
    gap: 18,
    maxWidth: 760
  },
  feedCard: {
    backgroundColor: "white",
    borderColor: "#E8E4F0",
    borderRadius: 22,
    borderWidth: 1,
    overflow: "hidden"
  },
  feedAuthor: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    padding: 16
  },
  feedAvatar: {
    borderRadius: 24,
    height: 48,
    width: 48
  },
  feedName: {
    color: "#15131A",
    fontSize: 16,
    fontWeight: "900"
  },
  feedMeta: {
    color: "#696676",
    fontSize: 13,
    marginTop: 3
  },
  feedImage: {
    aspectRatio: 1.1,
    width: "100%"
  },
  feedCaption: {
    color: "#15131A",
    fontSize: 15,
    lineHeight: 22,
    padding: 16
  },
  voteRow: {
    flexDirection: "row",
    gap: 10,
    padding: 16,
    paddingTop: 0
  },
  voteButton: {
    alignItems: "center",
    backgroundColor: "#F0EEF7",
    borderRadius: 14,
    flex: 1,
    paddingVertical: 11
  },
  voteLabel: {
    color: "#15131A",
    fontWeight: "900"
  },
  voteValue: {
    color: "#696676",
    fontSize: 12,
    marginTop: 2
  },
  formGrid: {
    gap: 18,
    maxWidth: 960
  },
  postPreview: {
    minHeight: 420
  },
  postPreviewImage: {
    borderRadius: 22
  },
  postPreviewShade: {
    borderRadius: 22,
    flex: 1,
    justifyContent: "flex-end",
    padding: 20
  },
  visualTitleSmall: {
    color: "white",
    fontSize: 24,
    fontWeight: "900",
    marginTop: 12
  },
  formPanel: {
    backgroundColor: "white",
    borderColor: "#E8E4F0",
    borderRadius: 22,
    borderWidth: 1,
    padding: 22
  },
  textArea: {
    backgroundColor: "#F8F7FB",
    borderColor: "#E8E4F0",
    borderRadius: 16,
    borderWidth: 1,
    color: "#15131A",
    fontSize: 15,
    lineHeight: 22,
    marginTop: 10,
    minHeight: 140,
    padding: 14,
    textAlignVertical: "top"
  },
  messageShell: {
    backgroundColor: "white",
    borderColor: "#E8E4F0",
    borderRadius: 22,
    borderWidth: 1,
    maxWidth: 760,
    padding: 18
  },
  messageList: {
    gap: 10,
    marginBottom: 16
  },
  messageBubble: {
    alignSelf: "flex-start",
    backgroundColor: "#F0EEF7",
    borderRadius: 16,
    maxWidth: "85%",
    padding: 12
  },
  messageMine: {
    alignSelf: "flex-end",
    backgroundColor: "#EDE9FE",
    borderRadius: 16,
    maxWidth: "85%",
    padding: 12
  },
  messageText: {
    color: "#15131A",
    fontSize: 14,
    lineHeight: 20
  },
  inputRow: {
    flexDirection: "row",
    gap: 10
  },
  messageInput: {
    backgroundColor: "#F8F7FB",
    borderColor: "#E8E4F0",
    borderRadius: 15,
    borderWidth: 1,
    color: "#15131A",
    flex: 1,
    fontSize: 15,
    padding: 14
  },
  iconButton: {
    alignItems: "center",
    backgroundColor: "#7C3AED",
    borderRadius: 15,
    justifyContent: "center",
    width: 52
  },
  aiSuggestButton: {
    alignItems: "center",
    backgroundColor: "#15131A",
    borderRadius: 15,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    marginTop: 12,
    padding: 14
  },
  profileGrid: {
    gap: 18,
    maxWidth: 920
  },
  scanPanel: {
    backgroundColor: "white",
    borderColor: "#E8E4F0",
    borderRadius: 22,
    borderWidth: 1,
    marginTop: 10,
    maxWidth: 920,
    padding: 22
  },
  errorCard: {
    backgroundColor: "#FEF2F2",
    borderColor: "#FECACA",
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 14,
    padding: 14
  },
  errorTitle: {
    color: "#B91C1C",
    fontSize: 14,
    fontWeight: "900"
  },
  errorBody: {
    color: "#991B1B",
    fontSize: 13,
    lineHeight: 18,
    marginTop: 5
  },
  scanPreviewWrap: {
    marginTop: 14
  },
  scanPreview: {
    borderRadius: 18,
    height: 260,
    width: "100%"
  },
  scanPreviewLabel: {
    color: "#696676",
    fontSize: 12,
    fontWeight: "800",
    marginTop: 8,
    textTransform: "uppercase"
  },
  scanPillRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 14
  },
  scanPill: {
    backgroundColor: "#F0EEF7",
    borderRadius: 14,
    flexGrow: 1,
    minWidth: 120,
    padding: 12
  },
  scanPillLabel: {
    color: "#696676",
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase"
  },
  scanPillValue: {
    color: "#15131A",
    fontSize: 16,
    fontWeight: "900",
    marginTop: 4
  },
  profileCard: {
    alignItems: "center",
    backgroundColor: "white",
    borderColor: "#E8E4F0",
    borderRadius: 22,
    borderWidth: 1,
    padding: 24
  },
  profileAvatar: {
    alignItems: "center",
    backgroundColor: "#F0EEF7",
    borderRadius: 52,
    height: 104,
    justifyContent: "center",
    width: 104
  },
  profileAvatarText: {
    color: "#7C3AED",
    fontSize: 28,
    fontWeight: "900"
  },
  profileName: {
    color: "#15131A",
    fontSize: 28,
    fontWeight: "900",
    marginTop: 14
  },
  profileMeta: {
    color: "#696676",
    fontSize: 15,
    marginBottom: 18,
    marginTop: 6,
    textAlign: "center"
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12
  },
  statCard: {
    backgroundColor: "white",
    borderColor: "#E8E4F0",
    borderRadius: 18,
    borderWidth: 1,
    minWidth: 190,
    padding: 18
  },
  statValue: {
    color: "#15131A",
    fontSize: 24,
    fontWeight: "900"
  },
  statLabel: {
    color: "#696676",
    fontSize: 13,
    marginTop: 5
  },
  cartLayout: {
    gap: 18,
    maxWidth: 960
  },
  cartPanel: {
    backgroundColor: "white",
    borderColor: "#E8E4F0",
    borderRadius: 22,
    borderWidth: 1,
    padding: 18
  },
  emptyCart: {
    padding: 18
  },
  cartItem: {
    alignItems: "center",
    borderBottomColor: "#E8E4F0",
    borderBottomWidth: 1,
    flexDirection: "row",
    gap: 12,
    paddingVertical: 12
  },
  cartImage: {
    borderRadius: 14,
    height: 76,
    width: 76
  },
  cartCopy: {
    flex: 1
  },
  cartName: {
    color: "#15131A",
    fontSize: 16,
    fontWeight: "900"
  },
  cartMeta: {
    color: "#696676",
    fontSize: 13,
    marginTop: 4
  },
  removeButton: {
    alignItems: "center",
    backgroundColor: "#F0EEF7",
    borderRadius: 16,
    height: 32,
    justifyContent: "center",
    width: 32
  },
  summaryPanel: {
    backgroundColor: "white",
    borderColor: "#E8E4F0",
    borderRadius: 22,
    borderWidth: 1,
    padding: 18
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10
  },
  priceLabel: {
    color: "#696676",
    fontSize: 15
  },
  priceValue: {
    color: "#15131A",
    fontSize: 15,
    fontWeight: "800"
  },
  priceStrong: {
    color: "#15131A",
    fontSize: 18,
    fontWeight: "900"
  },
  trackingPanel: {
    backgroundColor: "#15131A",
    borderRadius: 22,
    marginTop: 18,
    maxWidth: 960,
    padding: 22
  },
  timeline: {
    gap: 12,
    marginTop: 16
  },
  timelineRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12
  },
  timelineDot: {
    backgroundColor: "rgba(255,255,255,0.24)",
    borderRadius: 8,
    height: 16,
    width: 16
  },
  timelineDotDone: {
    backgroundColor: "#34D399"
  },
  timelineText: {
    color: "white",
    fontSize: 15,
    fontWeight: "800"
  }
});
