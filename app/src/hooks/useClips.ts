import { useState, useCallback, useRef } from 'react';
import type { MediaFile, PaginationState } from '../types';
import { getProjectClips } from '../api/client';

const PAGE_SIZE = 20;

interface UseClipsResult {
  clips: MediaFile[];
  loading: boolean;
  error: string | null;
  pagination: PaginationState;
  loadClips: (projectId: string, reset?: boolean) => Promise<void>;
  loadMore: () => void;
  reset: () => void;
}

export function useClips(): UseClipsResult {
  const [clips, setClips] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<PaginationState>({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    hasMore: false,
  });

  // Use refs to avoid stale closures
  const projectIdRef = useRef<string | null>(null);
  const loadingRef = useRef(false);
  const paginationRef = useRef(pagination);
  const clipsRef = useRef(clips);

  // Keep refs in sync
  paginationRef.current = pagination;
  clipsRef.current = clips;

  const loadClips = useCallback(async (id: string, reset = true) => {
    if (loadingRef.current) return;

    loadingRef.current = true;
    setLoading(true);
    setError(null);
    projectIdRef.current = id;

    if (reset) {
      setClips([]);
      clipsRef.current = [];
    }

    try {
      const response = await getProjectClips(id, {
        limit: PAGE_SIZE,
        page: 1,
      });

      // Handle different response structures
      const newClips = response.mediaFiles || (response as any).clips || [];
      const total = response.count || 0;
      const hasMore = newClips.length < total;

      setClips(newClips);
      clipsRef.current = newClips;
      setPagination({
        page: 1,
        limit: PAGE_SIZE,
        total,
        hasMore,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load clips');
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, []);

  const loadMore = useCallback(() => {
    const projectId = projectIdRef.current;
    if (!projectId || loadingRef.current || !paginationRef.current.hasMore) {
      return;
    }

    loadingRef.current = true;
    setLoading(true);
    setError(null);

    const nextPage = paginationRef.current.page + 1;

    getProjectClips(projectId, {
      limit: PAGE_SIZE,
      page: nextPage,
    })
      .then((response) => {
        // Handle different response structures
        const newClips = response.mediaFiles || (response as any).clips || [];
        const total = response.count || 0;
        const updatedClips = [...clipsRef.current, ...newClips];
        const hasMore = updatedClips.length < total;

        setClips(updatedClips);
        clipsRef.current = updatedClips;
        setPagination({
          page: nextPage,
          limit: PAGE_SIZE,
          total,
          hasMore,
        });
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Failed to load more clips');
      })
      .finally(() => {
        loadingRef.current = false;
        setLoading(false);
      });
  }, []);

  const reset = useCallback(() => {
    setClips([]);
    clipsRef.current = [];
    projectIdRef.current = null;
    setError(null);
    setPagination({
      page: 1,
      limit: PAGE_SIZE,
      total: 0,
      hasMore: false,
    });
  }, []);

  return {
    clips,
    loading,
    error,
    pagination,
    loadClips,
    loadMore,
    reset,
  };
}
