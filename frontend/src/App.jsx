import { Toaster } from 'react-hot-toast'; // 1. Import Toaster
import { Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <> {/* Use a fragment to wrap multiple elements */}
      <Toaster 
        position="top-center"
        toastOptions={{
          success: {
            style: {
              background: '#22c55e', // green-500
              color: 'white',
            },
          },
          error: {
            style: {
              background: '#ef4444', // red-500
              color: 'white',
            },
          },
        }}
      />
      <Routes>
        <Route 
          path="/" 
          element={ <ProtectedRoute> <Dashboard /> </ProtectedRoute> } 
        />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Routes>
    </>
  );
}

export default App;