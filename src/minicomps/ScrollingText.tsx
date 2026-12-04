import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, ScrollView, Text, View } from "react-native";

interface ScrollingTextProps {
  text: string;
  className?: string;
}

const GAP = 48;

export default function ScrollingText({
  text,
  className = "",
}: ScrollingTextProps) {
  const [containerWidth, setContainerWidth] = useState(0);
  const [textWidth, setTextWidth] = useState(0);
  const translateX = useRef(new Animated.Value(0)).current;

  const isOverflowing =
    containerWidth > 0 && textWidth > containerWidth + 2;

  useEffect(() => {
    translateX.stopAnimation();
    translateX.setValue(0);

    if (!isOverflowing) return;

    const distance = textWidth + GAP;
    const duration = Math.max(4000, distance * 28);

    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(1200),
        Animated.timing(translateX, {
          toValue: -distance,
          duration,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(translateX, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );

    loop.start();
    return () => loop.stop();
  }, [isOverflowing, textWidth, text, translateX]);

  return (
    <View
      onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
      className="w-full overflow-hidden"
    >
      {/* Hidden measurer inside horizontal ScrollView to get true single-line width */}
      <ScrollView
        horizontal
        pointerEvents="none"
        showsHorizontalScrollIndicator={false}
        style={{ position: "absolute", opacity: 0, height: 0 }}
      >
        <Text
          numberOfLines={1}
          onLayout={(e) => {
            const w = Math.ceil(e.nativeEvent.layout.width);
            if (w !== textWidth) setTextWidth(w);
          }}
          className={className}
        >
          {text}
        </Text>
      </ScrollView>

      {isOverflowing ? (
        <Animated.View
          style={{
            flexDirection: "row",
            width: textWidth * 2 + GAP,
            transform: [{ translateX }],
          }}
        >
          <Text
            numberOfLines={1}
            style={{ width: textWidth }}
            className={className}
          >
            {text}
          </Text>
          <Text
            numberOfLines={1}
            style={{ width: textWidth, marginLeft: GAP }}
            className={className}
          >
            {text}
          </Text>
        </Animated.View>
      ) : (
        <Text numberOfLines={1} className={className}>
          {text}
        </Text>
      )}
    </View>
  );
}