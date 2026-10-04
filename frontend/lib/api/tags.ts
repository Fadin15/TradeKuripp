import { apiFetch } from "./client";

export interface Tag {
  id: string;
  userId: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTagRequest {
  name: string;
}

export interface UpdateTagRequest {
  name?: string;
}

export async function getTags(token: string): Promise<Tag[]> {
  return apiFetch<Tag[]>("/tags", {
    method: "GET",
    token,
  });
}

export async function createTag(
  token: string,
  data: CreateTagRequest,
): Promise<Tag> {
  return apiFetch<Tag>("/tags", {
    method: "POST",
    token,
    body: JSON.stringify(data),
  });
}

export async function updateTag(
  token: string,
  tagId: string,
  data: UpdateTagRequest,
): Promise<Tag> {
  return apiFetch<Tag>(`/tags/${tagId}`, {
    method: "PATCH",
    token,
    body: JSON.stringify(data),
  });
}

export async function deleteTag(
  token: string,
  tagId: string,
): Promise<void> {
  return apiFetch<void>(`/tags/${tagId}`, {
    method: "DELETE",
    token,
  });
}

export async function attachTagToTrade(
  token: string,
  tagId: string,
  tradeId: string,
): Promise<void> {
  return apiFetch<void>(`/tags/${tagId}/trades/${tradeId}`, {
    method: "POST",
    token,
  });
}

export async function detachTagFromTrade(
  token: string,
  tagId: string,
  tradeId: string,
): Promise<void> {
  return apiFetch<void>(`/tags/${tagId}/trades/${tradeId}`, {
    method: "DELETE",
    token,
  });
}