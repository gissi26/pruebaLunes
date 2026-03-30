import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import Login from './pages/Login';
import Inventory from './pages/Inventory';
import Invoice from './pages/Invoice';

// Protected Route component
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route 
          path="/inventory" 
          element={
            <ProtectedRoute>
              <Inventory />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/invoice" 
          element={
            <ProtectedRoute>
              <Invoice />
            </ProtectedRoute>
          } 
        />
        <Route path="/" element={<Navigate to="/inventory" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;