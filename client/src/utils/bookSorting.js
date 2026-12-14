
const normalize = (value) =>
  typeof value === "string"
    ? value.trim().toLowerCase()
    : "";

const compareText = (a, b) =>
  normalize(a).localeCompare(normalize(b));

function getColorHue(hex) {
  if (typeof hex !== "string") return 999;

  const match = hex.trim().match(/^#([0-9a-f]{6})$/i);
  if (!match) return 999;

  const value = match[1];

  const r = parseInt(value.slice(0, 2), 16) / 255;
  const g = parseInt(value.slice(2, 4), 16) / 255;
  const b = parseInt(value.slice(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const difference = max - min;

  if (difference === 0) return 999;

  let hue;

  if (max === r) {
    hue = ((g - b) / difference) % 6;
  } else if (max === g) {
    hue = (b - r) / difference + 2;
  } else {
    hue = (r - g) / difference + 4;
  }

  return (hue * 60 + 360) % 360;
}

export function sortBooks(books = [], sortBy = "title") {
  return [...books].sort((a, b) => {
    switch (sortBy) {
      case "author":
        return (
          compareText(a.author, b.author) ||
          compareText(a.title, b.title)
        );

      case "date_finished": {
        const aDate = a.date_finished ?? "";
        const bDate = b.date_finished ?? "";

        return (
          bDate.localeCompare(aDate) ||
          compareText(a.title, b.title)
        );
      }

      case "genre":
        return (
          compareText(a.genre, b.genre) ||
          compareText(a.title, b.title)
        );

      case "color":
        return (
          getColorHue(a.spine_color) -
            getColorHue(b.spine_color) ||
          compareText(a.title, b.title)
        );

      case "title":
      default:
        return compareText(a.title, b.title);
    }
  });
}
