import React from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { Href, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import api from "@/api/axios";
import SkeletonBox from "@/minicomps/loading/SkeletonBox";

interface TagEntry {
  name: string;
  count?: number;
}

const SKELETON_ITEMS = Array.from({ length: 18 }, (_, i) => i);

const TagsPage: React.FC = () => {
  const router = useRouter();

  const { data: tags = [], isLoading } = useQuery<TagEntry[]>({
    queryKey: ["tags", "all"],
    queryFn: async () => {
      const { data } = await api.get("/tags");
      const raw = data?.data ?? data ?? [];
      return Array.isArray(raw)
        ? raw.map((t: string | TagEntry) =>
            typeof t === "string" ? { name: t } : t
          )
        : [];
    },
    staleTime: 1000 * 60 * 10,
  });

  return (
    <ScrollView
      className="flex-1 bg-background-primary"
      contentContainerStyle={{
        paddingHorizontal: 16,
        paddingTop: 20,
        paddingBottom: 128,
      }}
      showsVerticalScrollIndicator={false}
    >
      <Text className="text-4xl font-black text-text-primary mb-2 uppercase tracking-tighter">
        All Tags
      </Text>
      <Text className="text-text-secondary text-sm mb-6">
        Explore tracks by mood, vibe, and instrumentation.
      </Text>

      {isLoading ? (
        <View className="flex-row flex-wrap gap-2.5">
          {SKELETON_ITEMS.map((i) => (
            <SkeletonBox key={i} className="h-10 w-24 rounded-full" />
          ))}
        </View>
      ) : (
        <View className="flex-row flex-wrap gap-2.5">
          {tags.map((tag) => (
            <Pressable
              key={tag.name}
              onPress={() =>
                router.push(`/tag/${encodeURIComponent(tag.name)}` as Href)
              }
              className="flex-row items-center gap-2 rounded-full border border-border bg-background-secondary px-4 py-2.5 active:scale-95 active:bg-background-hover"
            >
              <Text className="text-sm font-bold text-text-primary capitalize">
                #{tag.name}
              </Text>
              {typeof tag.count === "number" && (
                <Text className="text-xs font-semibold text-text-muted">
                  {tag.count}
                </Text>
              )}
            </Pressable>
          ))}
        </View>
      )}
    </ScrollView>
  );
};

export default TagsPage;