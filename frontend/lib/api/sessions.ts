import { apiFetch } from "./client";

export interface Session {
  id: string;
  userId: string;
  name: string;
  startTime: string;
  endTime: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSessionRequest {
  name: string;
  startTime: string;
  endTime: string;
}

export interface UpdateSessionRequest {
  name?: string;
  startTime?: string;
  endTime?: string;
}

export async function getSessions(
  token: string,
): Promise<Session[]> {
  return apiFetch<Session[]>("/sessions", {
    method: "GET",
    token,
  });
}

export async function createSession(
  token: string,
  data: CreateSessionRequest,
): Promise<Session> {
  return apiFetch<Session>("/sessions", {
    method: "POST",
    token,
    body: JSON.stringify(data),
  });
}

export async function updateSession(
  token: string,
  sessionId: string,
  data: UpdateSessionRequest,
): Promise<Session> {
  return apiFetch<Session>(`/sessions/${sessionId}`, {
    method: "PATCH",
    token,
    body: JSON.stringify(data),
  });
}

export async function deleteSession(
  token: string,
  sessionId: string,
): Promise<void> {
  return apiFetch<void>(`/sessions/${sessionId}`, {
    method: "DELETE",
    token,
  });
}