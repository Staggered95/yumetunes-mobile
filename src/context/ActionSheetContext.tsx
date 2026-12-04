import React, { createContext, useCallback, useContext, useState } from "react";
import api from "@/api/axios";
import ActionSheet, {
  ActionSheetConfig,
  ActionSheetItem,
} from "@/components/ActionSheet";
import PlaylistModal, { PlaylistModalView } from "@/components/PlaylistModal";
import { usePlaylists } from "@/context/PlaylistContext";
import { useSongs } from "@/context/SongContext";
import { useToast } from "@/context/ToastContext";
import { Playlist, Song } from "@/types";

interface SongMenuOptions {
  playlistId?: number | null;
  hide?: string[];
  extraOptions?: ActionSheetItem[];
  onRemove?: (songId: number) => void;
  onPlaylistSuccess?: (result?: unknown) => void;
}

interface PlaylistMenuOptions {
  hide?: string[];
  extraOptions?: ActionSheetItem[];
  onSuccess?: (result?: unknown) => void;
}

interface ActionSheetContextValue {
  openSheet: (config: ActionSheetConfig) => void;
  closeSheet: () => void;
  openSongMenu: (song: Song, options?: SongMenuOptions) => void;
  openPlaylistMenu: (playlist: Playlist, options?: PlaylistMenuOptions) => void;
}

const ActionSheetContext = createContext<ActionSheetContextValue | undefined>(
  undefined
);

export const ActionSheetProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [sheetConfig, setSheetConfig] = useState<ActionSheetConfig | null>(
    null
  );
  const [playlistModal, setPlaylistModal] = useState<{
    view: PlaylistModalView;
    songId?: number | null;
    playlist?: Playlist | null;
    onSuccess?: (result?: unknown) => void;
  } | null>(null);

  const { addToQueue, playNextInQueue } = useSongs();
  const { addToast } = useToast();
  const { refreshPlaylists } = usePlaylists();

  const openSheet = useCallback((config: ActionSheetConfig) => {
    setSheetConfig(config);
  }, []);

  const closeSheet = useCallback(() => {
    setSheetConfig(null);
  }, []);

  const openSongMenu = useCallback(
    (song: Song, options: SongMenuOptions = {}) => {
      const {
        playlistId = null,
        hide = [],
        extraOptions = [],
        onRemove,
        onPlaylistSuccess,
      } = options;

      const handleRemove = async () => {
        if (!playlistId) {
          onRemove?.(song.id);
          return;
        }
        try {
          const { data } = await api.delete(
            `/playlists/${playlistId}/songs/${song.id}`
          );
          if (data.success) {
            addToast("Removed from playlist", "success");
            refreshPlaylists();
            onRemove?.(song.id);
          }
        } catch {
          addToast("Failed to remove song.", "error");
        }
      };

      const baseItems: ActionSheetItem[] = [
        {
          id: "playNext",
          label: "Play Next",
          icon: "chevrons-right",
          onPress: () => {
            playNextInQueue(song);
            addToast("Will play next ⏭️", "success");
          },
        },
        {
          id: "addToQueue",
          label: "Add to Queue",
          icon: "list",
          onPress: () => {
            addToQueue(song);
            addToast("Added to your queue 🎧", "success");
          },
        },
        playlistId
          ? {
              id: "removeFromPlaylist",
              label: "Remove from Playlist",
              icon: "trash-2",
              dividerBefore: true,
              danger: true,
              onPress: handleRemove,
            }
          : {
              id: "addToPlaylist",
              label: "Add to Playlist",
              icon: "folder-plus",
              dividerBefore: true,
              onPress: () =>
                setPlaylistModal({
                  view: "list",
                  songId: song.id,
                  onSuccess: onPlaylistSuccess,
                }),
            },
      ];

      const items = [
        ...baseItems.filter((item) => !hide.includes(item.id)),
        ...extraOptions,
      ];

      if (items.length === 0) return;

      setSheetConfig({
        title: song.title,
        subtitle: song.artist || song.anime,
        items,
      });
    },
    [addToQueue, playNextInQueue, addToast, refreshPlaylists]
  );

  const openPlaylistMenu = useCallback(
    (playlist: Playlist, options: PlaylistMenuOptions = {}) => {
      const { hide = [], extraOptions = [], onSuccess } = options;

      const baseItems: ActionSheetItem[] = [
        {
          id: "editPlaylist",
          label: "Edit Playlist",
          icon: "edit-2",
          onPress: () =>
            setPlaylistModal({
              view: "edit",
              playlist,
              onSuccess,
            }),
        },
        {
          id: "deletePlaylist",
          label: "Delete Playlist",
          icon: "trash-2",
          dividerBefore: true,
          danger: true,
          onPress: () =>
            setPlaylistModal({
              view: "delete",
              playlist,
              onSuccess,
            }),
        },
      ];

      const items = [
        ...baseItems.filter((item) => !hide.includes(item.id)),
        ...extraOptions,
      ];

      if (items.length === 0) return;

      setSheetConfig({
        title: playlist.name,
        subtitle: `${playlist.song_count ?? 0} tracks`,
        items,
      });
    },
    []
  );

  return (
    <ActionSheetContext.Provider
      value={{ openSheet, closeSheet, openSongMenu, openPlaylistMenu }}
    >
      {children}
      <ActionSheet config={sheetConfig} onClose={closeSheet} />
      {playlistModal && (
        <PlaylistModal
          isOpen
          onClose={() => setPlaylistModal(null)}
          initialView={playlistModal.view}
          songId={playlistModal.songId ?? null}
          playlist={playlistModal.playlist ?? null}
          onSuccess={playlistModal.onSuccess}
        />
      )}
    </ActionSheetContext.Provider>
  );
};

export const useActionSheet = () => {
  const ctx = useContext(ActionSheetContext);
  if (!ctx) {
    throw new Error("useActionSheet must be used inside ActionSheetProvider");
  }
  return ctx;
};