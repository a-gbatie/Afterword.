import { Routes, Route, Navigate } from "react-router-dom";

import Register from "./pages/Register";
import Login from "./pages/Login";
import Library from "./pages/Library";
import AddBook from "./pages/AddBook";
import EditBook from "./pages/EditBook";
import BookJournal from "./pages/BookJournal";
import Reading from "./pages/Reading";
import BookDetails from "./pages/BookDetails";

import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/library" replace />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/library" element={<Library />} />
          <Route path="/reading" element={<Reading />} />
          <Route path="/books/new" element={<AddBook />} />
          <Route path="/books/:bookId/edit" element={<EditBook />} />
          <Route path="/books/:bookId/journal" element={<BookJournal />} />
          <Route path="/books/discover/:workId" element={<BookDetails />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/library" replace />} />
    </Routes>
  );
}

export default App;
