export default function AboutPage() {
  return (
    <div className="py-8">
      <h2 className="text-3xl font-bold text-primary mb-6">Acerca de</h2>
      <div className="bg-white rounded-lg shadow-md p-6">
        <p className="text-text mb-4">
          Esta aplicación fue creada como parte del proyecto Prueba Lunes.
        </p>
        <p className="text-text">
          Stack tecnológico utilizado:
        </p>
        <ul className="list-disc list-inside mt-2 space-y-1 text-text">
          <li><strong>Vite</strong> - Bundler moderno y rápido</li>
          <li><strong>React 18</strong> - Librería para interfaces de usuario</li>
          <li><strong>TypeScript</strong> - Tipado estático para JavaScript</li>
          <li><strong>Tailwind CSS</strong> - Framework de estilos utilitarios</li>
        </ul>
      </div>
    </div>
  );
}