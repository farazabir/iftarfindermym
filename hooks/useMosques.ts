"use client";

import { useQuery } from '@tanstack/react-query';
import { MosqueWithStatus } from '@/lib/supabase';

interface MapBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

export function useMosques(bounds: MapBounds) {
  return useQuery<MosqueWithStatus[]>({
    queryKey: ['mosques', bounds],
    queryFn: async () => {
      const params = new URLSearchParams({
        north: bounds.north.toString(),
        south: bounds.south.toString(),
        east: bounds.east.toString(),
        west: bounds.west.toString(),
      });
      
      const response = await fetch(`/api/mosques?${params}`);
      if (!response.ok) {
        throw new Error('Failed to fetch mosques');
      }
      return response.json();
    },
    staleTime: 60 * 1000, // 1 minute
    refetchInterval: 30 * 1000, // Refetch every 30 seconds
  });
}
