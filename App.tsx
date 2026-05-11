import "react-native-gesture-handler";

import { NavigationContainer } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import { Platform } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { RootNavigator } from "./src/navigation/RootNavigator";
import { useAppTheme } from "./src/theme/useAppTheme";
import { Website } from "./src/web/Website";

export default function App() {
  const theme = useAppTheme();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {Platform.OS === "web" ? (
        <>
          <StatusBar style="dark" />
          <Website />
        </>
      ) : (
      <NavigationContainer theme={theme.navigationTheme}>
        <StatusBar style={theme.isDark ? "light" : "dark"} />
        <RootNavigator />
      </NavigationContainer>
      )}
    </GestureHandlerRootView>
  );
}
