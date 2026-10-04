import { apiFetch } from "./client";

export interface Setup {
  id: string;
  userId: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSetupRequest {
  name: string;
}

export interface UpdateSetupRequest {
  name?: string;
}

export async function getSetups(
  token: string,
): Promise<Setup[]> {
  return apiFetch<Setup[]>("/setups", {
    method: "GET",
    token,
  });
}

export async function createSetup(
  token: string,
  data: CreateSetupRequest,
): Promise<Setup> {
  return apiFetch<Setup>("/setups", {
    method: "POST",
    token,
    body: JSON.stringify(data),
  });
}

export async function updateSetup(
  token: string,
  setupId: string,
  data: UpdateSetupRequest,
): Promise<Setup> {
  return apiFetch<Setup>(`/setups/${setupId}`, {
    method: "PATCH",
    token,
    body: JSON.stringify(data),
  });
}

export async function deleteSetup(
  token: string,
  setupId: string,
): Promise<void> {
  return apiFetch<void>(`/setups/${setupId}`, {
    method: "DELETE",
    token,
  });
}