import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import type { Program, Topic, Term, Lesson, ProgramAsset, LessonAsset } from "@shared/schema";

// --- Programs ---

export function usePrograms() {
  return useQuery({
    queryKey: [api.cms.programs.list.path],
    queryFn: async () => {
      const res = await fetch(api.cms.programs.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch programs");
      return await res.json() as Program[];
    },
  });
}

export function useProgram(id: string) {
  return useQuery({
    queryKey: [api.cms.programs.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.cms.programs.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch program");
      // Returns joined data: program + terms + lessons + assets + topics
      return await res.json(); 
    },
    enabled: !!id,
  });
}

export function useCreateProgram() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch(api.cms.programs.create.path, {
        method: api.cms.programs.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create program");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.cms.programs.list.path] });
      toast({ title: "Success", description: "Program created successfully" });
    },
    onError: (err) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });
}

export function useUpdateProgram() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, ...data }: { id: string } & any) => {
      const url = buildUrl(api.cms.programs.update.path, { id });
      const res = await fetch(url, {
        method: api.cms.programs.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update program");
      return await res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.cms.programs.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.cms.programs.get.path, data.id] });
      toast({ title: "Success", description: "Program updated" });
    },
  });
}

// --- Terms ---

export function useCreateTerm() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch(api.cms.terms.create.path, {
        method: api.cms.terms.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create term");
      return await res.json();
    },
    onSuccess: (_, variables) => {
      // Invalidate the program to refresh the terms list
      queryClient.invalidateQueries({ queryKey: [api.cms.programs.get.path, variables.programId] });
      toast({ title: "Success", description: "Term added" });
    },
  });
}

// --- Lessons ---

export function useCreateLesson() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ programId, ...data }: { programId: string } & any) => {
      const res = await fetch(api.cms.lessons.create.path, {
        method: api.cms.lessons.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create lesson");
      return await res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.cms.programs.get.path, variables.programId] });
      toast({ title: "Success", description: "Lesson created" });
    },
  });
}

export function useUpdateLesson() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, programId, ...data }: { id: string, programId: string } & any) => {
      const url = buildUrl(api.cms.lessons.update.path, { id });
      const res = await fetch(url, {
        method: api.cms.lessons.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update lesson");
      return await res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.cms.programs.get.path, variables.programId] });
      toast({ title: "Success", description: "Lesson updated" });
    },
  });
}

export function usePublishLesson() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, programId }: { id: string, programId: string }) => {
      const url = buildUrl(api.cms.lessons.publish.path, { id });
      const res = await fetch(url, {
        method: api.cms.lessons.publish.method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to publish lesson");
      return await res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.cms.programs.get.path, variables.programId] });
      toast({ title: "Success", description: "Lesson published" });
    },
  });
}

// --- Topics ---

export function useTopics() {
  return useQuery({
    queryKey: [api.cms.topics.list.path],
    queryFn: async () => {
      const res = await fetch(api.cms.topics.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch topics");
      return await res.json() as Topic[];
    },
  });
}

export function useCreateTopic() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: { name: string }) => {
      const res = await fetch(api.cms.topics.create.path, {
        method: api.cms.topics.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create topic");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.cms.topics.list.path] });
      toast({ title: "Success", description: "Topic created" });
    },
  });
}

// --- Assets ---

export function useUpsertProgramAsset() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch(api.cms.assets.program.upsert.path, {
        method: api.cms.assets.program.upsert.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to upsert asset");
      return await res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.cms.programs.get.path, variables.programId] });
      toast({ title: "Success", description: "Asset updated" });
    },
  });
}

// --- Roles ---
export function useUserRole() {
  return useQuery({
    queryKey: [api.cms.roles.get.path],
    queryFn: async () => {
      const res = await fetch(api.cms.roles.get.path, { credentials: "include" });
      if (!res.ok) {
        // Fallback for dev if endpoint fails or not implemented yet
        return { role: "viewer" }; 
      }
      return await res.json() as { role: string };
    },
    // Default to viewer if it fails
    initialData: { role: "viewer" },
  });
}
