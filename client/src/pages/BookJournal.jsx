import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import {
  getBook,
  getSections,
  createSection,
  updateSection,
  deleteSection,
  reorderSections,
} from '../services/api';

import '../styles/journal.css';

function BookJournal() {
  const { bookId } = useParams();

  const [book, setBook] = useState(null);
  const [sections, setSections] = useState([]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editBody, setEditBody] = useState('');
  const [updating, setUpdating] = useState(false);
  const [reordering, setReordering] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadJournal() {
      try {
        const [bookData, sectionData] = await Promise.all([
          getBook(bookId),
          getSections(bookId),
        ]);

        if (active) {
          setBook(bookData);
          setSections(sectionData);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadJournal();

    return () => {
      active = false;
    };
  }, [bookId]);

  async function handleAddSection(e) {
    e.preventDefault();

    if (!title.trim()) {
      setError('Please enter a section title.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const newSection = await createSection(bookId, {
        title: title.trim(),
        body,
      });

      setSections((previous) => [...previous, newSection]);
      setTitle('');
      setBody('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function startEditing(section) {
    setEditingId(section.id);
    setEditTitle(section.title);
    setEditBody(section.body);
    setError('');
  }

  function cancelEditing() {
    setEditingId(null);
    setEditTitle('');
    setEditBody('');
  }

  async function handleSaveSection(sectionId) {
    if (!editTitle.trim()) {
      setError('Section title cannot be blank.');
      return;
    }

    setUpdating(true);
    setError('');

    try {
      const updated = await updateSection(bookId, sectionId, {
        title: editTitle.trim(),
        body: editBody,
      });

      setSections((previous) =>
        previous.map((section) =>
          section.id === sectionId ? updated : section,
        ),
      );

      cancelEditing();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating(false);
    }
  }

  async function handleDeleteSection(section) {
    const confirmed = window.confirm(
      `Delete '${section.title}'? This cannot be undone.`,
    );

    if (!confirmed) return;

    setError('');

    try {
      await deleteSection(bookId, section.id);

      setSections((previous) =>
        previous.filter((item) => item.id !== section.id),
      );

      if (editingId === section.id) {
        cancelEditing();
      }
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleMoveSection(index, direction) {
    const newIndex = index + direction;

    if (reordering || newIndex < 0 || newIndex >= sections.length) {
      return;
    }

    const reordered = [...sections];

    [reordered[index], reordered[newIndex]] = [
      reordered[newIndex],
      reordered[index],
    ];

    setReordering(true);
    setError('');

    try {
      const savedSections = await reorderSections(
        bookId,
        reordered.map((section) => section.id),
      );

      setSections(savedSections);
    } catch (err) {
      setError(err.message);
    } finally {
      setReordering(false);
    }
  }

  if (loading) {
    return (
      <main className='journal-page'>
        <p role='status'>Loading journal...</p>
      </main>
    );
  }

  if (!book) {
    return (
      <main className='journal-page'>
        <p role='alert'>{error || 'Book not found.'}</p>
        <Link to='/library'>← Back to Library</Link>
      </main>
    );
  }

  return (
    <main className='journal-page'>
      <div className='journal-layout'>
        {/* LEFT: BOOK DETAILS */}
        <aside className='journal-sidebar'>
          <Link className='journal-back' to='/library'>
            ← Back to Library
          </Link>

          <div className='journal-cover'>
            {book.cover_url ? (
              <img src={book.cover_url} alt={`Cover of ${book.title}`} />
            ) : (
              <div
                className='journal-cover-placeholder'
                style={{ backgroundColor: book.spine_color || '#97644D' }}
              >
                <span>{book.title}</span>
              </div>
            )}
          </div>

          <p className='journal-eyebrow'>YOUR BOOK</p>
          <h1>{book.title}</h1>
          <p className='journal-author'>{book.author || 'Unknown author'}</p>

          <dl className='journal-metadata'>
            <div>
              <dt>Reading Status</dt>
              <dd>{book.reading_status}</dd>
            </div>

            <div>
              <dt>Genre</dt>
              <dd>{book.genre || 'Not specified'}</dd>
            </div>

            <div>
              <dt>Rating</dt>
              <dd>{book.rating ? `${book.rating} / 5` : 'Not rated'}</dd>
            </div>

            {book.date_finished && (
              <div>
                <dt>Date Finished</dt>
                <dd>{book.date_finished}</dd>
              </div>
            )}
          </dl>

          <Link className='journal-edit-book' to={`/books/${book.id}/edit`}>
            Edit Book Details
          </Link>
        </aside>

        {/* RIGHT: WRITING AREA */}
        <div className='journal-content'>
          <header className='journal-heading'>
            <div>
              <h2>My Book Journal</h2>
              <p>A private place for your thoughts.</p>
            </div>

            <span className='journal-private'>PRIVATE JOURNAL</span>
          </header>

          {error && (
            <p className='journal-error' role='alert'>
              {error}
            </p>
          )}

          <section className='journal-sections' aria-label='Journal sections'>
            {sections.length === 0 && (
              <p className='journal-empty'>
                Your journal is waiting for its first reflection.
              </p>
            )}

            {sections.map((section, index) => (
              <article key={section.id} className='journal-section'>
                {editingId === section.id ? (
                  <div className='journal-edit-form'>
                    <label htmlFor={`edit-title-${section.id}`}>
                      Section Title
                    </label>
                    <input
                      id={`edit-title-${section.id}`}
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      maxLength={100}
                    />

                    <label htmlFor={`edit-body-${section.id}`}>
                      Your Reflections
                    </label>
                    <textarea
                      id={`edit-body-${section.id}`}
                      rows={7}
                      value={editBody}
                      onChange={(e) => setEditBody(e.target.value)}
                    />

                    <div className='journal-section-actions'>
                      <button
                        type='button'
                        onClick={() => handleSaveSection(section.id)}
                        disabled={updating}
                      >
                        {updating ? 'Saving...' : 'Save Changes'}
                      </button>

                      <button
                        type='button'
                        className='journal-secondary-button'
                        onClick={cancelEditing}
                        disabled={updating}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className='journal-section-header'>
                      <h3>{section.title}</h3>

                      <div className='journal-section-actions'>
                        <button
                          type='button'
                          onClick={() => handleMoveSection(index, -1)}
                          disabled={reordering || index === 0}
                          aria-label={`Move ${section.title} up`}
                        >
                          ↑
                        </button>

                        <button
                          type='button'
                          onClick={() => handleMoveSection(index, 1)}
                          disabled={reordering || index === sections.length - 1}
                          aria-label={`Move ${section.title} down`}
                        >
                          ↓
                        </button>

                        <button
                          type='button'
                          onClick={() => startEditing(section)}
                        >
                          Edit
                        </button>

                        <button
                          type='button'
                          onClick={() => handleDeleteSection(section)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    <p className='journal-section-body'>
                      {section.body || 'No reflections yet.'}
                    </p>
                  </>
                )}
              </article>
            ))}
          </section>

          <section className='journal-add-section'>
            <h3>Add a Journal Section</h3>

            <form onSubmit={handleAddSection}>
              <label htmlFor='section-title'>Section Title</label>
              <input
                id='section-title'
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={100}
                placeholder='e.g. Favorite Quotes'
                required
              />

              <label htmlFor='section-body'>Your Reflections</label>
              <textarea
                id='section-body'
                rows={5}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder='Write freely...'
              />

              <button type='submit' disabled={saving}>
                {saving ? 'Saving...' : '+ Add Section'}
              </button>
            </form>
          </section>

          <p className='journal-privacy-note'>
            Your writing is only visible to you.
          </p>
        </div>
      </div>
    </main>
  );
}

export default BookJournal;
