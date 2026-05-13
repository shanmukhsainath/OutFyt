import { create } from "zustand";

import { AuthSession, AvatarProfile, CartItem, TryOnResult } from "../types/domain";

type AppMode = "signed_out" | "avatar_setup" | "ready";

type TryOnDraft = {
  productId: string;
  productImageUrl: string;
  productDescription: string;
};

type OnboardingDraft = {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  height: string;
  heightUnit: "cm" | "ft";
  weight: string;
  age: string;
  gender: string;
  bodyStructure: string;
  skinTone: string;
  skinToneHex: string;
  shirtSize: string;
  pantSize: string;
  shoeSize: string;
  fitPreference: string;
  fashionInterests: string[];
  scanConfidence: number;
};

type NewUserForm = {
  name: string;
  emailOrPhone: string;
  password: string;
};

type AppState = {
  auth: AuthSession | null;
  avatar: AvatarProfile | null;
  mode: AppMode;
  signupForm: NewUserForm;
  onboardingDraft: OnboardingDraft;
  tryOnDraft: TryOnDraft | null;
  tryOnResults: TryOnResult[];
  cart: CartItem[];
  tryOnEnabled: boolean;
  selectedSize: string;
  selectedPreference: string;
  setSignupForm: (form: Partial<NewUserForm>) => void;
  setOnboardingDraft: (draft: Partial<OnboardingDraft>) => void;
  signIn: (session: AuthSession) => void;
  signOut: () => void;
  setAvatar: (avatar: AvatarProfile) => void;
  updateAvatar: (updates: Partial<AvatarProfile>) => void;
  markAvatarReady: () => void;
  setTryOnDraft: (draft: TryOnDraft | null) => void;
  addTryOnResult: (result: TryOnResult) => void;
  setTryOnEnabled: (enabled: boolean) => void;
  setSelectedSize: (size: string) => void;
  setSelectedPreference: (preference: string) => void;
  addToCart: (item: CartItem) => void;
};

export const useAppStore = create<AppState>((set) => ({
  auth: null,
  avatar: null,
  mode: "signed_out",
  signupForm: {
    name: "",
    emailOrPhone: "",
    password: ""
  },
  onboardingDraft: {
    fullName: "",
    email: "",
    phone: "",
    password: "",
    height: "",
    heightUnit: "cm",
    weight: "",
    age: "",
    gender: "",
    bodyStructure: "average",
    skinTone: "neutral",
    skinToneHex: "#B88468",
    shirtSize: "M",
    pantSize: "30",
    shoeSize: "8",
    fitPreference: "regular",
    fashionInterests: [],
    scanConfidence: 0.84
  },
  tryOnDraft: null,
  tryOnResults: [],
  cart: [],
  tryOnEnabled: false,
  selectedSize: "M",
  selectedPreference: "neutral",
  setSignupForm: (form) =>
    set((state) => ({
      signupForm: {
        ...state.signupForm,
        ...form
      }
    })),
  setOnboardingDraft: (draft) =>
    set((state) => ({
      onboardingDraft: {
        ...state.onboardingDraft,
        ...draft
      }
    })),
  signIn: (session) =>
    set(() => ({
      auth: session,
      mode: "avatar_setup"
    })),
  signOut: () =>
    set(() => ({
      auth: null,
      avatar: null,
      mode: "signed_out",
      onboardingDraft: {
        fullName: "",
        email: "",
        phone: "",
        password: "",
        height: "",
        heightUnit: "cm",
        weight: "",
        age: "",
        gender: "",
        bodyStructure: "average",
        skinTone: "neutral",
        skinToneHex: "#B88468",
        shirtSize: "M",
        pantSize: "30",
        shoeSize: "8",
        fitPreference: "regular",
        fashionInterests: [],
        scanConfidence: 0.84
      },
      tryOnDraft: null,
      tryOnResults: []
    })),
  setAvatar: (avatar) =>
    set((state) => ({
      avatar,
      mode: avatar.avatarStatus === "ready" ? "ready" : state.mode === "signed_out" ? "signed_out" : "avatar_setup"
    })),
  updateAvatar: (updates) =>
    set((state) =>
      state.avatar
        ? {
            avatar: {
              ...state.avatar,
              ...updates,
              avatarStatus: (updates.avatarStatus ?? state.avatar.avatarStatus) as AvatarProfile["avatarStatus"]
            },
            mode:
              (updates.avatarStatus ?? state.avatar.avatarStatus) === "ready"
                ? "ready"
                : state.mode
          }
        : state
    ),
  markAvatarReady: () =>
    set((state) =>
      state.avatar
        ? {
            avatar: {
              ...state.avatar,
              avatarStatus: "ready"
            },
            mode: "ready"
          }
        : state
    ),
  setTryOnDraft: (draft) => set({ tryOnDraft: draft }),
  addTryOnResult: (result) =>
    set((state) => ({
      tryOnResults: [result, ...state.tryOnResults]
    })),
  setTryOnEnabled: (enabled) => set({ tryOnEnabled: enabled }),
  setSelectedSize: (size) => set({ selectedSize: size }),
  setSelectedPreference: (preference) => set({ selectedPreference: preference }),
  addToCart: (item) =>
    set((state) => {
      const existing = state.cart.find(
        (cartItem) => cartItem.productId === item.productId && cartItem.size === item.size
      );

      if (existing) {
        return {
          cart: state.cart.map((cartItem) =>
            cartItem.productId === item.productId && cartItem.size === item.size
              ? { ...cartItem, quantity: cartItem.quantity + item.quantity }
              : cartItem
          )
        };
      }

      return { cart: [...state.cart, item] };
    }),
}));
