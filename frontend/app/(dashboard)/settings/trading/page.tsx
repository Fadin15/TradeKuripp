"use client";

import { useEffect, useState } from "react";

import {
  createSetup,
  deleteSetup,
  getSetups,
  updateSetup,
  type Setup,
} from "@/lib/api/setups";

import {
  createSession,
  deleteSession,
  getSessions,
  updateSession,
  type Session,
} from "@/lib/api/sessions";

import {
  createPsychology,
  deletePsychology,
  getPsychologies,
  updatePsychology,
  type Psychology,
  type PsychologyType,
} from "@/lib/api/psychology";

import {
  createTag,
  deleteTag,
  getTags,
  updateTag,
  type Tag,
} from "@/lib/api/tags";

import { getAccessToken } from "@/lib/auth/token";

export default function TradingSettingsPage() {
  const [setups, setSetups] = useState<Setup[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [psychologies, setPsychologies] = useState<Psychology[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAll() {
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
        setupResult,
        sessionResult,
        psychologyResult,
        tagResult,
      ] = await Promise.all([
        getSetups(token),
        getSessions(token),
        getPsychologies(token),
        getTags(token),
      ]);

      setSetups(setupResult);
      setSessions(sessionResult);
      setPsychologies(psychologyResult);
      setTags(tagResult);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to load trading configuration.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  /* ─────────────────────────────
     Setups
     ───────────────────────────── */

  async function handleCreateSetup(name: string) {
    const token = getAccessToken();

    if (!token) return;

    const setup = await createSetup(token, {
      name,
    });

    setSetups((current) => [...current, setup]);
  }

  async function handleUpdateSetup(
    setup: Setup,
    name: string,
  ) {
    const token = getAccessToken();

    if (!token) return;

    const updated = await updateSetup(
      token,
      setup.id,
      { name },
    );

    setSetups((current) =>
      current.map((item) =>
        item.id === setup.id ? updated : item,
      ),
    );
  }

  async function handleDeleteSetup(setup: Setup) {
    if (
      !window.confirm(
        `Delete "${setup.name}"?`,
      )
    ) {
      return;
    }

    const token = getAccessToken();

    if (!token) return;

    await deleteSetup(token, setup.id);

    setSetups((current) =>
      current.filter(
        (item) => item.id !== setup.id,
      ),
    );
  }

  /* ─────────────────────────────
     Sessions
     ───────────────────────────── */

  async function handleCreateSession(
    name: string,
    startTime: string,
    endTime: string,
  ) {
    const token = getAccessToken();

    if (!token) return;

    const session = await createSession(
      token,
      {
        name,
        startTime,
        endTime,
      },
    );

    setSessions((current) => [
      ...current,
      session,
    ]);
  }

  async function handleUpdateSession(
    session: Session,
    name: string,
    startTime: string,
    endTime: string,
  ) {
    const token = getAccessToken();

    if (!token) return;

    const updated = await updateSession(
      token,
      session.id,
      {
        name,
        startTime,
        endTime,
      },
    );

    setSessions((current) =>
      current.map((item) =>
        item.id === session.id
          ? updated
          : item,
      ),
    );
  }

  async function handleDeleteSession(
    session: Session,
  ) {
    if (
      !window.confirm(
        `Delete "${session.name}"?`,
      )
    ) {
      return;
    }

    const token = getAccessToken();

    if (!token) return;

    await deleteSession(
      token,
      session.id,
    );

    setSessions((current) =>
      current.filter(
        (item) => item.id !== session.id,
      ),
    );
  }

  /* ─────────────────────────────
     Psychology
     ───────────────────────────── */

  async function handleCreatePsychology(
    name: string,
    type: PsychologyType,
  ) {
    const token = getAccessToken();

    if (!token) return;

    const psychology =
      await createPsychology(token, {
        name,
        type,
      });

    setPsychologies((current) => [
      ...current,
      psychology,
    ]);
  }

  async function handleUpdatePsychology(
    psychology: Psychology,
    name: string,
    type: PsychologyType,
  ) {
    const token = getAccessToken();

    if (!token) return;

    const updated =
      await updatePsychology(
        token,
        psychology.id,
        {
          name,
          type,
        },
      );

    setPsychologies((current) =>
      current.map((item) =>
        item.id === psychology.id
          ? updated
          : item,
      ),
    );
  }

  async function handleDeletePsychology(
    psychology: Psychology,
  ) {
    if (
      !window.confirm(
        `Delete "${psychology.name}"?`,
      )
    ) {
      return;
    }

    const token = getAccessToken();

    if (!token) return;

    await deletePsychology(
      token,
      psychology.id,
    );

    setPsychologies((current) =>
      current.filter(
        (item) =>
          item.id !== psychology.id,
      ),
    );
  }

  /* ─────────────────────────────
     Tags
     ───────────────────────────── */

  async function handleCreateTag(name: string) {
    const token = getAccessToken();

    if (!token) return;

    const tag = await createTag(token, {
      name,
    });

    setTags((current) => [...current, tag]);
  }

  async function handleUpdateTag(
    tag: Tag,
    name: string,
  ) {
    const token = getAccessToken();

    if (!token) return;

    const updated = await updateTag(
      token,
      tag.id,
      { name },
    );

    setTags((current) =>
      current.map((item) =>
        item.id === tag.id
          ? updated
          : item,
      ),
    );
  }

  async function handleDeleteTag(tag: Tag) {
    if (
      !window.confirm(
        `Delete "${tag.name}"?`,
      )
    ) {
      return;
    }

    const token = getAccessToken();

    if (!token) return;

    await deleteTag(token, tag.id);

    setTags((current) =>
      current.filter(
        (item) => item.id !== tag.id,
      ),
    );
  }

  return (
    <div className="space-y-6">
      {/* ─────────────────────────────
          Header
         ───────────────────────────── */}

      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Trading Configuration
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          Customize the setups, sessions,
          psychology options, and tags used
          in your journal.
        </p>
      </div>

      {/* ─────────────────────────────
          Error
         ───────────────────────────── */}

      {error ? (
        <div className="rounded-xl border border-loss/30 bg-loss/10 p-4">
          <p className="text-sm text-loss">
            {error}
          </p>
        </div>
      ) : null}

      {/* ─────────────────────────────
          Loading
         ───────────────────────────── */}

      {loading ? (
        <div className="rounded-xl border border-border bg-surface p-6">
          <div className="h-5 w-40 animate-pulse rounded bg-surface-elevated" />

          <div className="mt-4 h-10 animate-pulse rounded bg-surface-elevated" />

          <div className="mt-3 h-10 animate-pulse rounded bg-surface-elevated" />

          <div className="mt-3 h-10 animate-pulse rounded bg-surface-elevated" />
        </div>
      ) : (
        <>
          <SetupSection
            setups={setups}
            onCreate={handleCreateSetup}
            onUpdate={handleUpdateSetup}
            onDelete={handleDeleteSetup}
          />

          <SessionSection
            sessions={sessions}
            onCreate={handleCreateSession}
            onUpdate={handleUpdateSession}
            onDelete={handleDeleteSession}
          />

          <PsychologySection
            psychologies={psychologies}
            onCreate={handleCreatePsychology}
            onUpdate={handleUpdatePsychology}
            onDelete={handleDeletePsychology}
          />

          <TagSection
            tags={tags}
            onCreate={handleCreateTag}
            onUpdate={handleUpdateTag}
            onDelete={handleDeleteTag}
          />
        </>
      )}
    </div>
  );
}

/* ═══════════════════════════════
   SETUPS
   ═══════════════════════════════ */

function SetupSection({
  setups,
  onCreate,
  onUpdate,
  onDelete,
}: {
  setups: Setup[];
  onCreate: (
    name: string,
  ) => Promise<void>;
  onUpdate: (
    setup: Setup,
    name: string,
  ) => Promise<void>;
  onDelete: (
    setup: Setup,
  ) => Promise<void>;
}) {
  const [name, setName] = useState("");

  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [editName, setEditName] =
    useState("");

  async function submit() {
    const value = name.trim();

    if (!value) return;

    await onCreate(value);

    setName("");
  }

  return (
    <ConfigCard
      title="Trading Setups"
      description="Define the strategies and setups you use."
    >
      <div className="flex gap-3">
        <input
          value={name}
          onChange={(event) =>
            setName(event.target.value)
          }
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              submit();
            }
          }}
          placeholder="e.g. London Liquidity Sweep"
          className={inputClass}
        />

        <button
          type="button"
          onClick={submit}
          className={buttonClass}
        >
          Add
        </button>
      </div>

      <div className="mt-4 space-y-2">
        {setups.length === 0 ? (
          <EmptyText>
            No setups created yet.
          </EmptyText>
        ) : (
          setups.map((setup) => (
            <div
              key={setup.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface-elevated px-4 py-3"
            >
              {editingId === setup.id ? (
                <>
                  <input
                    value={editName}
                    onChange={(event) =>
                      setEditName(
                        event.target.value,
                      )
                    }
                    className={inputClass}
                    autoFocus
                  />

                  <div className="flex gap-2">
                    <SmallButton
                      onClick={async () => {
                        const value =
                          editName.trim();

                        if (!value) return;

                        await onUpdate(
                          setup,
                          value,
                        );

                        setEditingId(null);
                      }}
                    >
                      Save
                    </SmallButton>

                    <SmallButton
                      onClick={() =>
                        setEditingId(null)
                      }
                    >
                      Cancel
                    </SmallButton>
                  </div>
                </>
              ) : (
                <>
                  <span className="text-sm">
                    {setup.name}
                  </span>

                  <div className="flex gap-2">
                    <SmallButton
                      onClick={() => {
                        setEditingId(
                          setup.id,
                        );
                        setEditName(
                          setup.name,
                        );
                      }}
                    >
                      Edit
                    </SmallButton>

                    <SmallButton
                      danger
                      onClick={() =>
                        onDelete(setup)
                      }
                    >
                      Delete
                    </SmallButton>
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </ConfigCard>
  );
}

/* ═══════════════════════════════
   SESSIONS
   ═══════════════════════════════ */

function SessionSection({
  sessions,
  onCreate,
  onUpdate,
  onDelete,
}: {
  sessions: Session[];
  onCreate: (
    name: string,
    startTime: string,
    endTime: string,
  ) => Promise<void>;
  onUpdate: (
    session: Session,
    name: string,
    startTime: string,
    endTime: string,
  ) => Promise<void>;
  onDelete: (
    session: Session,
  ) => Promise<void>;
}) {
  const [name, setName] = useState("");

  const [startTime, setStartTime] =
    useState("09:00");

  const [endTime, setEndTime] =
    useState("17:00");

  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [editName, setEditName] =
    useState("");

  const [editStartTime, setEditStartTime] =
    useState("");

  const [editEndTime, setEditEndTime] =
    useState("");

  async function submit() {
    const value = name.trim();

    if (!value) return;

    await onCreate(
      value,
      startTime,
      endTime,
    );

    setName("");
  }

  return (
    <ConfigCard
      title="Trading Sessions"
      description="Define the market sessions you trade."
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_140px_140px_auto]">
        <input
          value={name}
          onChange={(event) =>
            setName(event.target.value)
          }
          placeholder="e.g. London"
          className={inputClass}
        />

        <input
          type="time"
          value={startTime}
          onChange={(event) =>
            setStartTime(event.target.value)
          }
          className={inputClass}
        />

        <input
          type="time"
          value={endTime}
          onChange={(event) =>
            setEndTime(event.target.value)
          }
          className={inputClass}
        />

        <button
          type="button"
          onClick={submit}
          className={buttonClass}
        >
          Add
        </button>
      </div>

      <div className="mt-4 space-y-2">
        {sessions.length === 0 ? (
          <EmptyText>
            No sessions created yet.
          </EmptyText>
        ) : (
          sessions.map((session) => (
            <div
              key={session.id}
              className="rounded-lg border border-border bg-surface-elevated px-4 py-3"
            >
              {editingId === session.id ? (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_140px_140px_auto]">
                  <input
                    value={editName}
                    onChange={(event) =>
                      setEditName(
                        event.target.value,
                      )
                    }
                    className={inputClass}
                  />

                  <input
                    type="time"
                    value={editStartTime}
                    onChange={(event) =>
                      setEditStartTime(
                        event.target.value,
                      )
                    }
                    className={inputClass}
                  />

                  <input
                    type="time"
                    value={editEndTime}
                    onChange={(event) =>
                      setEditEndTime(
                        event.target.value,
                      )
                    }
                    className={inputClass}
                  />

                  <div className="flex gap-2">
                    <SmallButton
                      onClick={async () => {
                        if (
                          !editName.trim()
                        ) {
                          return;
                        }

                        await onUpdate(
                          session,
                          editName.trim(),
                          editStartTime,
                          editEndTime,
                        );

                        setEditingId(null);
                      }}
                    >
                      Save
                    </SmallButton>

                    <SmallButton
                      onClick={() =>
                        setEditingId(null)
                      }
                    >
                      Cancel
                    </SmallButton>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium">
                      {session.name}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {session.startTime} –{" "}
                      {session.endTime}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <SmallButton
                      onClick={() => {
                        setEditingId(
                          session.id,
                        );

                        setEditName(
                          session.name,
                        );

                        setEditStartTime(
                          session.startTime,
                        );

                        setEditEndTime(
                          session.endTime,
                        );
                      }}
                    >
                      Edit
                    </SmallButton>

                    <SmallButton
                      danger
                      onClick={() =>
                        onDelete(session)
                      }
                    >
                      Delete
                    </SmallButton>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </ConfigCard>
  );
}

/* ═══════════════════════════════
   PSYCHOLOGY
   ═══════════════════════════════ */

function PsychologySection({
  psychologies,
  onCreate,
  onUpdate,
  onDelete,
}: {
  psychologies: Psychology[];
  onCreate: (
    name: string,
    type: PsychologyType,
  ) => Promise<void>;
  onUpdate: (
    psychology: Psychology,
    name: string,
    type: PsychologyType,
  ) => Promise<void>;
  onDelete: (
    psychology: Psychology,
  ) => Promise<void>;
}) {
  const [name, setName] = useState("");

  const [type, setType] =
    useState<PsychologyType>("MOOD");

  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [editName, setEditName] =
    useState("");

  const [editType, setEditType] =
    useState<PsychologyType>("MOOD");

  async function submit() {
    const value = name.trim();

    if (!value) return;

    await onCreate(value, type);

    setName("");
  }

  return (
    <ConfigCard
      title="Psychology"
      description="Define the mental states you want to track."
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_180px_auto]">
        <input
          value={name}
          onChange={(event) =>
            setName(event.target.value)
          }
          placeholder="e.g. Calm"
          className={inputClass}
        />

        <PsychologyTypeSelect
          value={type}
          onChange={setType}
        />

        <button
          type="button"
          onClick={submit}
          className={buttonClass}
        >
          Add
        </button>
      </div>

      <div className="mt-4 space-y-2">
        {psychologies.length === 0 ? (
          <EmptyText>
            No psychology options created yet.
          </EmptyText>
        ) : (
          psychologies.map((psychology) => (
            <div
              key={psychology.id}
              className="rounded-lg border border-border bg-surface-elevated px-4 py-3"
            >
              {editingId === psychology.id ? (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_180px_auto]">
                  <input
                    value={editName}
                    onChange={(event) =>
                      setEditName(
                        event.target.value,
                      )
                    }
                    className={inputClass}
                  />

                  <PsychologyTypeSelect
                    value={editType}
                    onChange={setEditType}
                  />

                  <div className="flex gap-2">
                    <SmallButton
                      onClick={async () => {
                        if (
                          !editName.trim()
                        ) {
                          return;
                        }

                        await onUpdate(
                          psychology,
                          editName.trim(),
                          editType,
                        );

                        setEditingId(null);
                      }}
                    >
                      Save
                    </SmallButton>

                    <SmallButton
                      onClick={() =>
                        setEditingId(null)
                      }
                    >
                      Cancel
                    </SmallButton>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium">
                      {psychology.name}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatPsychologyType(
                        psychology.type,
                      )}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <SmallButton
                      onClick={() => {
                        setEditingId(
                          psychology.id,
                        );

                        setEditName(
                          psychology.name,
                        );

                        setEditType(
                          psychology.type,
                        );
                      }}
                    >
                      Edit
                    </SmallButton>

                    <SmallButton
                      danger
                      onClick={() =>
                        onDelete(
                          psychology,
                        )
                      }
                    >
                      Delete
                    </SmallButton>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </ConfigCard>
  );
}

/* ═══════════════════════════════
   TAGS
   ═══════════════════════════════ */

function TagSection({
  tags,
  onCreate,
  onUpdate,
  onDelete,
}: {
  tags: Tag[];
  onCreate: (
    name: string,
  ) => Promise<void>;
  onUpdate: (
    tag: Tag,
    name: string,
  ) => Promise<void>;
  onDelete: (
    tag: Tag,
  ) => Promise<void>;
}) {
  const [name, setName] = useState("");

  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [editName, setEditName] =
    useState("");

  async function submit() {
    const value = name.trim();

    if (!value) return;

    await onCreate(value);

    setName("");
  }

  return (
    <ConfigCard
      title="Trade Tags"
      description="Create reusable tags to organize and filter your trades."
    >
      <div className="flex gap-3">
        <input
          value={name}
          onChange={(event) =>
            setName(event.target.value)
          }
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              submit();
            }
          }}
          placeholder="e.g. A+ Setup"
          className={inputClass}
        />

        <button
          type="button"
          onClick={submit}
          className={buttonClass}
        >
          Add
        </button>
      </div>

      <div className="mt-4 space-y-2">
        {tags.length === 0 ? (
          <EmptyText>
            No tags created yet.
          </EmptyText>
        ) : (
          tags.map((tag) => (
            <div
              key={tag.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface-elevated px-4 py-3"
            >
              {editingId === tag.id ? (
                <>
                  <input
                    value={editName}
                    onChange={(event) =>
                      setEditName(
                        event.target.value,
                      )
                    }
                    onKeyDown={(event) => {
                      if (
                        event.key ===
                        "Enter"
                      ) {
                        const value =
                          editName.trim();

                        if (!value) return;

                        onUpdate(
                          tag,
                          value,
                        ).then(() => {
                          setEditingId(null);
                        });
                      }

                      if (
                        event.key ===
                        "Escape"
                      ) {
                        setEditingId(null);
                      }
                    }}
                    className={inputClass}
                    autoFocus
                  />

                  <div className="flex gap-2">
                    <SmallButton
                      onClick={async () => {
                        const value =
                          editName.trim();

                        if (!value) return;

                        await onUpdate(
                          tag,
                          value,
                        );

                        setEditingId(null);
                      }}
                    >
                      Save
                    </SmallButton>

                    <SmallButton
                      onClick={() =>
                        setEditingId(null)
                      }
                    >
                      Cancel
                    </SmallButton>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="inline-flex rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-medium text-primary-light">
                      {tag.name}
                    </span>
                  </div>

                  <div className="flex shrink-0 gap-2">
                    <SmallButton
                      onClick={() => {
                        setEditingId(
                          tag.id,
                        );

                        setEditName(
                          tag.name,
                        );
                      }}
                    >
                      Edit
                    </SmallButton>

                    <SmallButton
                      danger
                      onClick={() =>
                        onDelete(tag)
                      }
                    >
                      Delete
                    </SmallButton>
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </ConfigCard>
  );
}

/* ═══════════════════════════════
   PSYCHOLOGY TYPE SELECT
   ═══════════════════════════════ */

function PsychologyTypeSelect({
  value,
  onChange,
}: {
  value: PsychologyType;
  onChange: (
    value: PsychologyType,
  ) => void;
}) {
  return (
    <select
      value={value}
      onChange={(event) =>
        onChange(
          event.target
            .value as PsychologyType,
        )
      }
      className={inputClass}
    >
      <option value="MOOD">
        Mood
      </option>

      <option value="EMOTION">
        Emotion
      </option>

      <option value="STATE">
        State
      </option>
    </select>
  );
}

/* ═══════════════════════════════
   CONFIG CARD
   ═══════════════════════════════ */

function ConfigCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-border bg-surface">
      <div className="border-b border-border px-5 py-4">
        <h2 className="font-semibold">
          {title}
        </h2>

        <p className="mt-1 text-xs text-muted-foreground">
          {description}
        </p>
      </div>

      <div className="p-5">
        {children}
      </div>
    </section>
  );
}

/* ═══════════════════════════════
   EMPTY STATE
   ═══════════════════════════════ */

function EmptyText({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
      {children}
    </div>
  );
}

/* ═══════════════════════════════
   SMALL BUTTON
   ═══════════════════════════════ */

function SmallButton({
  children,
  onClick,
  danger = false,
}: {
  children: React.ReactNode;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg border px-3 py-2 text-xs transition ${
        danger
          ? "border-loss/30 text-loss hover:bg-loss/10"
          : "border-border hover:bg-surface"
      }`}
    >
      {children}
    </button>
  );
}

/* ═══════════════════════════════
   SHARED CLASSES
   ═══════════════════════════════ */

const inputClass =
  "w-full rounded-lg border border-border bg-surface-elevated px-3 py-2.5 text-sm outline-none transition placeholder:text-muted-foreground focus:border-primary";

const buttonClass =
  "rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition hover:bg-primary-light";

/* ═══════════════════════════════
   PSYCHOLOGY LABEL
   ═══════════════════════════════ */

function formatPsychologyType(
  type: PsychologyType,
) {
  switch (type) {
    case "MOOD":
      return "Mood";

    case "EMOTION":
      return "Emotion";

    case "STATE":
      return "State";
  }
}