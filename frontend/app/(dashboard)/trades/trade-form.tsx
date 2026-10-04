"use client";

import { useEffect, useState } from "react";

import {
  createTrade,
  type CreateTradeRequest,
  type Trade,
  type TradeDirection,
} from "@/lib/api/trades";

import {
  getAccounts,
  type TradingAccount,
} from "@/lib/api/accounts";

import {
  getSetups,
  type Setup,
} from "@/lib/api/setups";

import {
  getSessions,
  type Session,
} from "@/lib/api/sessions";

import {
  getPsychologies,
  type Psychology,
} from "@/lib/api/psychology";

import {
  getTags,
  attachTagToTrade,
  type Tag,
} from "@/lib/api/tags";

import { getAccessToken } from "@/lib/auth/token";

interface Props {
  onCancel: () => void;
  onSuccess: (trade: Trade) => void;
}

export default function TradeForm({
  onCancel,
  onSuccess,
}: Props) {
  const [accounts, setAccounts] = useState<
    TradingAccount[]
  >([]);

  const [setups, setSetups] = useState<Setup[]>([]);

  const [sessions, setSessions] = useState<Session[]>(
    [],
  );

  const [psychologies, setPsychologies] = useState<
    Psychology[]
  >([]);

  const [tags, setTags] = useState<Tag[]>([]);

  const [loading, setLoading] = useState(true);

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] = useState("");

  const [accountId, setAccountId] = useState("");

  const [symbol, setSymbol] = useState("");

  const [direction, setDirection] =
    useState<TradeDirection>("LONG");

  const [entryPrice, setEntryPrice] = useState("");

  const [quantity, setQuantity] = useState("1");

  const [contractMultiplier, setContractMultiplier] =
    useState("1");

  const [stopLoss, setStopLoss] = useState("");

  const [takeProfit, setTakeProfit] = useState("");

  const [setupId, setSetupId] = useState("");

  const [sessionId, setSessionId] = useState("");

  const [psychologyId, setPsychologyId] =
    useState("");

  const [selectedTagIds, setSelectedTagIds] =
    useState<string[]>([]);

  const [entryTime, setEntryTime] = useState("");

  const [notes, setNotes] = useState("");

  useEffect(() => {
    loadFormData();
  }, []);

  async function loadFormData() {
    const token = getAccessToken();

    if (!token) {
      setError("You are not authenticated.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const [
        accountResult,
        setupResult,
        sessionResult,
        psychologyResult,
        tagResult,
      ] = await Promise.all([
        getAccounts(token),
        getSetups(token),
        getSessions(token),
        getPsychologies(token),
        getTags(token),
      ]);

      setAccounts(accountResult);
      setSetups(setupResult);
      setSessions(sessionResult);
      setPsychologies(psychologyResult);
      setTags(tagResult);

      if (accountResult.length > 0) {
        setAccountId(accountResult[0].id);
      }

      if (setupResult.length === 0) {
        setSetupId("");
      }

      if (sessionResult.length === 0) {
        setSessionId("");
      }

      if (psychologyResult.length === 0) {
        setPsychologyId("");
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to load trade form.",
      );
    } finally {
      setLoading(false);
    }
  }

  function toggleTag(tagId: string) {
    setSelectedTagIds((current) => {
      if (current.includes(tagId)) {
        return current.filter(
          (id) => id !== tagId,
        );
      }

      return [...current, tagId];
    });
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const token = getAccessToken();

    if (!token) {
      setError("You are not authenticated.");
      return;
    }

    if (!accountId) {
      setError("Please select a trading account.");
      return;
    }

    if (!symbol.trim()) {
      setError("Symbol is required.");
      return;
    }

    if (!entryPrice.trim()) {
      setError("Entry price is required.");
      return;
    }

    if (!quantity.trim()) {
      setError("Quantity is required.");
      return;
    }

    if (!contractMultiplier.trim()) {
      setError(
        "Contract multiplier is required.",
      );
      return;
    }

    if (!entryTime) {
      setError("Entry time is required.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const payload: CreateTradeRequest = {
        accountId,
        symbol: symbol.trim().toUpperCase(),
        direction,
        entryPrice: entryPrice.trim(),
        quantity: quantity.trim(),
        contractMultiplier:
          contractMultiplier.trim(),
        entryTime: new Date(entryTime).toISOString(),
      };

      if (stopLoss.trim()) {
        payload.stopLoss = stopLoss.trim();
      }

      if (takeProfit.trim()) {
        payload.takeProfit = takeProfit.trim();
      }

      if (setupId) {
        payload.setupId = setupId;
      }

      if (sessionId) {
        payload.sessionId = sessionId;
      }

      if (psychologyId) {
        payload.psychologyId = psychologyId;
      }

      if (notes.trim()) {
        payload.notes = notes.trim();
      }

      const trade = await createTrade(
        token,
        payload,
      );

      /*
       * Tags are attached after the trade is created
       * because the current trade creation API does
       * not accept tagIds directly.
       */
      if (selectedTagIds.length > 0) {
        await Promise.all(
          selectedTagIds.map((tagId) =>
            attachTagToTrade(
              token,
              tagId,
              trade.id,
            ),
          ),
        );
      }

      onSuccess(trade);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to create trade.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-xl border border-border bg-surface p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-5 w-32 rounded bg-surface-elevated" />
          <div className="h-10 rounded bg-surface-elevated" />
          <div className="h-10 rounded bg-surface-elevated" />
          <div className="h-10 rounded bg-surface-elevated" />
          <div className="h-10 rounded bg-surface-elevated" />
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-border bg-surface p-6"
    >
      <div className="mb-6">
        <h2 className="text-lg font-semibold">
          Record Trade
        </h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Record the details of your trade.
        </p>
      </div>

      {error ? (
        <div className="mb-6 rounded-lg border border-loss/30 bg-loss/10 p-4">
          <p className="text-sm text-loss">
            {error}
          </p>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Account */}
        <div>
          <label className="form-label">
            Account
          </label>

          <select
            value={accountId}
            onChange={(event) =>
              setAccountId(event.target.value)
            }
            className="form-input"
            disabled={accounts.length === 0}
          >
            <option value="">
              Select account
            </option>

            {accounts.map((account) => (
              <option
                key={account.id}
                value={account.id}
              >
                {account.name}
              </option>
            ))}
          </select>
        </div>

        {/* Symbol */}
        <div>
          <label className="form-label">
            Symbol
          </label>

          <input
            value={symbol}
            onChange={(event) =>
              setSymbol(event.target.value)
            }
            placeholder="NQ"
            className="form-input"
          />
        </div>

        {/* Direction */}
        <div>
          <label className="form-label">
            Direction
          </label>

          <select
            value={direction}
            onChange={(event) =>
              setDirection(
                event.target.value as TradeDirection,
              )
            }
            className="form-input"
          >
            <option value="LONG">
              Long
            </option>

            <option value="SHORT">
              Short
            </option>
          </select>
        </div>

        {/* Entry Price */}
        <div>
          <label className="form-label">
            Entry Price
          </label>

          <input
            type="number"
            step="any"
            min="0"
            value={entryPrice}
            onChange={(event) =>
              setEntryPrice(event.target.value)
            }
            placeholder="20000"
            className="form-input"
          />
        </div>

        {/* Quantity */}
        <div>
          <label className="form-label">
            Quantity
          </label>

          <input
            type="number"
            step="any"
            min="0"
            value={quantity}
            onChange={(event) =>
              setQuantity(event.target.value)
            }
            placeholder="1"
            className="form-input"
          />
        </div>

        {/* Contract Multiplier */}
        <div>
          <label className="form-label">
            Contract Multiplier
          </label>

          <input
            type="number"
            step="any"
            min="0"
            value={contractMultiplier}
            onChange={(event) =>
              setContractMultiplier(
                event.target.value,
              )
            }
            placeholder="1"
            className="form-input"
          />

          <p className="mt-1 text-xs text-muted-foreground">
            Example: NQ = 20, ES = 50.
          </p>
        </div>

        {/* Stop Loss */}
        <div>
          <label className="form-label">
            Stop Loss
          </label>

          <input
            type="number"
            step="any"
            min="0"
            value={stopLoss}
            onChange={(event) =>
              setStopLoss(event.target.value)
            }
            placeholder="Optional"
            className="form-input"
          />
        </div>

        {/* Take Profit */}
        <div>
          <label className="form-label">
            Take Profit
          </label>

          <input
            type="number"
            step="any"
            min="0"
            value={takeProfit}
            onChange={(event) =>
              setTakeProfit(event.target.value)
            }
            placeholder="Optional"
            className="form-input"
          />
        </div>

        {/* Setup */}
        <div>
          <label className="form-label">
            Setup
          </label>

          <select
            value={setupId}
            onChange={(event) =>
              setSetupId(event.target.value)
            }
            className="form-input"
          >
            <option value="">
              No setup
            </option>

            {setups.map((setup) => (
              <option
                key={setup.id}
                value={setup.id}
              >
                {setup.name}
              </option>
            ))}
          </select>
        </div>

        {/* Session */}
        <div>
          <label className="form-label">
            Session
          </label>

          <select
            value={sessionId}
            onChange={(event) =>
              setSessionId(event.target.value)
            }
            className="form-input"
          >
            <option value="">
              No session
            </option>

            {sessions.map((session) => (
              <option
                key={session.id}
                value={session.id}
              >
                {session.name}
              </option>
            ))}
          </select>
        </div>

        {/* Psychology */}
        <div>
          <label className="form-label">
            Psychology
          </label>

          <select
            value={psychologyId}
            onChange={(event) =>
              setPsychologyId(event.target.value)
            }
            className="form-input"
          >
            <option value="">
              No psychology
            </option>

            {psychologies.map((psychology) => (
              <option
                key={psychology.id}
                value={psychology.id}
              >
                {psychology.name}
              </option>
            ))}
          </select>
        </div>

        {/* Entry Time */}
        <div>
          <label className="form-label">
            Entry Time
          </label>

          <input
            type="datetime-local"
            value={entryTime}
            onChange={(event) =>
              setEntryTime(event.target.value)
            }
            className="form-input"
          />
        </div>

        {/* Tags */}
        <div className="md:col-span-2">
          <label className="form-label">
            Tags
          </label>

          {tags.length === 0 ? (
            <div className="rounded-lg border border-border bg-surface-elevated px-4 py-3">
              <p className="text-sm text-muted-foreground">
                No tags created yet.
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                Create reusable tags from Trading
                Configuration.
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => {
                  const selected =
                    selectedTagIds.includes(tag.id);

                  return (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() =>
                        toggleTag(tag.id)
                      }
                      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                        selected
                          ? "border-primary bg-primary text-foreground"
                          : "border-border bg-surface-elevated text-muted hover:border-primary-light hover:text-foreground"
                      }`}
                    >
                      {tag.name}
                    </button>
                  );
                })}
              </div>

              <p className="mt-2 text-xs text-muted-foreground">
                {selectedTagIds.length === 0
                  ? "Select any tags that describe this trade."
                  : `${selectedTagIds.length} tag${
                      selectedTagIds.length === 1
                        ? ""
                        : "s"
                    } selected`}
              </p>
            </>
          )}
        </div>

        {/* Notes */}
        <div className="md:col-span-2">
          <label className="form-label">
            Notes
          </label>

          <textarea
            value={notes}
            onChange={(event) =>
              setNotes(event.target.value)
            }
            placeholder="What happened during this trade?"
            rows={4}
            className="form-input resize-y"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="mt-6 flex items-center justify-end gap-3 border-t border-border pt-5">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="rounded-lg border border-border bg-surface-elevated px-4 py-2.5 text-sm font-medium text-muted transition hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition hover:bg-primary-light disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting
            ? "Creating..."
            : "Record Trade"}
        </button>
      </div>
    </form>
  );
}