import { apiFetch } from "./client";

export type PsychologyType =
  | "MOOD"
  | "EMOTION"
  | "STATE";

export interface Psychology {
  id: string;
  userId: string;
  name: string;
  type: PsychologyType;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePsychologyRequest {
  name: string;
  type: PsychologyType;
}

export interface UpdatePsychologyRequest {
  name?: string;
  type?: PsychologyType;
}

export async function getPsychologies(
  token: string,
): Promise<Psychology[]> {
  return apiFetch<Psychology[]>("/psychology", {
    method: "GET",
    token,
  });
}

export async function createPsychology(
  token: string,
  data: CreatePsychologyRequest,
): Promise<Psychology> {
  return apiFetch<Psychology>("/psychology", {
    method: "POST",
    token,
    body: JSON.stringify(data),
  });
}

export async function updatePsychology(
  token: string,
  psychologyId: string,
  data: UpdatePsychologyRequest,
): Promise<Psychology> {
  return apiFetch<Psychology>(
    `/psychology/${psychologyId}`,
    {
      method: "PATCH",
      token,
      body: JSON.stringify(data),
    },
  );
}

export async function deletePsychology(
  token: string,
  psychologyId: string,
): Promise<void> {
  return apiFetch<void>(
    `/psychology/${psychologyId}`,
    {
      method: "DELETE",
      token,
    },
  );
}