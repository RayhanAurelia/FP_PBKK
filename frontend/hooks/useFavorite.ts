import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/router";
import api from "@/lib/api";
import { useAuth } from "@/lib/AuthContext";

type UseFavoriteOpts = {
  recipeId: string;
  initialSaved?: boolean;
  initialCount?: number;
  onChange?: (saved: boolean, recipeId: string) => void;
};

export default function useFavorite({
  recipeId,
  initialSaved = false,
  initialCount = 0,
  onChange,
}: UseFavoriteOpts) {
  const { user } = useAuth();
  const router = useRouter();
  const [isSaved, setIsSaved] = useState<boolean>(initialSaved);
  const [favoritesCount, setFavoritesCount] = useState<number>(initialCount);
  const [saving, setSaving] = useState<boolean>(false);
  const lastToggleRef = useRef<number | null>(null);

  // Update isSaved when initialSaved changes (e.g., after fetching from server)
  useEffect(() => {
    setIsSaved(initialSaved);
  }, [initialSaved]);

  // listen for external favorite changes and update local state
  useEffect(() => {
    const handler = (e: Event) => {
      try {
        const ev = e as CustomEvent<any>;
        const detail = ev.detail || {};
        if (!detail || String(detail.recipeId) !== String(recipeId)) return;
        if (typeof detail.isFavorited === "boolean")
          setIsSaved(Boolean(detail.isFavorited));
        if (detail._count && typeof detail._count === "object") {
          const fav =
            typeof detail._count.favorites === "number"
              ? detail._count.favorites
              : favoritesCount;
          setFavoritesCount(fav);
        }
      } catch (err) {
        // ignore
      }
    };
    try {
      window.addEventListener(
        "recipe:favorite:changed",
        handler as EventListener
      );
    } catch (e) {}
    return () => {
      try {
        window.removeEventListener(
          "recipe:favorite:changed",
          handler as EventListener
        );
      } catch (e) {}
    };
  }, [recipeId, favoritesCount]);

  const toggleFavorite = useCallback(async () => {
    if (!user) {
      router.push("/login");
      return;
    }
    // debounce
    const now = Date.now();
    if (lastToggleRef.current && now - lastToggleRef.current < 700) return;
    lastToggleRef.current = now;

    setSaving(true);
    const prevSaved = isSaved;
    const prevCount = favoritesCount;

    // optimistic
    setIsSaved(!prevSaved);
    setFavoritesCount((c) => (prevSaved ? Math.max(0, c - 1) : c + 1));

    try {
      const res = await api.post(`/recipes/${recipeId}/favorite`);
      const action = res.data?.action;
      const actuallySaved =
        action === "added" || Boolean(res.data?.isFavorited);
      setIsSaved(Boolean(actuallySaved));
      if (res.data?._count?.favorites != null)
        setFavoritesCount(res.data._count.favorites);
      if (onChange) onChange(Boolean(actuallySaved), recipeId);

      const detail: any = { recipeId, isFavorited: Boolean(actuallySaved) };
      if (res.data?._count) detail._count = res.data._count;
      try {
        window.dispatchEvent(
          new CustomEvent("recipe:favorite:changed", { detail })
        );
      } catch (e) {}
    } catch (err) {
      // rollback
      setIsSaved(prevSaved);
      setFavoritesCount(prevCount);
      throw err;
    } finally {
      setSaving(false);
    }
  }, [user, router, recipeId, isSaved, favoritesCount, onChange]);

  return {
    isSaved,
    favoritesCount,
    toggleFavorite,
    saving,
    setIsSaved,
    setFavoritesCount,
  };
}
