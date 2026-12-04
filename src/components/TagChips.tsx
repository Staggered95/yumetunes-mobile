import React from "react";
import { Pressable, ScrollView, Text } from "react-native";
import { Href, useRouter } from "expo-router";
import Animated, { FadeIn } from "react-native-reanimated";
import SkeletonBox from "@/minicomps/loading/SkeletonBox";
import { GENRES } from "@/utils/constants";

interface TagChipsProps {
  currentGenre?: string | null;
  isLoading?: boolean;
}

const SKELETON_WIDTHS = ["w-20", "w-24", "w-16", "w-28", "w-20", "w-24"];

export default function TagChips({
  currentGenre = null,
  isLoading = false,
}: TagChipsProps) {
  const router = useRouter();

  if (isLoading) {
    return (
      <ScrollView
        horizontal
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingVertical: 8,
          gap: 10,
          alignItems: "center",
        }}
      >
        {SKELETON_WIDTHS.map((widthClass, i) => (
          <SkeletonBox
            key={i}
            className={`h-9 rounded-full ${widthClass}`}
          />
        ))}
      </ScrollView>
    );
  }

  return (
    <Animated.View entering={FadeIn.duration(200)}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingVertical: 8,
          gap: 10,
          alignItems: "center",
        }}
      >
        {GENRES.map((genre) => {
          const isActive = currentGenre === genre;

          return (
            <Pressable
              key={genre}
              onPress={() =>
                router.push(`/genre/${encodeURIComponent(genre)}` as Href)
              }
              className={`rounded-full border px-5 py-2 active:scale-95 ${
                isActive
                  ? "border-accent-primary bg-accent-primary"
                  : "border-border bg-background-secondary active:bg-background-hover"
              }`}
            >
              <Text
                className={`text-sm font-bold tracking-tight ${
                  isActive ? "text-background-primary" : "text-text-secondary"
                }`}
              >
                {genre}
              </Text>
            </Pressable>
          );
        })}

        <Pressable
          onPress={() => router.push("/genres" as Href)}
          className="px-4 py-2 active:opacity-75"
        >
          <Text className="text-sm font-black text-accent-primary">
            Show all
          </Text>
        </Pressable>
      </ScrollView>
    </Animated.View>
  );
}