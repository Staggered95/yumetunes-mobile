import React from "react";
import { Pressable, ScrollView, Text } from "react-native";
import { Href, useRouter } from "expo-router";
import Animated, { FadeIn } from "react-native-reanimated";
import SkeletonBox from "@/minicomps/loading/SkeletonBox";

export type TagItem = string | { name: string };

interface TagChipsProps {
  tags?: TagItem[];
  isLoading?: boolean;
  currentTag?: string | null;
}

const SKELETON_WIDTHS = ["w-20", "w-24", "w-16", "w-28", "w-20", "w-24"];

export default function TagChips({
  tags = [],
  isLoading = false,
  currentTag = null,
}: TagChipsProps) {
  const router = useRouter();

  if (isLoading && tags.length === 0) {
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

  if (tags.length === 0) return null;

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
        {tags.slice(0, 12).map((tag) => {
          const name = typeof tag === "string" ? tag : tag.name;
          const isActive = currentTag?.toLowerCase() === name.toLowerCase();

          return (
            <Pressable
              key={name}
              onPress={() =>
                router.push(`/tag/${encodeURIComponent(name)}` as Href)
              }
              className={`rounded-full border px-5 py-2 active:scale-95 ${
                isActive
                  ? "border-accent-primary bg-accent-primary"
                  : "border-border bg-background-secondary active:bg-background-hover"
              }`}
            >
              <Text
                className={`text-sm font-bold tracking-tight capitalize ${
                  isActive ? "text-background-primary" : "text-text-secondary"
                }`}
              >
                {name}
              </Text>
            </Pressable>
          );
        })}

        <Pressable
          onPress={() => router.push("/tags" as Href)}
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