import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, ThemePreference } from '../context/ThemeContext';

const MODE_OPTIONS: {
  id: ThemePreference;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { id: 'system', label: 'System', icon: 'phone-portrait-outline' },
  { id: 'light', label: 'Light', icon: 'sunny' },
  { id: 'dark', label: 'Dark', icon: 'moon' },
];

const UserSettings: React.FC = () => {
  const {
    themeFamily,
    setThemeFamily,
    themePreference,
    setThemePreference,
    themeFamilies,
    colors,
  } = useTheme();

  return (
    <View className="gap-10">
      {/* Appearance Block */}
      <View className="gap-6">
        <View className="border-b border-border/50 pb-4">
          <Text className="text-xs font-black uppercase tracking-[0.4em] text-text-muted italic">
            Appearance
          </Text>
        </View>

        <View className="gap-6">
          {/* Setting Item 1: Theme Palette */}
          <View className="gap-5 border border-border p-5 rounded-3xl bg-background-secondary/20">
            <View>
              <Text className="text-sm font-black tracking-tight text-text-primary mb-1">
                Theme Palette
              </Text>
              <Text className="text-xs font-medium text-text-secondary">
                Select your core brand aesthetic.
              </Text>
            </View>

            <View className="flex-row flex-wrap justify-between gap-y-3">
              {themeFamilies.map((family) => {
                const isActive = themeFamily === family.id;

                return (
                  <Pressable
                    key={family.id}
                    onPress={() => setThemeFamily(family.id)}
                    className={`w-[48%] flex-row items-center gap-3 p-3 rounded-2xl border active:scale-95 ${
                      isActive
                        ? 'border-border bg-background-active'
                        : 'border-transparent bg-background-secondary active:bg-background-hover'
                    }`}
                  >
                    <View
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: family.color }}
                    />
                    <Text
                      numberOfLines={1}
                      className={`flex-1 text-sm font-bold tracking-tight ${
                        isActive ? 'text-text-primary' : 'text-text-secondary'
                      }`}
                    >
                      {family.label}
                    </Text>
                    {isActive && (
                      <Ionicons name="checkmark" size={16} color="#9ca3af" />
                    )}
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Setting Item 2: Display Mode */}
          <View className="gap-4 border border-border p-5 rounded-3xl bg-background-secondary/20">
            <View>
              <Text className="text-sm font-black tracking-tight text-text-primary mb-1">
                Display Mode
              </Text>
              <Text className="text-xs font-medium text-text-secondary">
                Match your device setting or lock Light/Dark mode.
              </Text>
            </View>

            <View className="flex-row gap-2 p-1.5 rounded-2xl bg-background-secondary border border-border">
              {MODE_OPTIONS.map((option) => {
                const isActive = themePreference === option.id;

                return (
                  <Pressable
                    key={option.id}
                    onPress={() => setThemePreference(option.id)}
                    className={`flex-1 flex-row items-center justify-center gap-2 py-2.5 rounded-xl active:scale-95 ${
                      isActive ? 'bg-background-active border border-border' : ''
                    }`}
                  >
                    <Ionicons
                      name={option.icon}
                      size={15}
                      color={
                        isActive
                          ? colors['--txt-primary']
                          : colors['--txt-secondary']
                      }
                    />
                    <Text
                      className={`text-xs font-bold tracking-tight ${
                        isActive ? 'text-text-primary' : 'text-text-secondary'
                      }`}
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>
      </View>

      {/* Placeholder for future settings blocks */}
      <View className="opacity-30" pointerEvents="none">
        <View className="border-b border-border/50 pb-4 mb-5">
          <Text className="text-xs font-black uppercase tracking-[0.4em] text-text-muted italic">
            Playback & Audio
          </Text>
        </View>
        <View className="h-24 border-2 border-dashed border-border rounded-3xl items-center justify-center">
          <Text className="text-xs font-bold uppercase tracking-widest text-text-muted">
            Coming Soon
          </Text>
        </View>
      </View>
    </View>
  );
};

export default UserSettings;