import { useState, useEffect, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const location = useLocation();

  useEffect(() => {
    // Verificar autenticación basada en presencia de token
    const token = localStorage.getItem('token');
    setIsAuthenticated(!!token);
  }, [location.pathname]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
  };

  const navLinkClass = (path: string) => {
    const isActive = location.pathname === path;
    return `px-4 py-2 rounded-lg transition-colors duration-200 ${
      isActive
        ? 'bg-blue-600 text-white'
        : 'text-gray-700 hover:bg-blue-100 hover:text-blue-600'
    }`;
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header / Navbar */}
      <header className="bg-white shadow-md sticky top-0 z-50">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo / Brand */}
            <div className="flex-shrink-0">
              <Link to="/" className="flex items-center gap-2">
                <span className="text-2xl font-bold text-blue-600">📦</span>
                <span className="text-xl font-semibold text-gray-800">
                  Mi Inventario
                </span>
              </Link>
            </div>

            {/* Navigation Links */}
            <div className="hidden sm:flex items-center space-x-4">
              {/* Links públicos */}
              <Link to="/" className={navLinkClass('/')}>
                Inicio
              </Link>

              {/* Links condicionales según autenticación */}
              {!isAuthenticated ? (
                <>
                  <Link to="/login" className={navLinkClass('/login')}>
                    Iniciar Sesión
                  </Link>
                  <Link to="/register" className={navLinkClass('/register')}>
                    Registrarse
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/inventario" className={navLinkClass('/inventario')}>
                    Inventario
                  </Link>
                  <Link to="/factura" className={navLinkClass('/factura')}>
                    Facturas
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="px-4 py-2 rounded-lg text-red-600 hover:bg-red-100 transition-colors duration-200 ml-2"
                  >
                    Cerrar Sesión
                  </button>
                </>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="sm:hidden">
              <MobileMenu
                isAuthenticated={isAuthenticated}
                currentPath={location.pathname}
                onLogout={handleLogout}
              />
            </div>
          </div>
        </nav>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gray-400">
            © {new Date().getFullYear()} Mi Inventario. Todos los derechos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
}

// Mobile Menu Component
interface MobileMenuProps {
  isAuthenticated: boolean;
  currentPath: string;
  onLogout: () => void;
}

function MobileMenu({ isAuthenticated, currentPath, onLogout }: MobileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);

  const mobileLinkClass = (path: string) => {
    const isActive = currentPath === path;
    return `block px-4 py-3 rounded-lg transition-colors ${
      isActive
        ? 'bg-blue-600 text-white'
        : 'text-gray-700 hover:bg-blue-100'
    }`;
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 focus:outline-none"
        aria-label="Toggle menu"
      >
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          {isOpen ? (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          ) : (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 6h16M4 12h16M4 18h16"
            />
          )}
        </svg>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 border border-gray-200">
          <Link
            to="/"
            onClick={() => setIsOpen(false)}
            className={mobileLinkClass('/')}
          >
            Inicio
          </Link>

          {!isAuthenticated ? (
            <>
              <Link
                to="/login"
                onClick={() => setIsOpen(false)}
                className={mobileLinkClass('/login')}
              >
                Iniciar Sesión
              </Link>
              <Link
                to="/register"
                onClick={() => setIsOpen(false)}
                className={mobileLinkClass('/register')}
              >
                Registrarse
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/inventario"
                onClick={() => setIsOpen(false)}
                className={mobileLinkClass('/inventario')}
              >
                Inventario
              </Link>
              <Link
                to="/factura"
                onClick={() => setIsOpen(false)}
                className={mobileLinkClass('/factura')}
              >
                Facturas
              </Link>
              <button
                onClick={() => {
                  setIsOpen(false);
                  onLogout();
                }}
                className="w-full text-left px-4 py-3 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
              >
                Cerrar Sesión
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default Layout;