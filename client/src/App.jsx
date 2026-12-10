import { Routes, Route, Navigate } from 'react-router-dom';
import Register from './pages/Register';

function LoginPlaceholder() {
  return <h1>Login page coming next</h1>;
}

function App() {
  return (
    <Routes>
      <Route path='/' element={<Navigate to='/register' replace />} />
      <Route path='/register' element={<Register />} />
      <Route path='/login' element={<LoginPlaceholder />} />
    </Routes>
  );
}

export default App;
