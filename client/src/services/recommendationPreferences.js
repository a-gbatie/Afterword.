import { normalizeText } from "../utils/recommendations";

const PAUSE_DAYS = 30;
const UPDATE_EVENT = "afterword:recommendations-updated";

function storageKey(userId) {
  if (userId == null) {
    throw new Error("A signed-in user is required.");
  }

  return `afterword:recommendations:${userId}`;
}

function emptyPreferences() {
  return {
    dismissedWorkIds: [],
    pausedAuthors: [],
    pausedGenres: [],
    feedback: [],
  };
}

export function getRecommendationPreferences(userId) {
  if (userId == null) return emptyPreferences();

  try {
    const saved = JSON.parse(
      localStorage.getItem(storageKey(userId)) || "null",
    );

    if (!saved || typeof saved !== "object") {
      return emptyPreferences();
    }

    const now = Date.now();

    return {
      dismissedWorkIds: Array.isArray(saved.dismissedWorkIds)
        ? saved.dismissedWorkIds
        : [],
      pausedAuthors: Array.isArray(saved.pausedAuthors)
        ? saved.pausedAuthors.filter((item) => item.until > now)
        : [],
      pausedGenres: Array.isArray(saved.pausedGenres)
        ? saved.pausedGenres.filter((item) => item.until > now)
        : [],
      feedback: Array.isArray(saved.feedback) ? saved.feedback : [],
    };
  } catch {
    return emptyPreferences();
  }
}

export function saveRecommendationFeedback(
  userId,
  { workId, title, author, genre, reason, comments },
) {
  const preferences = getRecommendationPreferences(userId);
  const now = Date.now();
  const pauseUntil = now + PAUSE_DAYS * 24 * 60 * 60 * 1000;

  if (!preferences.dismissedWorkIds.includes(workId)) {
    preferences.dismissedWorkIds.push(workId);
  }

  if (reason === "author_break" && normalizeText(author)) {
    const name = normalizeText(author);

    preferences.pausedAuthors = preferences.pausedAuthors.filter(
      (item) => item.name !== name,
    );

    preferences.pausedAuthors.push({
      name,
      until: pauseUntil,
    });
  }

  if (reason === "genre_break" && normalizeText(genre)) {
    const name = normalizeText(genre);

    preferences.pausedGenres = preferences.pausedGenres.filter(
      (item) => item.name !== name,
    );

    preferences.pausedGenres.push({
      name,
      until: pauseUntil,
    });
  }

  preferences.feedback.push({
    workId,
    title,
    author,
    genre,
    reason,
    comments: comments.trim(),
    createdAt: new Date(now).toISOString(),
  });

  localStorage.setItem(storageKey(userId), JSON.stringify(preferences));

  window.dispatchEvent(new Event(UPDATE_EVENT));

  return preferences;
}

export function undoRecommendationDismissal(userId, workId) {
  const preferences = getRecommendationPreferences(userId);
  const now = Date.now();
  const pauseDuration = PAUSE_DAYS * 24 * 60 * 60 * 1000;

  preferences.dismissedWorkIds = preferences.dismissedWorkIds.filter(
    (id) => id !== workId,
  );

  preferences.feedback = preferences.feedback.filter(
    (entry) => entry.workId !== workId,
  );
  const authors = new Map();
  const genres = new Map();

  for (const entry of preferences.feedback) {
    const created = Date.parse(entry.createdAt);
    if (!Number.isFinite(created)) continue;

    const until = created + pauseDuration;
    if (until <= now) continue;

    if (entry.reason === "author_break") {
      const name = normalizeText(entry.author);
      if (name) {
        authors.set(name, Math.max(authors.get(name) ?? 0, until));
      }
    }

    if (entry.reason === "genre_break") {
      const name = normalizeText(entry.genre);
      if (name) {
        genres.set(name, Math.max(genres.get(name) ?? 0, until));
      }
    }
  }

  preferences.pausedAuthors = [...authors].map(([name, until]) => ({
    name,
    until,
  }));

  preferences.pausedGenres = [...genres].map(([name, until]) => ({
    name,
    until,
  }));

  localStorage.setItem(storageKey(userId), JSON.stringify(preferences));

  window.dispatchEvent(new Event(UPDATE_EVENT));
}

export const RECOMMENDATION_UPDATE_EVENT = UPDATE_EVENT;
