import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { useToast } from "@/context/ToastContext";
import { useUser } from "@/context/UserContext";
import api from "@/api/axios";

const CATEGORIES = [
  { value: "Bug Report", label: "🐛 Bug Report" },
  { value: "Feature Request", label: "✨ Feature Request" },
  { value: "Music Request", label: "🎵 Music Request" },
  { value: "General Suggestion", label: "💡 General" },
];

const MASCOT_IMG =
  "https://res.cloudinary.com/ddc6silap/image/upload/f_auto,q_auto,w_600/v1773518851/contact_i9lshy.png";

export default function ContactScreen() {
  const router = useRouter();
  const { isLoggedIn } = useAuth();
  const { userProfile } = useUser();
  const { addToast } = useToast();
  const { colors } = useTheme();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    type: "General Suggestion",
    message: "",
  });

  useEffect(() => {
    if (isLoggedIn && userProfile) {
      setFormData((prev) => ({
        ...prev,
        name: userProfile.username || "",
        email: userProfile.email || "",
      }));
    }
  }, [isLoggedIn, userProfile]);

  const handleSubmit = async () => {
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      addToast("Please fill out all fields.", "error");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await api.post("/contact", formData);
      if (response.data.success) {
        addToast("Message sent! We'll be in touch.", "success");
        setFormData((prev) => ({ ...prev, message: "" }));
      }
    } catch (error: any) {
      if (error.response?.status === 429) {
        addToast("Whoa there! You've sent too many messages. Try again later.", "error");
      } else {
        addToast(error.response?.data?.message || "Failed to send message.", "error");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-background-primary"
    >
      <ScrollView
        contentContainerStyle={{ paddingBottom: 120 }}
        className="flex-1 px-5 pt-4"
        keyboardShouldPersistTaps="handled"
      >
        {/* Back Header */}
        <Pressable
          onPress={() => router.back()}
          className="mb-4 flex-row items-center gap-2 self-start py-1"
        >
          <Feather name="arrow-left" size={20} color={colors["--txt-primary"]} />
          <Text className="text-sm font-semibold text-text-primary">Back</Text>
        </Pressable>

        {/* Mascot & Intro */}
        <View className="mb-6 items-center">
          <Image
            source={{ uri: MASCOT_IMG }}
            style={{ width: 140, height: 140 }}
            contentFit="contain"
          />
          <Text className="mt-2 text-3xl font-black uppercase tracking-tight text-text-primary">
            Let&apos;s <Text className="text-accent-primary">Connect</Text>
          </Text>
          <Text className="mt-1.5 text-center text-sm text-text-secondary">
            Found a bug, want a feature, or have an anime OP request? Drop a line straight to the dev.
          </Text>
        </View>

        {/* Form Card */}
        <View className="gap-4 rounded-3xl border border-border bg-background-secondary p-5">
          {/* Name */}
          <View className="gap-1.5">
            <Text className="text-xs font-bold uppercase tracking-widest text-text-muted">
              Name
            </Text>
            <TextInput
              value={formData.name}
              onChangeText={(name) => setFormData((prev) => ({ ...prev, name }))}
              placeholder="Your Name"
              placeholderTextColor={colors["--txt-muted"]}
              className="rounded-xl border border-border bg-background-primary px-4 py-3 text-sm text-text-primary"
            />
          </View>

          {/* Email */}
          <View className="gap-1.5">
            <Text className="text-xs font-bold uppercase tracking-widest text-text-muted">
              Email
            </Text>
            <TextInput
              value={formData.email}
              onChangeText={(email) => setFormData((prev) => ({ ...prev, email }))}
              placeholder="your@email.com"
              placeholderTextColor={colors["--txt-muted"]}
              keyboardType="email-address"
              autoCapitalize="none"
              className="rounded-xl border border-border bg-background-primary px-4 py-3 text-sm text-text-primary"
            />
          </View>

          {/* Category Chips */}
          <View className="gap-2">
            <Text className="text-xs font-bold uppercase tracking-widest text-text-muted">
              How can we help?
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const active = formData.type === cat.value;
                return (
                  <Pressable
                    key={cat.value}
                    onPress={() => setFormData((prev) => ({ ...prev, type: cat.value }))}
                    className={`rounded-xl border px-3 py-2 ${
                      active
                        ? "border-accent-primary bg-accent-primary/15"
                        : "border-border bg-background-primary"
                    }`}
                  >
                    <Text
                      className={`text-xs font-bold ${
                        active ? "text-accent-primary" : "text-text-secondary"
                      }`}
                    >
                      {cat.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Message */}
          <View className="gap-1.5">
            <Text className="text-xs font-bold uppercase tracking-widest text-text-muted">
              Message
            </Text>
            <TextInput
              value={formData.message}
              onChangeText={(message) => setFormData((prev) => ({ ...prev, message }))}
              placeholder="What's on your mind?"
              placeholderTextColor={colors["--txt-muted"]}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
              className="min-h-[130px] rounded-xl border border-border bg-background-primary px-4 py-3 text-sm text-text-primary"
            />
          </View>

          {/* Submit */}
          <Pressable
            onPress={handleSubmit}
            disabled={isSubmitting}
            className="mt-1 flex-row items-center justify-center gap-2 rounded-xl bg-accent-primary py-3.5 active:opacity-80 disabled:opacity-60"
          >
            {isSubmitting ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <>
                <Text className="text-sm font-black uppercase tracking-widest text-white">
                  Send Transmission
                </Text>
                <Feather name="send" size={16} color="#FFFFFF" />
              </>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}