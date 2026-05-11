import { NavigatorScreenParams } from "@react-navigation/native";

export type RootStackParamList = {
  Login: undefined;
  SignUp: undefined;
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
