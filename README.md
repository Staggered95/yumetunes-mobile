<div align="center">
  <img src="./assets/images/android-icon-monochrome.png" alt="YumeTunes Logo" width="110" />
  <h1>YumeTunes Mobile</h1>
  <p>A native Android anime music streaming client built with React Native, Expo, and TypeScript.</p>

  <p>
    <img src="https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React Native" />
    <img src="https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo&logoColor=white" alt="Expo" />
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/NativeWind-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="NativeWind" />
  </p>
</div>

---

## Screenshots

<div align="center">
  <table>
    <tr>
      <td align="center">
        <img src="./assets/screenshots/dashboard.jpg" alt="Dashboard" width="230" /><br />
        <b>Dashboard</b>
      </td>
      <td align="center">
        <img src="./assets/screenshots/now_playing_song_fullscreen.jpg" alt="Fullscreen Player" width="230" /><br />
        <b>Fullscreen Player</b>
      </td>
      <td align="center">
        <img src="./assets/screenshots/lyrics_of_playing_song.jpg" alt="Live Lyrics" width="230" /><br />
        <b>Live Lyrics</b>
      </td>
    </tr>
    <tr>
      <td align="center">
        <img src="./assets/screenshots/search_results.jpg" alt="Search" width="230" /><br />
        <b>Search</b>
      </td>
      <td align="center">
        <img src="./assets/screenshots/user_playlists.jpg" alt="Playlists" width="230" /><br />
        <b>Playlists & Library</b>
      </td>
      <td align="center">
        <img src="./assets/screenshots/user_profile.jpg" alt="User Profile" width="230" /><br />
        <b>User Profile</b>
      </td>
    </tr>
  </table>
</div>

---

## Features

- **Background Audio Playback** — Continuous streaming with `expo-audio` foreground media service, mini bottom player, fullscreen player, shuffle, and queue controls.
- **Synchronized Live Lyrics** — Real-time parsed lyrics view synced to the active track.
- **Catalog & Discovery** — Browse by Anime, Artist, and Genre, plus instant search with autocomplete.
- **Personal Library** — Create and manage custom playlists, like songs, and customize your user profile and settings.
- **Authentication** — Native Google Sign-In (`@react-native-google-signin/google-signin`) and email/password auth with encrypted token storage via `expo-secure-store`.
- **Polished UI** — Dynamic theme switching, custom `react-native-reanimated` splash screen handoff, skeleton loaders, action sheets, and an in-app contact form.

---

## Tech Stack

| Category | Technologies |
| :--- | :--- |
| **Core** | React Native, Expo (SDK), Expo Router (typed routes), TypeScript |
| **Styling & Motion** | NativeWind (Tailwind CSS), `react-native-reanimated`, `expo-image` |
| **Audio & Storage** | `expo-audio`, `expo-secure-store` |
| **Data & Networking** | TanStack React Query, Axios |
| **Auth** | `@react-native-google-signin/google-signin` |

---

## Download (Android)

Grab the latest signed APK from the **[Releases](../../releases)** page:

- **`arm64-v8a`** — Recommended for almost all modern Android phones
- **`armeabi-v7a`** — Older 32-bit Android devices
- **`x86_64` / `x86`** — Emulators and select tablets/Chromebooks

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Generate native Android project
npx expo prebuild --platform android

# 3. Run the development build (required for native modules like Google Sign-In)
npx expo run:android

```

### Building Release APKs

Release builds are configured with ABI splits and R8 minification in `android/app/build.gradle`:

```bash
cd android
./gradlew assembleRelease

```

Signed per-ABI APKs are generated in `android/app/build/outputs/apk/release/`.

---
Thank You for visiting!

