import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

export function useCatalogPrograms(params?: { language?: string, topic?: string }) {
  const queryString = params ? "?" + new URLSearchParams(params as Record<string, string>).toString() : "";
  
  return useQuery({
    queryKey: [api.catalog.programs.list.path, params],
    queryFn: async () => {
      const res = await fetch(api.catalog.programs.list.path + queryString);
      if (!res.ok) throw new Error("Failed to fetch catalog");
      return await res.json();
    },
  });
}

export function useCatalogProgram(id: string) {
  return useQuery({
    queryKey: [api.catalog.programs.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.catalog.programs.get.path, { id });
      const res = await fetch(url);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch program");
      return await res.json();
    },
    enabled: !!id,
  });
}

export function useCatalogLesson(id: string) {
  return useQuery({
    queryKey: [api.catalog.lessons.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.catalog.lessons.get.path, { id });
      const res = await fetch(url);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch lesson");
      return await res.json();
    },
    enabled: !!id,
  });
}
