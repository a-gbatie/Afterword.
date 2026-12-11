import { Bookmark, BookOpen, CircleCheck, Check } from "lucide-react";

const readingStatuses = [
  {
    value: "tbr",
    label: "To Be Read",
    description: "Planning to read",
    Icon: Bookmark,
  },
  {
    value: "reading",
    label: "Currently Reading",
    description: "Journal as you go",
    Icon: BookOpen,
  },
  {
    value: "finished",
    label: "Finished",
    description: "Add to bookshelf",
    Icon: CircleCheck,
  },
];

function BookFormFields({ formData, handleChange }) {
  return (
    <div className="book-form-layout">
      <div className="book-form-main">
        <fieldset className="reading-status-fieldset">
          <legend>Reading Status</legend>

          <div className="reading-status-options">
            {readingStatuses.map((status) => {
              const selected = formData.reading_status === status.value;
              const StatusIcon = status.Icon;

              return (
                <label
                  key={status.value}
                  className={`reading-status-card ${selected ? "is-selected" : ""}`}
                >
                  <input
                    type="radio"
                    name="reading_status"
                    value={status.value}
                    checked={selected}
                    onChange={handleChange}
                  />

                  <div className="reading-status-card-top">
                    <StatusIcon
                      size={21}
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />

                    {selected && (
                      <span className="reading-status-check">
                        <Check size={13} strokeWidth={2.5} aria-hidden="true" />
                      </span>
                    )}
                  </div>

                  <span className="reading-status-title">{status.label}</span>

                  <span className="reading-status-description">
                    {status.description}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <h2 className="book-form-section-title">Book Details</h2>

        <div className="book-fields-grid">
          <div className="book-field">
            <label htmlFor="title">Title *</label>
            <input
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              maxLength={255}
              required
            />
          </div>

          <div className="book-field">
            <label htmlFor="author">Author</label>
            <input
              id="author"
              name="author"
              value={formData.author}
              onChange={handleChange}
              maxLength={255}
            />
          </div>

          <div className="book-field book-field-full">
            <label htmlFor="cover_url">Paste Cover Image URL</label>
            <input
              id="cover_url"
              name="cover_url"
              type="url"
              placeholder="https://example.com/book-cover.jpg"
              value={formData.cover_url}
              onChange={handleChange}
            />
            <p className="book-field-help">
              Paste a direct image URL to display a book cover.
            </p>
          </div>

          <div className="book-field">
            <label htmlFor="genre">Genre</label>
            <input
              id="genre"
              name="genre"
              value={formData.genre}
              onChange={handleChange}
              maxLength={100}
            />
          </div>

          <div className="book-field">
            <label htmlFor="rating">Rating</label>
            <select
              id="rating"
              name="rating"
              value={formData.rating}
              onChange={handleChange}
            >
              <option value="">Not rated</option>
              {[1, 2, 3, 4, 5].map((rating) => (
                <option key={rating} value={rating}>
                  {rating} star{rating > 1 ? "s" : ""}
                </option>
              ))}
            </select>
          </div>

          {formData.reading_status === "finished" && (
            <div className="book-field">
              <label htmlFor="date_finished">Date Finished</label>
              <input
                id="date_finished"
                name="date_finished"
                type="date"
                value={formData.date_finished}
                onChange={handleChange}
                required
              />
            </div>
          )}

          <div className="book-field">
            <span className="book-field-label">Spine Color</span>

            <div
              className="spine-color-options"
              role="group"
              aria-label="Spine Color"
            >
              {[
                { name: "Terracotta", value: "#97644D" },
                { name: "Sage", value: "#718578" },
                { name: "Dusty Blue", value: "#637B8A" },
              ].map((color) => {
                const selected =
                  formData.spine_color.toLowerCase() ===
                  color.value.toLowerCase();

                return (
                  <label
                    key={color.value}
                    className={`spine-color-option ${selected ? "is-selected" : ""}`}
                    title={color.name}
                  >
                    <input
                      type="radio"
                      name="spine_color"
                      value={color.value}
                      checked={selected}
                      onChange={handleChange}
                    />

                    <span
                      className="spine-color-swatch"
                      style={{ backgroundColor: color.value }}
                    />

                    <span className="spine-color-name">{color.name}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <aside className="book-form-preview">
        <h2>Cover Preview</h2>

        <div className="book-cover-preview">
          {formData.cover_url.trim() ? (
            <img
              src={formData.cover_url.trim()}
              alt={`Preview of ${formData.title || "book"} cover`}
            />
          ) : (
            <div
              className="book-cover-fallback"
              style={{ backgroundColor: formData.spine_color }}
            >
              <span>{formData.title || "Your Book"}</span>
              <small>{formData.author || "Author"}</small>
            </div>
          )}
        </div>

        <p className="book-preview-caption">
          Your book cover will appear here.
        </p>

        <p className="book-preview-note">
          In a future update, Afterword will generate book spines inspired by
          your selected cover.
        </p>
      </aside>
    </div>
  );
}

export default BookFormFields;
