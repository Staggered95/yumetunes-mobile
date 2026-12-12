import React, { useEffect, useRef, useState } from "react";
import {
  Dimensions,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { Href, useRouter } from "expo-router";
import { getMediaUrl } from "@/utils";

export interface HomeBanner {
  id: number | string;
  image_path: string;
  title?: string | null;
  subtitle?: string | null;
  target_url?: string | null;
}

interface HeroCarouselProps {
  dbBanners?: HomeBanner[];
}

const SCREEN_WIDTH = Dimensions.get("window").width;

export default function HeroCarousel({ dbBanners = [] }: HeroCarouselProps) {
  const router = useRouter();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const [active, setActive] = useState(0);
  const [carouselWidth, setCarouselWidth] = useState(SCREEN_WIDTH);

  // Autoplay every 5 seconds
  useEffect(() => {
    if (dbBanners.length <= 1 || carouselWidth === 0) return;

    const timer = setInterval(() => {
      setActive((prev) => {
        const next = (prev + 1) % dbBanners.length;
        scrollRef.current?.scrollTo({
          x: next * carouselWidth,
          animated: true,
        });
        return next;
      });
    }, 5000);

    return () => clearInterval(timer);
  }, [dbBanners.length, carouselWidth]);

  const handleMomentumScrollEnd = (
    e: NativeSyntheticEvent<NativeScrollEvent>
  ) => {
    if (carouselWidth <= 0) return;
    const index = Math.round(e.nativeEvent.contentOffset.x / carouselWidth);
    setActive(index);
  };

  const goToSlide = (index: number) => {
    setActive(index);
    scrollRef.current?.scrollTo({
      x: index * carouselWidth,
      animated: true,
    });
  };

  // Loading / Skeleton State
  if (dbBanners.length === 0) {
    return (
      <View className="h-56 w-full rounded-2xl bg-background-secondary" />
    );
  }

  return (
    <View
      onLayout={(e) => setCarouselWidth(e.nativeEvent.layout.width)}
      className="relative h-56 w-full overflow-hidden rounded-2xl bg-background-primary"
    >
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        scrollEventThrottle={16}
      >
        {dbBanners.map((b) => {
          const imageUrl = getMediaUrl(b.image_path, "image", 900);

          return (
            <Pressable
              key={b.id}
              onPress={() => {
                if (b.target_url) router.push(b.target_url as Href);
              }}
              style={{ width: carouselWidth }}
              className="relative h-56"
            >
              {imageUrl && (
                <Image
                  source={{ uri: imageUrl }}
                  className="absolute inset-0 h-full w-full"
                  resizeMode="cover"
                />
              )}

              {/* Banner Copy */}
              <View className="z-10 flex-1 justify-end p-4">
                <View className="max-w-[80%] items-start gap-1.5 pb-1">
                  {Boolean(b.title) && (
                    <Text
                      className="text-xl font-black leading-snug text-white"
                      style={{
                        textShadowColor: "rgba(0, 0, 0, 0.8)",
                        textShadowOffset: { width: 0, height: 1 },
                        textShadowRadius: 6,
                      }}
                      numberOfLines={2}
                    >
                      {b.title}
                    </Text>
                  )}

                  {Boolean(b.subtitle) && (
                    <View className="rounded-md border border-border bg-background-secondary/80 px-2.5 py-0.5">
                      <Text className="text-[9px] font-bold uppercase tracking-widest text-text-primary">
                        {b.subtitle}
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Pagination Dots */}
      <View className="absolute bottom-3.5 right-4 z-20 flex-row gap-1.5">
        {dbBanners.map((_, i) => (
          <Pressable
            key={i}
            onPress={() => goToSlide(i)}
            hitSlop={6}
            className={`h-1.5 rounded-full ${
              i === active ? "w-5 bg-accent-primary" : "w-1.5 bg-text-muted"
            }`}
          />
        ))}
      </View>
    </View>
  );
}