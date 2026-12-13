import "../global.css";
import { useEffect, useState } from "react";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import AnimatedSplash from "@/components/AnimationSplash";
import UpdateModal from "@/components/UpdateModal";
import { SafeAreaProvider } from "react-native-safe-area-context";
import AppShell from "@/layout/AppShell";
import { AuthProvider } from "@/context/AuthContext";
import { PlaybackProvider } from "@/context/PlaybackContext";
import { PlaylistProvider } from "@/context/PlaylistContext";
import { SongProvider } from "@/context/SongContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { ToastProvider } from "@/context/ToastContext";
import { UserProvider } from "@/context/UserContext";
import { ActionSheetProvider } from "@/context/ActionSheetContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";



SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // Treat data as fresh for 5 minutes (no refetch on revisit)
      gcTime: 1000 * 60 * 30,   // Keep unused data in memory for 30 minutes
      retry: 1,
    },
  },
});

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    AlfaSlabOne: require("../../assets/fonts/AlfaSlabOne-Regular.ttf"),
    GravitasOne: require("../../assets/fonts/GravitasOne-Regular.ttf"),
    Playwrite: require("../../assets/fonts/Playwrite-Regular.ttf"),
  });
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <QueryClientProvider client={queryClient}>
    <SafeAreaProvider>
      
        <AuthProvider>
          <UserProvider>
            <PlaylistProvider>
              <PlaybackProvider>
                <SongProvider>
                  <ThemeProvider>
                  <UpdateModal />
                    <ToastProvider>
                      <ActionSheetProvider>
                        <AppShell />
                      </ActionSheetProvider>
                    </ToastProvider>
                  </ThemeProvider>
                </SongProvider>
              </PlaybackProvider>
            </PlaylistProvider>
          </UserProvider>
        </AuthProvider>
      {showSplash && (
        <AnimatedSplash onFinish={() => setShowSplash(false)} />
      )}
    </SafeAreaProvider>
    </QueryClientProvider>
  );
}