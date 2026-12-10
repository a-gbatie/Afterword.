import { Routes, Route, Navigate } from 'react-router-dom';
import Register from './pages/Register';
import Login from './pages/Login';

function LibraryPlaceholder() {
  return (
    <main style={{ padding: '40px' }}>
      <h1>Welcome to Afterword!</h1>
      <p>Your personal library awaits.</p>
    </main>
  );
}

function App() {
  return (
    <Routes>
      <Route path='/' element={<Navigate to='/register' replace />} />
      <Route path='/register' element={<Register />} />
      <Route path='/login' element={<Login />} />
      <Route path='/library' element={<LibraryPlaceholder />} />
    </Routes>
  );
}

export default App;
