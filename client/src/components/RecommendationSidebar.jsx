import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, RefreshCw, Sparkles } from "lucide-react";

import {
  filterExistingBooks,
  getReadingPreferences,
  normalizeText,
} from "../utils/recommendations";

import {
  searchBooksByAuthor,
  searchBooksByGenre,
  getTrendingBooks,
} from "../services/openLibraryApi";

import { useAuth } from "../hooks/useAuth";

import {
  getRecommendationPreferences,
  RECOMMENDATION_UPDATE_EVENT,
} from "../services/recommendationPreferences";

import "../styles/recommendations.css";

const MAX_RECOMMENDATIONS = 3;

const searchCache = new Map();

async function getCachedResults(type, value) {
  const key = `${type}:${normalizeText(value)}`;

  if (!searchCache.has(key)) {
    const request = (
      type === "author" ? searchBooksByAuthor(value) : searchBooksByGenre(value)
    ).catch((error) => {
      searchCache.delete(key);
      throw error;
    });

    searchCache.set(key, request);
  }

  return searchCache.get(key);
}

function RecommendationSidebar({ books = [] }) {
  const { user } = useAuth();

  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [refreshCount, setRefreshCount] = useState(0);

  const [savedPreferences, setSavedPreferences] = useState(() =>
    getRecommendationPreferences(user?.id),
  );

  const preferences = useMemo(() => getReadingPreferences(books), [books]);

  const pausedAuthors = useMemo(
    () => savedPreferences.pausedAuthors.map((item) => item.name),
    [savedPreferences],
  );

  const pausedGenres = savedPreferences.pausedGenres.map((item) => item.name);

  const favoriteAuthor =
    preferences.authors.find((item) => !pausedAuthors.includes(item.name))
      ?.name ?? "";

  const favoriteGenre =
    preferences.genres.find((item) => !pausedGenres.includes(item.name))
      ?.name ?? "";

  const [recommendationsEnabled, setRecommendationsEnabled] = useState(() => {
    if (!user?.id) return false;

    return (
      localStorage.getItem(`afterword:recommendations-enabled:${user.id}`) ===
      "true"
    );
  });

  function handleRecommendationToggle(e) {
    const enabled = e.target.checked;

    setRecommendationsEnabled(enabled);

    localStorage.setItem(
      `afterword:recommendations-enabled:${user.id}`,
      String(enabled),
    );
  }

  useEffect(() => {
    function reloadPreferences() {
      setSavedPreferences(getRecommendationPreferences(user?.id));
    }

    reloadPreferences();

    window.addEventListener(RECOMMENDATION_UPDATE_EVENT, reloadPreferences);

    window.addEventListener("storage", reloadPreferences);

    return () => {
      window.removeEventListener(
        RECOMMENDATION_UPDATE_EVENT,
        reloadPreferences,
      );

      window.removeEventListener("storage", reloadPreferences);
    };
  }, [user?.id]);

  useEffect(() => {
    let active = true;

    async function loadRecommendations() {
      setLoading(true);
      setError("");

      if (!recommendationsEnabled) {
        try {
          const trending = await getTrendingBooks();

          if (!active) return;

          const available = filterExistingBooks(trending, books).filter(
            (book) => {
              const workId = book.id?.replace("/works/", "");

              return !savedPreferences.dismissedWorkIds.includes(workId);
            },
          );

          const start = available.length
            ? (refreshCount * MAX_RECOMMENDATIONS) % available.length
            : 0;

          const rotated = [
            ...available.slice(start),
            ...available.slice(0, start),
          ];

          setRecommendations(rotated.slice(0, MAX_RECOMMENDATIONS));
        } catch {
          if (!active) return;

          setRecommendations([]);
          setError("Could not load recommended books. Please try again.");
        } finally {
          if (active) setLoading(false);
        }

        return;
      }

      if (!favoriteAuthor && !favoriteGenre) {
        setRecommendations([]);
        setLoading(false);
        return;
      }

      const searches = [];

      if (favoriteAuthor) {
        searches.push({
          type: "author",
          value: favoriteAuthor,
        });
      }

      if (favoriteGenre) {
        searches.push({
          type: "genre",
          value: favoriteGenre,
        });
      }

      const results = await Promise.allSettled(
        searches.map(({ type, value }) => getCachedResults(type, value)),
      );

      if (!active) return;

      const candidates = [];

      results.forEach((result, index) => {
        if (result.status !== "fulfilled") return;

        const search = searches[index];

        result.value.forEach((book) => {
          candidates.push({
            ...book,
            reason:
              search.type === "author"
                ? `Because you've been reading ${search.value}.`
                : `Inspired by your interest in ${search.value}.`,
            source: search.type,
          });
        });
      });

      const filtered = filterExistingBooks(candidates, books).filter(
        (candidate) => {
          const workId = candidate.id?.replace("/works/", "");
          const author = normalizeText(candidate.author);

          return (
            !savedPreferences.dismissedWorkIds.includes(workId) &&
            !pausedAuthors.includes(author)
          );
        },
      );

      const authorMatches = filtered.filter((book) => book.source === "author");

      const genreMatches = filtered.filter((book) => book.source === "genre");

      const selected = [];

      if (authorMatches.length) {
        selected.push(authorMatches[0]);
      }

      if (genreMatches.length) {
        selected.push(genreMatches[0]);
      }

      for (const book of filtered) {
        if (selected.length >= MAX_RECOMMENDATIONS) break;

        if (!selected.some((item) => item.id === book.id)) {
          selected.push(book);
        }
      }

      setRecommendations(selected.slice(0, MAX_RECOMMENDATIONS));

      if (results.every((result) => result.status === "rejected")) {
        setError("Recommendations are unavailable right now.");
      }

      setLoading(false);
    }

    loadRecommendations();

    return () => {
      active = false;
    };
  }, [
    books,
    favoriteAuthor,
    favoriteGenre,
    refreshCount,
    savedPreferences,
    pausedAuthors,
    recommendationsEnabled,
  ]);

  function handleRefresh() {
    if (favoriteAuthor) {
      searchCache.delete(`author:${normalizeText(favoriteAuthor)}`);
    }

    if (favoriteGenre) {
      searchCache.delete(`genre:${normalizeText(favoriteGenre)}`);
    }

    setRefreshCount((count) => count + 1);
  }

  return (
    <aside className="recommendation-sidebar">
      <div className="recommendation-heading">
        <div className="recommendation-heading-title">
          <Sparkles size={20} aria-hidden="true" />
          <h2>For Your Next Chapter</h2>
        </div>

        <button
          type="button"
          className="recommendation-refresh"
          onClick={handleRefresh}
          disabled={loading}
          aria-label="Refresh book recommendations"
          title="Refresh recommendations"
        >
          <RefreshCw size={17} aria-hidden="true" />
        </button>
      </div>

      <p className="recommendation-description">
        {recommendationsEnabled
          ? "Books inspired by your reading history."
          : "Discover books trending with readers."}
      </p>

      <div className="recommendation-preferences">
        <label className="recommendation-toggle-label">
          <input
            type="checkbox"
            checked={recommendationsEnabled}
            onChange={handleRecommendationToggle}
            disabled={!user?.id}
          />
          <span>Personalize my recommendations</span>
        </label>

        <details className="recommendation-help">
          <summary aria-label="How recommendations work">?</summary>
          <p>
            Afterword uses your saved books, authors, genres, and reading
            statuses to suggest new books. It never reads your private journal
            entries. Book search terms are sent to Open Library. No AI is used
            for these recommendations.
          </p>
        </details>
      </div>
      {!recommendationsEnabled && !favoriteAuthor && !favoriteGenre ? (
        <p className="recommendation-message">
          Turn on recommendations to discover books inspired by your library.
        </p>
      ) : loading ? (
        <p className="recommendation-message" role="status">
          Finding your next read...
        </p>
      ) : error ? (
        <p className="recommendation-message" role="alert">
          {error}
        </p>
      ) : recommendations.length === 0 ? (
        <p className="recommendation-message">
          {recommendationsEnabled
            ? "We couldn't find a strong match yet."
            : "No books available right now. Try refreshing."}
        </p>
      ) : (
        <div className="recommendation-list">
          {recommendations.map((book) => {
            const workId = book.id?.replace("/works/", "");

            if (!/^OL\d+W$/.test(workId ?? "")) return null;

            return (
              <Link
                key={book.id}
                to={`/books/discover/${workId}`}
                state={{
                  author: book.author,
                  cover_url: book.cover_url,
                }}
                className="recommendation-card recommendation-card-link"
              >
                <div className="recommendation-cover">
                  {book.cover_url ? (
                    <img
                      src={book.cover_url}
                      alt={`Cover of ${book.title}`}
                      loading="lazy"
                    />
                  ) : (
                    <BookOpen size={28} aria-hidden="true" />
                  )}
                </div>

                <div className="recommendation-details">
                  <h3>{book.title}</h3>
                  <p className="recommendation-author">{book.author}</p>
                  <p className="recommendation-reason">{book.reason}</p>
                  <span className="recommendation-view">
                    View book details →
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <p className="recommendation-privacy">
        Based on book details only. Your journal stays private.
      </p>
    </aside>
  );
}

export default RecommendationSidebar;
