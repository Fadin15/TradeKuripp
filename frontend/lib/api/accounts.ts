import { apiFetch } from "./client";

export type AccountType = "PERSONAL" | "BROKER" | "PROP";

export interface TradingAccount {
  id: string;
  userId: string;
  propFirmId: string | null;
  name: string;
  accountType: AccountType;
  currency: string;
  initialBalance: string;
  accountSize: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAccountRequest {
  name: string;
  accountType: AccountType;
  currency: string;
  initialBalance: string;
  accountSize?: string;
}

export interface UpdateAccountRequest {
  name?: string;
  accountType?: AccountType;
  currency?: string;
  accountSize?: string;
}

export async function getAccounts(
  token: string,
): Promise<TradingAccount[]> {
  return apiFetch<TradingAccount[]>("/accounts", {
    method: "GET",
    token,
  });
}

export async function getAccount(
  token: string,
  accountId: string,
): Promise<TradingAccount> {
  return apiFetch<TradingAccount>(`/accounts/${accountId}`, {
    method: "GET",
    token,
  });
}

export async function createAccount(
  token: string,
  data: CreateAccountRequest,
): Promise<TradingAccount> {
  return apiFetch<TradingAccount>("/accounts", {
    method: "POST",
    token,
    body: JSON.stringify(data),
  });
}

export async function updateAccount(
  token: string,
  accountId: string,
  data: UpdateAccountRequest,
): Promise<TradingAccount> {
  return apiFetch<TradingAccount>(`/accounts/${accountId}`, {
    method: "PATCH",
    token,
    body: JSON.stringify(data),
  });
}

export async function deleteAccount(
  token: string,
  accountId: string,
): Promise<void> {
  return apiFetch<void>(`/accounts/${accountId}`, {
    method: "DELETE",
    token,
  });
}