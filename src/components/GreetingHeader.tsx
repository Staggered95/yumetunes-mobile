import React, { useEffect, useState } from "react";
import { Text, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { useUser } from "@/context/UserContext";
import SkeletonBox from "@/minicomps/loading/SkeletonBox";

export interface HomeQuote {
  id?: number | string;
  quote_text: string;
  author: string;
  anime?: string | null;
  quote_type?: "special" | "normal" | string;
  is_active?: boolean;
}

interface GreetingHeaderProps {
  isLoggedIn: boolean;
  dbQuotes?: HomeQuote[];
  isLoading?: boolean;
}

const FALLBACK_QUOTES: Record<"special" | "normal", HomeQuote[]> = {
  special: [
    {
      quote_text: "Whatever you lose, you'll find it again.",
      author: "Kenshin Himura",
    },
    {
      quote_text: "A person grows up when he's able to overcome hardships.",
      author: "Jiraiya",
    },
  ],
  normal: [
    {
      quote_text: "I'll leave tomorrow's problems to tomorrow's me.",
      author: "Saitama",
    },
    {
      quote_text: "If you don't like your destiny, don't accept it.",
      author: "Naruto Uzumaki",
    },
  ],
};

const getRandomQuote = (arr: HomeQuote[]) =>
  arr[Math.floor(Math.random() * arr.length)];

export default function GreetingHeader({
  isLoggedIn,
  dbQuotes = [],
  isLoading = false,
}: GreetingHeaderProps) {
  const { userProfile } = useUser();
  const [quote, setQuote] = useState<HomeQuote | null>(null);

  useEffect(() => {
    if (isLoading) return;

    const activeQuotes = dbQuotes.filter((q) => q.is_active !== false);
    const targetType = isLoggedIn ? "special" : "normal";

    let pool = activeQuotes.filter((q) => q.quote_type === targetType);
    if (pool.length === 0) pool = activeQuotes;

    if (pool.length > 0) {
      setQuote(getRandomQuote(pool));
    } else {
      setQuote(getRandomQuote(FALLBACK_QUOTES[targetType]));
    }
  }, [isLoggedIn, dbQuotes, isLoading]);

  return (
    <View className="w-full gap-3 px-4">
      {/* Greeting */}
      <Text className="text-3xl font-black tracking-tight text-text-primary">
        {isLoggedIn ? (
          <>
            Okaeri,{" "}
            <Text className="text-accent-primary">
              {userProfile?.first_name || "User"}
            </Text>
            -sama
          </>
        ) : (
          "Irasshaimase!"
        )}
      </Text>

      {/* Quote or Skeleton */}
      {isLoading || !quote ? (
        <View className="min-h-[48px] flex-row items-start gap-2">
          <SkeletonBox className="mt-0.5 h-5 w-3 rounded-sm" />
          <View className="flex-1 gap-2">
            <SkeletonBox className="h-3.5 w-11/12 rounded-full" />
            <SkeletonBox className="h-3.5 w-3/4 rounded-full" />
            <View className="mt-0.5 flex-row items-center gap-2">
              <SkeletonBox className="h-3 w-24 rounded-full" />
              <SkeletonBox className="h-4 w-20 rounded-md" />
            </View>
          </View>
        </View>
      ) : (
        <Animated.View
          entering={FadeIn.duration(220)}
          className="min-h-[48px] flex-row items-start gap-2 opacity-90"
        >
          <Text className="font-serif text-2xl leading-none text-accent-primary">
            &ldquo;
          </Text>
          <View className="flex-1 gap-1.5">
            <Text className="text-sm font-medium italic leading-snug text-text-secondary">
              {quote.quote_text}
            </Text>
            <View className="flex-row flex-wrap items-center gap-2">
              <Text className="text-[11px] font-bold uppercase tracking-wider text-accent-primary">
                — {quote.author}
              </Text>
              {Boolean(quote.anime) && (
                <View className="rounded-md border border-border bg-background-secondary px-1.5 py-0.5">
                  <Text className="text-[10px] font-semibold tracking-wide text-text-muted">
                    {quote.anime}
                  </Text>
                </View>
              )}
            </View>
          </View>
        </Animated.View>
      )}
    </View>
  );
}