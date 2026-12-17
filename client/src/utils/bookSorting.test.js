
import { describe, expect, it } from "vitest";
import { sortBooks } from "./bookSorting";

const books = [
  {
    id: 1,
    title: "The Lorax",
    author: "Dr. Seuss",
    genre: "Children's Literature",
    date_finished: "2026-12-10",
    spine_color: "#97644D",
  },
  {
    id: 2,
    title: "Charlotte's Web",
    author: "E. B. White",
    genre: "Fantasy",
    date_finished: "2026-12-15",
    spine_color: "#718578",
  },
  {
    id: 3,
    title: "The Giving Tree",
    author: "Shel Silverstein",
    genre: "Children's Literature",
    date_finished: "2026-12-12",
    spine_color: "#637B8A",
  },
];

describe("Bookshelf sorting", () => {
  it("sorts books alphabetically by title", () => {
    const result = sortBooks(books, "title");

    expect(result.map((book) => book.id)).toEqual([2, 3, 1]);
  });

  it("sorts books alphabetically by author", () => {
    const result = sortBooks(books, "author");

    expect(result.map((book) => book.id)).toEqual([1, 2, 3]);
  });

  it("sorts recently finished books first", () => {
    const result = sortBooks(books, "date_finished");

    expect(result.map((book) => book.id)).toEqual([2, 3, 1]);
  });

  it("sorts books by genre, then title", () => {
    const result = sortBooks(books, "genre");

    expect(result.map((book) => book.id)).toEqual([3, 1, 2]);
  });

  it("sorts books by spine color hue", () => {
    const result = sortBooks(books, "color");

    // Terracotta → sage → blue
    expect(result.map((book) => book.id)).toEqual([1, 2, 3]);
  });

  it("handles missing or invalid spine colors", () => {
    const result = sortBooks(
      [
        { id: 1, title: "Unknown", spine_color: null },
        { id: 2, title: "Colored", spine_color: "#97644D" },
        { id: 3, title: "Invalid", spine_color: "not-a-color" },
      ],
      "color"
    );

    expect(result.map((book) => book.id)).toEqual([2, 3, 1]);
  });

  it("does not mutate the original books array", () => {
    const originalOrder = books.map((book) => book.id);

    sortBooks(books, "title");

    expect(books.map((book) => book.id)).toEqual(originalOrder);
  });

  it("handles an empty bookshelf", () => {
    expect(sortBooks([], "title")).toEqual([]);
  });
});
