import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import {
  getBook,
  getSections,
  createSection,
} from '../services/api';

function BookJournal() {
  const { bookId } = useParams();

  const [book, setBook] = useState(null);
  const [sections, setSections] = useState([]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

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

  if (loading) {
    return <main><p role='status'>Loading journal...</p></main>;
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
              <p>
                Your journal is empty. Create your first section.
              </p>
            )}

            {sections.map((section) => (
              <article key={section.id} className='journal-section'>
                <h3>{section.title}</h3>
                <p>{section.body || 'No reflections yet.'}</p>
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
