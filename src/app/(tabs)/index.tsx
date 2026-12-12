import api from "@/api/axios";
import GreetingHeader, { HomeQuote } from "@/components/GreetingHeader";
import HeroCarousel, { HomeBanner } from "@/components/HeroCarousel";
import Animated, { FadeIn } from "react-native-reanimated";
import SkeletonBox from "@/minicomps/loading/SkeletonBox";
import SectionRow from "@/components/SectionRow";
import TagChips, { TagItem } from "@/components/TagChips";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { useUser } from "@/context/UserContext";
import { Song } from "@/types";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { RefreshControl, ScrollView, View } from "react-native";

interface PublicHomeData {
  trending: Song[];
  thisSeason: Song[];
  latest: Song[];
  quotes: HomeQuote[];
  banners: HomeBanner[];
  tags: TagItem[];
}

interface PrivateHomeData {
  continueListening: Song[];
  recommended: Song[];
}

export default function HomePage() {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { isLoggedIn } = useAuth();
  const { userProfile } = useUser();
  const { colors } = useTheme();

  const {
    data: publicData,
    isLoading: isPublicLoading,
    refetch: refetchPublic,
  } = useQuery<PublicHomeData>({
    queryKey: ["home", "public"],
    queryFn: async () => {
      const { data } = await api.get("/home/data");
      return {
        trending: data.data?.trending || [],
        thisSeason: data.data?.thisSeason || [],
        latest: data.data?.latest || [],
        quotes: data.data?.quotes || [],
        banners: data.data?.banners || [],
        tags: data.data?.tags || [],
      };
    },
    staleTime: 1000 * 60 * 5, // 5 min
  });

  const {
    data: privateData,
    isLoading: isPrivateLoading,
    refetch: refetchPrivate,
  } = useQuery<PrivateHomeData>({
    queryKey: ["home", "private"],
    queryFn: async () => {
      const { data } = await api.get("/user/home-data");
      return {
        continueListening: data.data?.continueListening || [],
        recommended: data.data?.recommended || [],
      };
    },
    enabled: isLoggedIn,
    staleTime: 1000 * 60 * 2, // 2 min
  });

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([
      refetchPublic(),
      isLoggedIn ? refetchPrivate() : Promise.resolve(),
    ]);
    setIsRefreshing(false);
  };

  return (
    <ScrollView
      className="flex-1 bg-background-primary"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 32 }}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={handleRefresh}
          tintColor={colors["--acc-primary"]}
          colors={[colors["--acc-primary"]]}
          progressBackgroundColor={colors["--bg-secondary"]}
        />
      }
    >
      <View className="gap-6 pt-3">
        <View className="px-4">
          {isPublicLoading ? (
            <SkeletonBox className="h-60 w-full rounded-2xl" />
          ) : (
            <Animated.View entering={FadeIn.duration(220)}>
              <HeroCarousel dbBanners={publicData?.banners ?? []} />
            </Animated.View>
          )}
        </View>

        <TagChips
          tags={publicData?.tags ?? []}
          isLoading={isPublicLoading}
        />

        <GreetingHeader
          isLoggedIn={isLoggedIn}
          dbQuotes={publicData?.quotes ?? []}
          isLoading={isPublicLoading}
        />

        <View className="gap-8">
          {isLoggedIn ? (
            <>
              <SectionRow
                title="Continue Listening"
                type="square"
                items={privateData?.continueListening ?? []}
                isLoading={isPrivateLoading}
              />

              <SectionRow
                title={`Made for ${userProfile?.first_name || "You"}`}
                type="small_square"
                items={privateData?.recommended ?? []}
                isLoading={isPrivateLoading}
              />
            </>
          ) : (
            <SectionRow
              title="Recently Added"
              type="small_square"
              items={publicData?.latest ?? []}
              isLoading={isPublicLoading}
            />
          )}

          <SectionRow
            title="Trending Now"
            type="wide"
            items={publicData?.trending ?? []}
            isLoading={isPublicLoading}
          />

          <SectionRow
            title="Discover Random"
            type="small_square"
            items={publicData?.thisSeason ?? []}
            isLoading={isPublicLoading}
          />
        </View>
      </View>
    </ScrollView>
  );
}