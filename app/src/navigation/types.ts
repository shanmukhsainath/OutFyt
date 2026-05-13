import { NavigatorScreenParams } from "@react-navigation/native";

export type RootStackParamList = {
  Splash: undefined;
  Login: undefined;
  SignUp: undefined;
  AvatarSetup: undefined;
  Measurements: undefined;
  SkinTone: undefined;
  FashionPreferences: undefined;
  AvatarConfirm: undefined;
  AvatarIntro: undefined;
  AvatarPermission: undefined;
  AvatarScan: undefined;
  AvatarProfile: undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList>;
  ProductDetail: { productId: string };
  Checkout: { productId: string };
  OrderTracking: { orderId: string };
  BodyScan: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Feed: undefined;
  Post: undefined;
  Messages: undefined;
  Profile: undefined;
};
