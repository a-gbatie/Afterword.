
# Afterword.

### Your stories, your space.

Afterword is a full-stack, private reading journal that helps readers organize their books, record personal reflections, and build a virtual bookshelf.

Unlike traditional book-tracking applications that focus on public reviews and ratings, Afterword provides a personal space where readers can document their thoughts, create custom journal sections, and revisit the stories that matter to them.

Readers can track books through three stages — **To Be Read**, **Currently Reading**, and **Finished** — while maintaining a private journal for each book. Finished books appear as interactive, color-customized spines on a virtual bookshelf.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [API Endpoints](#api-endpoints)
- [Data Models and Relationships](#data-models-and-relationships)
- [Authentication and Authorization](#authentication-and-authorization)
- [Testing](#testing)
- [User Workflow](#user-workflow)
- [Future Enhancements](#future-enhancements)

## Features

### User Authentication

- Create an account with a username, email, and password.
- Automatically log in after successful registration.
- Log in and out securely.
- Persist authentication during the browser session.
- Protect application routes using JSON Web Tokens (JWT).
- Restrict access to each user's private books and journal entries.

Passwords are hashed before being stored in the database.

### Book Management

Readers can:

- Add books to their personal library.
- View their saved books.
- Edit book details.
- Delete books.
- Save a title, author, genre, and cover image URL.
- Choose a custom spine color from a curated palette.
- Add a rating and completion date.
- Track reading status.

Available reading statuses:

1. **To Be Read:** Books the reader plans to read.
2. **Currently Reading:** Books the reader is actively reading.
3. **Finished:** Books the reader has completed.

To mark a book as Finished, readers must provide a rating and completion date.

These requirements are validated by both the frontend and backend.

### Private Reading Journals

Every book can have its own journal containing custom sections.

Readers can:

- Create journal sections with their own titles.
- Write personal reflections.
- Edit existing sections.
- Delete sections.
- Reorder sections.
- Return to previously saved reflections.

Journal entries are associated with specific books and are accessible only to their owners.

### Reading Journey

The Reading & TBR interface lets readers organize books using status tabs:

- Currently Reading
- To Be Read
- Finished

Readers can move books from To Be Read to Currently Reading.

When finishing a book, a completion form collects the required rating and date before updating its status.

### Interactive Virtual Bookshelf

Finished books appear on a personalized virtual bookshelf.

Features include:

- Dynamically rendered book spines.
- Spine colors saved with each book.
- Multiple bookshelf rows.
- Clickable books that open their journals.
- Sorting finished books by title or author.
- A desktop reading-room layout.

The reading room currently uses a functional CSS-based bookshelf and placeholder furniture elements.

### API Pagination

The Books API supports pagination using query parameters:

`GET /api/books?page=1&per_page=10`

Pagination responses include the current page, page size, total number of records, total pages, and navigation metadata.

The frontend can retrieve multiple pages to ensure books aren't omitted from the library and reading-status views.

### Book Discovery

Afterword integrates with Open Library to help readers discover books.

**General Discover**

- Browse trending books without enabling personalization.
- Refresh suggestions to discover additional titles.
- View covers, authors, and book details.

**Personalized Discover**

- Receive recommendations informed by saved authors and genres.
- Exclude books already in the user's library.
- Dismiss unwanted suggestions.
- Optionally explain why a recommendation is not a good match.
- Temporarily pause suggestions from particular authors or genres.

Readers can turn metadata-based personalization on or off.

### Ask Afterword — AI Recommendations

Ask Afterword allows readers to request more specific book recommendations using OpenAI.

Readers can describe what they want to read next, such as:

> Recommend a psychological thriller with an ending I won't see coming.

The assistant considers the request and the reader's saved reading history to produce recommendations with personalized explanations.

**Optional Journal Sharing**

For deeper personalization, readers may choose to share selected journal sections.

- Journal sharing is optional.
- Readers explicitly select which sections to include.
- Up to five sections can be selected across multiple books.
- Unselected journal reflections are not included.
- The backend verifies ownership of every selected section.
- AI requests occur only when the reader submits them.

AI-generated suggestions are checked against Open Library before verified Book Details links are provided.

### Book Details

Selecting a recommendation opens a dedicated book details page featuring available catalog information, including:

- Book cover
- Title and author
- Description
- Publication information
- Subjects
- Community ratings, when available

Readers can then add a discovered book to their To Be Read or Currently Reading list using the existing Add Book form.

## Tech Stack

### Frontend

- React
- JavaScript (JSX)
- Vite
- React Router
- Context API
- CSS
- Lucide React
- Fetch API

### Backend

- Python
- Flask
- Flask-SQLAlchemy
- SQLAlchemy
- Flask-Migrate
- Flask-JWT-Extended
- Marshmallow
- Flask-CORS
- Werkzeug
- Psycopg 3

### Database

- PostgreSQL
- SQLite for isolated automated tests

### External Services

- Open Library API — book search, discovery, covers, and metadata
- OpenAI API — personalized book recommendations

### Development Tools

- Git and GitHub
- VS Code
- Pipenv
- npm
- pytest
- Figma
- Homebrew (macOS PostgreSQL installation)

## Project Structure

```text
Afterword/
├── client/                         
│   ├── public/
│   ├── src/
│   │   ├── assets/                 
│   │   ├── components/
│   │   │   ├── AiRecommendationPanel.jsx
│   │   │   ├── AuthLayout.jsx
│   │   │   ├── BookFormFields.jsx
│   │   │   ├── FinishedBookshelf.jsx
│   │   │   ├── Header.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── Layout.jsx
│   │   │   ├── NextChapterPanel.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── ReadingRoom.jsx
│   │   │   └── RecommendationSidebar.jsx
│   │   ├── contexts/               
│   │   ├── hooks/
│   │   │   └── useAuth.js
│   │   ├── pages/
│   │   │   ├── AddBook.jsx
│   │   │   ├── BookDetails.jsx
│   │   │   ├── BookJournal.jsx
│   │   │   ├── EditBook.jsx
│   │   │   ├── Library.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Reading.jsx
│   │   │   └── Register.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── openLibraryApi.js
│   │   │   └── recommendationPreferences.js
│   │   ├── styles/
│   │   │   ├── ai-recommendations.css
│   │   │   ├── app-layout.css
│   │   │   ├── auth.css
│   │   │   ├── book-details.css
│   │   │   ├── book-form.css
│   │   │   ├── bookshelf.css
│   │   │   ├── library.css
│   │   │   ├── next-chapter.css
│   │   │   ├── reading-room.css
│   │   │   ├── reading.css
│   │   │   └── recommendations.css
│   │   ├── utils/
│   │   │   ├── bookSorting.js
│   │   │   ├── bookSorting.test.js
│   │   │   ├── recommendations.js
│   │   │   └── recommendations.test.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
│
├── server/                         
│   ├── app/
│   │   ├── models/
│   │   │   ├── user.py
│   │   │   ├── book.py
│   │   │   └── section.py
│   │   ├── routes/
│   │   │   ├── ai.py
│   │   │   ├── auth.py
│   │   │   ├── books.py
│   │   │   └── sections.py
│   │   ├── schemas/                
│   │   ├── __init__.py             
│   │   ├── config.py
│   │   └── extensions.py
│   ├── migrations/                 
│   │   └── versions/
│   ├── tests/
│   │   ├── conftest.py
│   │   ├── test_ai.py
│   │   ├── test_books.py
│   │   └── test_sections.py
│   ├── .env.example
│   ├── Pipfile
│   └── Pipfile.lock
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

Install the following:

- Python and Pipenv
- Node.js and npm
- PostgreSQL
- Git

This project uses a React frontend and Flask backend, which run as separate development servers.

### 1. Clone the Repository

```bash
git clone https://github.com/a-gbatie/Afterword..git
cd Afterword.
```

### 2. Install Backend Dependencies

From the project root:

```bash
cd server
pipenv install
```

Pipenv installs the Python dependencies listed in the project's Pipfile and lockfile.

### 3. Install Frontend Dependencies

In a separate terminal:

```bash
cd client
npm install
```

## Environment Variables

Create an environment file for the Flask backend.

From the `server` directory:

```bash
cp .env.example .env
```

Configure the following variables:

```dotenv
DATABASE_URL=postgresql+psycopg:///afterword_db
JWT_SECRET_KEY=replace-with-a-long-random-secret
OPENAI_API_KEY=replace-with-your-api-key
OPENAI_MODEL=your-supported-model-id
```

### DATABASE_URL

Specifies the PostgreSQL database connection.

The example above uses the current local PostgreSQL user and a Unix-domain socket.

For environments that require explicit credentials, use a connection string appropriate to that PostgreSQL installation.

### JWT_SECRET_KEY

Used to sign authentication tokens.

Generate a secure random value, for example:

```bash
python3 -c "import secrets; print(secrets.token_hex(32))"
```

Copy the generated value into `.env`.

**Never commit `.env` or real credentials to GitHub.**

The `.env.example` file documents the required variables without exposing secrets.

## Database Setup

Afterword uses PostgreSQL for application data.

### 1. Install PostgreSQL

On macOS with Homebrew:

```bash
brew install postgresql@17
```

Start PostgreSQL:

```bash
brew services start postgresql@17
```

### 2. Create the Database

```bash
"$(brew --prefix postgresql@17)/bin/createdb" afterword_db
```

If the database already exists, this step can be skipped.

### 3. Run Database Migrations

From `server/`:

```bash
pipenv run flask --app app:create_app db upgrade
```

This applies the existing Flask-Migrate migrations and creates the required tables.

The main tables are:

- `users`
- `books`
- `sections`
- `alembic_version`

### 4. Verify the Database

Connect to PostgreSQL:

```bash
"$(brew --prefix postgresql@17)/bin/psql" -d afterword_db
```

Display the tables:

```sql
\dt
```

Exit with:

```text
\q
```

## Running the Application

Two terminal sessions are required.

### Terminal 1 — Flask Backend

From `server/`:

```bash
pipenv run flask --app app:create_app run --debug
```

The backend runs at:

`http://127.0.0.1:5000`

### Terminal 2 — React Frontend

From `client/`:

```bash
npm run dev
```

Vite normally serves the application at:

`http://localhost:5173`

Open that address in your browser.

### Production Build

To verify the frontend builds successfully:

```bash
npm run build
```

## API Endpoints

All application endpoints use the `/api` prefix.

### Authentication

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/api/auth/register` | Register a user | No |
| POST | `/api/auth/login` | Log in and receive a JWT | No |
| GET | `/api/auth/me` | Get the authenticated user | Yes |

### Books

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/books` | List the current user's books |
| POST | `/api/books` | Create a book |
| GET | `/api/books/:bookId` | Retrieve one book |
| PATCH | `/api/books/:bookId` | Update a book |
| DELETE | `/api/books/:bookId` | Delete a book |

All Books endpoints require authentication.

### Pagination Example

Request:

```http
GET /api/books?page=1&per_page=10
```

Example response structure:

```json
{
  "books": [],
  "pagination": {
    "page": 1,
    "per_page": 10,
    "total": 0,
    "pages": 0,
    "has_next": false,
    "has_prev": false
  }
}
```

The default page size is 10, with a maximum of 50 books per request.

### Journal Sections

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/books/:bookId/sections` | List journal sections |
| POST | `/api/books/:bookId/sections` | Create a section |
| PATCH | `/api/books/:bookId/sections/:sectionId` | Update a section |
| DELETE | `/api/books/:bookId/sections/:sectionId` | Delete a section |
| PATCH | `/api/books/:bookId/sections/reorder` | Reorder sections |

Journal endpoints require authentication and verify that the current user owns the associated book.

### AI Recommendations

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/ai/recommendations` | Generate personalized book recommendations |

This endpoint requires JWT authentication.

Requests include a prompt and may optionally include up to five journal section IDs from books owned by the authenticated user.

The backend validates ownership before including selected journal content in the AI request.

Unselected journal sections are never included.

### Authorization Header

Protected API requests use:

```http
Authorization: Bearer <access_token>
```

## Data Models and Relationships

Afterword uses three main database models.

### User

Stores account information:

- `id`
- `username`
- `email`
- `password_hash`
- `created_at`

A user can own multiple books.

### Book

Stores information about each book:

- `id`
- `user_id`
- `title`
- `author`
- `genre`
- `cover_url`
- `spine_color`
- `rating`
- `reading_status`
- `date_finished`
- Timestamps

Each book belongs to one user and can contain multiple journal sections.

### Section

Stores journal content:

- `id`
- `book_id`
- `title`
- `body`
- `position`
- Timestamps

Each section belongs to one book.

### Relationships

```text
User
 └── has many Books
       └── has many Sections
```

The relationships are enforced through foreign keys.

Deleting a book also deletes its associated journal sections through the SQLAlchemy relationship configuration.

## Authentication and Authorization

Afterword uses Flask-JWT-Extended for token-based authentication.

### Registration

When a reader creates an account:

1. The frontend sends the registration details to Flask.
2. Flask validates the request and securely hashes the password.
3. The account is saved to PostgreSQL.
4. The frontend logs in using the new credentials.
5. The reader is redirected to My Library.

### Login

The login endpoint validates credentials and issues a JWT.

The frontend stores the access token in `sessionStorage` and uses it for authenticated requests.

### Protected Routes

React Router prevents unauthenticated users from opening protected application pages.

### Resource Ownership

Backend routes use the authenticated user's ID to restrict book and journal access.

Users cannot retrieve, edit, or delete another user's books or journal sections.

Ownership checks are enforced by Flask rather than relying on frontend visibility alone.

## Testing

Afterword uses pytest for backend testing.

The automated test suite uses a separate in-memory SQLite database, keeping tests isolated from local PostgreSQL application data.

### Run Backend Tests

From `server/`:

```bash
pipenv run pytest -v
```

The test suite covers:

- User registration and login.
- Authentication requirements.
- Books CRUD.
- Invalid book data.
- Ownership restrictions.
- Journal-section CRUD.
- Journal access protection.
- Pagination.
- Finished-book validation.

### Screenshot of Automated Tests

![40 Backend Tests Passing](../Afterword./client/src/assets/40-Tests-Passing.png)
![12 Frontend Tests Passing](../Afterword./client/src/assets/12-Tests-Passing.png)

### Run Frontend Tests

From `client/`:

```bash
npm run test
npm run lint
npm run build
```

### Manual Integration Testing

The application has also been tested through its React interface against PostgreSQL.

Important workflows include:

1. Register a new account.
2. Automatically enter My Library.
3. Create a book.
4. Move the book from To Be Read to Currently Reading.
5. Create and edit journal sections.
6. Reorder sections.
7. Mark the book Finished with a rating and date.
8. Verify the finished book appears on the bookshelf.
9. Open the journal from its bookshelf spine.
10. Verify data persists after refreshing.
11. Edit and delete a disposable book.
12. Log out and log in again.

## User Workflow

### 1. Create an Account

A new reader registers and is automatically redirected to their private library.

### 2. Add a Book

The reader enters book details, selects a reading status, adds an optional cover URL, and chooses a spine color.

### 3. Start Reading

Books can be moved from To Be Read to Currently Reading.

Currently Reading books appear in the Reading & TBR interface.

### 4. Write in the Journal

The reader opens a book's journal and creates personalized sections such as:

- First Impressions
- Favorite Quotes
- Character Reflections
- Memorable Moments
- Final Thoughts

Sections can be edited, deleted, and reordered.

### 5. Finish the Book

When the reader selects Mark Finished, Afterword requests:

- A rating from 1 to 5.
- The date the book was finished.

The book is only marked Finished after those details are saved successfully.

### 6. Visit the Bookshelf

Finished books appear as colored spines on the reader's virtual bookshelf.

Clicking a spine reopens its journal.

## Future Enhancements

Develop a more detailed, customizable virtual reading room with:

### AI-Powered Features

- AI-assisted book-spine generation based on cover imagery

### Immersive Reading Room

- Furniture and decorative elements
- Plants, artwork, and reading accessories
- Room themes and visual customization
- More advanced bookshelf layouts

### Advanced Bookshelf Customization

- Drag-and-drop book placement
- Flexible horizontal stacks
- More natural leaning arrangements
- Decorative objects and customizable shelving

### Enhanced AI Personalization

- More context-aware reading recommendations
- More nuanced interpretation of reader feedback
- Additional preference controls
- Improved book matching and recommendation accuracy
- Persistent recommendation preferences across devices

### Additional Features

- Expanded reading statistics
- More detailed progress tracking
- Additional discovery filters
- Improved accessibility and responsive layouts

## Design Philosophy

Afterword is designed to make private reading reflection feel intentional, comfortable, and personal.

Its visual direction combines:

- Warm neutral colors.
- Muted terracotta, sage, and blue accents.
- Editorial serif typography.
- Cozy reading-room imagery.
- A bookshelf-centered library experience.

The goal is to provide a peaceful digital environment where readers can organize their thoughts without the pressure of public reviews or social engagement.

---

**Afterword.**  
*Your stories, your space.*
