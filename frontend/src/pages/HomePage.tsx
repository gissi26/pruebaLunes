export default function HomePage() {
  return (
    <div className="py-8">
      <h2 className="text-3xl font-bold text-primary mb-6">Bienvenido</h2>
      <p className="text-text mb-4">
        Esta es la página de inicio de tu aplicación Vite + React + TypeScript + Tailwind.
      </p>
      <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-primary">
        <h3 className="text-xl font-semibold text-secondary mb-3">Características</h3>
        <ul className="list-disc list-inside space-y-2 text-text">
          <li>Vite como bundler</li>
          <li>React 18</li>
          <li>TypeScript</li>
          <li>Tailwind CSS</li>
          <li>React Router DOM</li>
          <li>Axios para peticiones HTTP</li>
        </ul>
      </div>
    </div>
  );
}