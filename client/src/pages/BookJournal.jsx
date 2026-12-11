import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import {
  getBook,
  getSections,
  createSection,
  updateSection,
  deleteSection,
  reorderSections
} from '../services/api';

import '../styles/Journal.css';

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

    if (
      reordering ||
      newIndex < 0 ||
      newIndex >= sections.length
    ) {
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
        reordered.map((section) => section.id)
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
      <main>
        <p role='status'>Loading journal...</p>
      </main>
    );
  }

  return (
    <main className='journal-page'>
      <Link to='/library'>← Back to Library</Link>

      {book && (
        <header>
          <h1>{book.title}</h1>
          <p>{book.author || 'Unknown author'}</p>
          <h2>My Reading Journal</h2>
        </header>
      )}

      {error && <p role='alert'>{error}</p>}

      {book && (
        <>
          <section aria-label='Journal sections'>
            {sections.length === 0 && (
              <p>Your journal is empty. Create your first section.</p>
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
                      rows={6}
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
                        onClick={cancelEditing}
                        disabled={updating}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <h3>{section.title}</h3>
                    <p>{section.body || 'No reflections yet.'}</p>

                    <div className='journal-section-actions'>
                      <button
                        type="button"
                        onClick={() => handleMoveSection(index, -1)}
                        disabled={reordering || index === 0}
                        aria-label={`Move ${section.title} up`}
                      >
                        ↑ Move Up
                      </button>

                      <button
                        type="button"
                        onClick={() => handleMoveSection(index, 1)}
                        disabled={reordering || index === sections.length - 1}
                        aria-label={`Move ${section.title} down`}
                      >
                        ↓ Move Down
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
                  </>
                )}
              </article>
            ))}
          </section>

          <section>
            <h2>Add a Section</h2>

            <form onSubmit={handleAddSection}>
              <label htmlFor='section-title'>Section Title</label>
              <input
                id='section-title'
                type='text'
                maxLength={100}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />

              <label htmlFor='section-body'>Your Reflections</label>
              <textarea
                id='section-body'
                rows={6}
                value={body}
                onChange={(e) => setBody(e.target.value)}
              />

              <button type='submit' disabled={saving}>
                {saving ? 'Saving...' : 'Add Section'}
              </button>
            </form>
          </section>
        </>
      )}
    </main>
  );
}

export default BookJournal;
