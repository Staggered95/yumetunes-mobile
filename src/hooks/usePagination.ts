import { useCallback, useMemo } from "react";
import axios from "axios";
import {
  InfiniteData,
  useInfiniteQuery,
  useQueryClient,
} from "@tanstack/react-query";
import api from "@/api/axios";
import { PaginatedResponse } from "@/types";

export interface UsePaginationOptions {
  limit?: number;
  enabled?: boolean;
  staleTime?: number;
}

export interface UsePaginationResult<T> {
  data: T[];
  total: number | null;
  meta: Record<string, unknown> | null;
  setData: React.Dispatch<React.SetStateAction<T[]>>;
  loading: boolean;
  isLoadingMore: boolean;
  isRefreshing: boolean;
  hasMore: boolean;
  error: string | null;
  loadNextPage: () => void;
  refresh: () => void;
  fetchAll: (options?: { limit?: number }) => Promise<T[]>;
}


export const usePagination = <T>(
  endpoint: string | null,
  queryParams?: Record<string, unknown>,
  resetDependency?: unknown,
  options: UsePaginationOptions = {}
): UsePaginationResult<T> => {
  const { limit = 20, enabled = true, staleTime = 1000 * 60 * 5 } = options;
  const queryClient = useQueryClient();

  const serializedParams = JSON.stringify(queryParams ?? {});

  const queryKey = useMemo(
    () => ["pagination", endpoint, serializedParams, limit, resetDependency],
    [endpoint, serializedParams, limit, resetDependency]
  );

  const {
    data: infiniteData,
    isLoading,
    isFetchingNextPage,
    isRefetching,
    hasNextPage,
    error: queryError,
    fetchNextPage,
    refetch,
  } = useInfiniteQuery<PaginatedResponse<T>>({
    queryKey,
    enabled: Boolean(endpoint && enabled),
    initialPageParam: 1,
    staleTime,
    queryFn: async ({ pageParam, signal }) => {
      const parsedParams = JSON.parse(serializedParams) as Record<
        string,
        unknown
      >;
      const response = await api.get<PaginatedResponse<T>>(endpoint!, {
        params: { ...parsedParams, page: pageParam, limit },
        signal,
      });
      return response.data;
    },
    getNextPageParam: (lastPage, allPages) => {
      return lastPage?.pagination?.hasMore ? allPages.length + 1 : undefined;
    },
  });

  const data = useMemo(
    () => infiniteData?.pages.flatMap((page) => page?.data ?? []) ?? [],
    [infiniteData]
  );

  const firstPage = infiniteData?.pages[0] as
    | (PaginatedResponse<T> & {
        pagination?: { total?: number };
        [key: string]: unknown;
      })
    | undefined;

  const total =
    typeof firstPage?.pagination?.total === "number"
      ? firstPage.pagination.total
      : null;

  const meta = useMemo(() => {
    if (!firstPage) return null;
    const { data: _d, pagination: _p, success: _s, ...rest } = firstPage;
    return Object.keys(rest).length > 0 ? rest : null;
  }, [firstPage]);

  const setData: React.Dispatch<React.SetStateAction<T[]>> = useCallback(
    (updater) => {
      queryClient.setQueryData<InfiniteData<PaginatedResponse<T>>>(
        queryKey,
        (old) => {
          const currentItems =
            old?.pages.flatMap((page) => page?.data ?? []) ?? [];
          const nextItems =
            typeof updater === "function"
              ? (updater as (prev: T[]) => T[])(currentItems)
              : updater;

          const lastPage = old?.pages[old.pages.length - 1];

          return {
            pageParams: [1],
            pages: [
              {
                success: true,
                data: nextItems,
                pagination: lastPage?.pagination ?? {
                  currentPage: 1,
                  limit,
                  hasMore: false,
                },
              } as unknown as PaginatedResponse<T>,
            ],
          };
        }
      );
    },
    [queryClient, queryKey, limit]
  );

  const loadNextPage = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const refresh = useCallback(() => {
    refetch();
  }, [refetch]);

  const fetchAll = useCallback(
    async ({ limit: batchLimit = 500 }: { limit?: number } = {}) => {
      if (!endpoint) return [];
      if (!hasNextPage && data.length > 0) {
        return data;
      }

      const parsedParams = JSON.parse(serializedParams) as Record<
        string,
        unknown
      >;
      const allItems: T[] = [];
      let currentPage = 1;
      let more = true;

      while (more && currentPage <= 20) {
        const response = await api.get<PaginatedResponse<T>>(endpoint, {
          params: { ...parsedParams, page: currentPage, limit: batchLimit },
        });
        const pageItems = response.data?.data ?? [];
        allItems.push(...pageItems);
        more =
          Boolean(response.data?.pagination?.hasMore) && pageItems.length > 0;
        currentPage += 1;
      }

      return allItems;
    },
    [endpoint, hasNextPage, data, serializedParams]
  );

  const error = useMemo(() => {
    if (!queryError) return null;
    if (axios.isAxiosError(queryError)) {
      return queryError.response?.data?.error ?? queryError.message;
    }
    return queryError instanceof Error
      ? queryError.message
      : "Failed to load data";
  }, [queryError]);

  return {
    data,
    total,
    meta,
    setData,
    loading: isLoading || isFetchingNextPage,
    isLoadingMore: isFetchingNextPage,
    isRefreshing: isRefetching && !isFetchingNextPage,
    hasMore: Boolean(hasNextPage),
    error,
    loadNextPage,
    refresh,
    fetchAll,
  };
};