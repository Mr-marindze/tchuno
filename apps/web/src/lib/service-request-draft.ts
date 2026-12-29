export type PendingServiceRequestDraft = {
  categorySlug: string;
  title: string;
  description: string;
  location: string;
};

type StoredServiceRequestDraft = PendingServiceRequestDraft & {
  createdAt: string;
};

const PENDING_DRAFT_KEY = "tchuno_pending_service_request_v1";
const PENDING_DRAFT_MAX_AGE_MS = 30 * 60 * 1000;

function getSessionStorage(): Storage | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export function savePendingServiceRequestDraft(
  draft: PendingServiceRequestDraft,
): void {
  const storage = getSessionStorage();
  if (!storage) {
    return;
  }

  const payload: StoredServiceRequestDraft = {
    categorySlug: draft.categorySlug.trim().slice(0, 120),
    title: draft.title.trim().slice(0, 140),
    description: draft.description.trim().slice(0, 2000),
    location: draft.location.trim().slice(0, 240),
    createdAt: new Date().toISOString(),
  };

  if (
    !payload.categorySlug ||
    payload.title.length < 3 ||
    payload.description.length < 10
  ) {
    return;
  }

  try {
    storage.setItem(PENDING_DRAFT_KEY, JSON.stringify(payload));
  } catch {
    // A storage failure should not block the regular request flow.
  }
}

export function consumePendingServiceRequestDraft(): PendingServiceRequestDraft | null {
  const storage = getSessionStorage();
  if (!storage) {
    return null;
  }

  let raw: string | null;
  try {
    raw = storage.getItem(PENDING_DRAFT_KEY);
    storage.removeItem(PENDING_DRAFT_KEY);
  } catch {
    return null;
  }

  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<StoredServiceRequestDraft>;
    const createdAt = new Date(parsed.createdAt ?? "").getTime();
    const age = Date.now() - createdAt;
    if (
      !Number.isFinite(createdAt) ||
      age < 0 ||
      age > PENDING_DRAFT_MAX_AGE_MS ||
      typeof parsed.categorySlug !== "string" ||
      typeof parsed.title !== "string" ||
      typeof parsed.description !== "string" ||
      typeof parsed.location !== "string"
    ) {
      return null;
    }

    const draft = {
      categorySlug: parsed.categorySlug.trim().slice(0, 120),
      title: parsed.title.trim().slice(0, 140),
      description: parsed.description.trim().slice(0, 2000),
      location: parsed.location.trim().slice(0, 240),
    };

    if (
      !draft.categorySlug ||
      draft.title.length < 3 ||
      draft.description.length < 10
    ) {
      return null;
    }

    return draft;
  } catch {
    return null;
  }
}
