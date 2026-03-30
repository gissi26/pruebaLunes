import { Outlet, Link } from 'react-router-dom';

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-primary text-white py-4 px-6 shadow-md">
        <nav className="flex items-center justify-between max-w-6xl mx-auto">
          <h1 className="text-xl font-bold">Prueba Lunes</h1>
          <ul className="flex gap-6">
            <li>
              <Link to="/" className="hover:underline">
                Inicio
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:underline">
                Acerca de
              </Link>
            </li>
          </ul>
        </nav>
      </header>
      <main className="flex-1 max-w-6xl mx-auto w-full p-6">
        <Outlet />
      </main>
      <footer className="bg-secondary text-white py-4 px-6 text-center">
        <p>&copy; 2024 Prueba Lunes. Todos los derechos reservados.</p>
      </footer>
    </div>
  );
}