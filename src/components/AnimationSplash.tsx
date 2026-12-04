import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSpring,
  runOnJS,
  Easing,
} from "react-native-reanimated";

interface Props {
  onFinish: () => void;
}

export default function AnimatedSplash({ onFinish }: Props) {
  const logoScale = useSharedValue(0.85);
  const textOpacity = useSharedValue(0);
  const textTranslateY = useSharedValue(12);
  const containerOpacity = useSharedValue(1);

  useEffect(() => {
    // 1. Pop the logo gently
    logoScale.value = withSpring(1, { damping: 12, stiffness: 120 });

    // 2. Fade & slide in the app name
    textOpacity.value = withDelay(250, withTiming(1, { duration: 400 }));
    textTranslateY.value = withDelay(
      250,
      withTiming(0, { duration: 400, easing: Easing.out(Easing.cubic) })
    );

    // 3. Fade out the entire splash overlay after ~1.1s
    containerOpacity.value = withDelay(
      1100,
      withTiming(0, { duration: 350 }, (finished) => {
        if (finished) {
          runOnJS(onFinish)();
        }
      })
    );
  }, []);

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
  }));

  const textStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
    transform: [{ translateY: textTranslateY.value }],
  }));

  const containerStyle = useAnimatedStyle(() => ({
    opacity: containerOpacity.value,
  }));

  return (
    <Animated.View style={[styles.container, containerStyle]}>
      <Animated.View style={logoStyle}>
        <Image
          source={require("../../assets/images/splash-icon.png")}
          style={styles.logo}
          contentFit="contain"
        />
      </Animated.View>

      <Animated.Text style={[styles.title, textStyle]}>
        YumeTunes
      </Animated.Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "#0E0129",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 9999,
  },
  logo: {
    width: 140,
    height: 140,
  },
  title: {
    marginTop: 16,
    fontSize: 28,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 1.2,
  },
});