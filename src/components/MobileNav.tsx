import React, { useEffect, useRef, useState } from "react";
import { LayoutChangeEvent, Pressable, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { Href, usePathname, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useTheme } from "@/context/ThemeContext";

type FeatherIconName = keyof typeof Feather.glyphMap;

interface NavTab {
  label: string;
  path: string;
  matchPath: string;
  icon: FeatherIconName;
}

const TABS: NavTab[] = [
  { label: "Home", path: "/", matchPath: "/", icon: "home" },
  { label: "Artists", path: "/artists", matchPath: "/artists", icon: "mic" },
  { label: "Animes", path: "/animes", matchPath: "/animes", icon: "tv" },
  {
    label: "Library",
    path: "/library",
    matchPath: "/library",
    icon: "book-open",
  },
];

const SPRING_CONFIG = {
  damping: 20,
  stiffness: 220,
  mass: 0.7,
};

export default function MobileNav() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  const [containerWidth, setContainerWidth] = useState(0);
  const hasInitialized = useRef(false);

  const activeIndex = TABS.findIndex((tab) =>
    tab.matchPath === "/"
      ? pathname === "/"
      : pathname.startsWith(tab.matchPath)
  );

  const tabWidth = containerWidth / TABS.length;
  const translateX = useSharedValue(0);
  const pillOpacity = useSharedValue(0);

  useEffect(() => {
    if (containerWidth === 0) return;

    if (activeIndex === -1) {
      // Fade out pill on non-tab routes (e.g. /search, /profile)
      pillOpacity.value = withTiming(0, { duration: 150 });
      return;
    }

    const targetX = activeIndex * tabWidth;

    if (!hasInitialized.current) {
      // Snap into place on initial mount instead of sliding in from 0
      translateX.value = targetX;
      pillOpacity.value = 1;
      hasInitialized.current = true;
    } else {
      translateX.value = withSpring(targetX, SPRING_CONFIG);
      pillOpacity.value = withTiming(1, { duration: 150 });
    }
  }, [activeIndex, containerWidth, tabWidth]);

  const handleLayout = (e: LayoutChangeEvent) => {
    setContainerWidth(e.nativeEvent.layout.width);
  };

  const pillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
    opacity: pillOpacity.value,
  }));

  const activeColor = colors["--acc-primary"];
  const inactiveColor = colors["--txt-secondary"];

  return (
    <View
      style={{ paddingBottom: Math.max(insets.bottom-10, 6), paddingTop: 6 }}
      className="border-t border-border bg-background-primary px-2"
    >
      <View
        onLayout={handleLayout}
        className="relative h-14 flex-row items-center"
      >
        {/* Sliding active indicator */}
        {containerWidth > 0 && (
          <Animated.View
            pointerEvents="none"
            style={[
              {
                position: "absolute",
                width: tabWidth,
                height: 48,
                borderRadius: 9999,
                backgroundColor: colors["--bg-active"],
              },
              pillStyle,
            ]}
          />
        )}

        {TABS.map((tab, index) => {
          const isActive = index === activeIndex;

          return (
            <Pressable
              key={tab.label}
              onPress={() => router.navigate(tab.path as Href)}
              className="h-12 flex-1 flex-col items-center justify-center gap-1 rounded-full"
            >
              <View style={{ transform: [{ scale: isActive ? 1.1 : 1 }] }}>
                <Feather
                  name={tab.icon}
                  size={20}
                  color={isActive ? activeColor : inactiveColor}
                />
              </View>
              <Text
                className={`text-[9px] font-bold uppercase tracking-wide ${
                  isActive ? "text-accent-primary" : "text-text-secondary"
                }`}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}