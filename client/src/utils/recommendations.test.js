
import { describe, expect, it } from "vitest";

import {
  getReadingPreferences,
  filterExistingBooks,
} from "./recommendations";

describe("Reading preferences", () => {
  it("weights finished books more heavily than TBR books", () => {
    const books = [
      {
        title: "Watchers",
        author: "Dean Koontz",
        genre: "Thriller",
        reading_status: "finished",
      },
      {
        title: "Intensity",
        author: "Dean Koontz",
        genre: "Thriller",
        reading_status: "finished",
      },
      {
        title: "Fourth Wing",
        author: "Rebecca Yarros",
        genre: "Fantasy",
        reading_status: "tbr",
      },
    ];

    const result = getReadingPreferences(books);

    expect(result.authors[0]).toEqual({
      name: "dean koontz",
      score: 6,
    });

    expect(result.genres[0]).toEqual({
      name: "thriller",
      score: 6,
    });
  });

  it("handles an empty library", () => {
    expect(getReadingPreferences([])).toEqual({
      authors: [],
      genres: [],
    });
  });
});

describe("Recommendation filtering", () => {
  it("excludes saved books and duplicate suggestions", () => {
    const library = [
      {
        title: "The Lorax",
        author: "Dr. Seuss",
      },
    ];

    const candidates = [
      {
        title: "the lorax",
        author: "DR. SEUSS",
      },
      {
        title: "Green Eggs and Ham",
        author: "Dr. Seuss",
      },
      {
        title: "Green Eggs and Ham",
        author: "Dr. Seuss",
      },
    ];

    const result = filterExistingBooks(candidates, library);

    expect(result).toHaveLength(1);
    expect(result[0].title).toBe("Green Eggs and Ham");
  });

  it("ignores candidates without a title or author", () => {
    const candidates = [
      { title: "Untitled", author: "" },
      { title: "", author: "Someone" },
    ];

    expect(filterExistingBooks(candidates, [])).toEqual([]);
  });
});
