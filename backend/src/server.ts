import app from './app';

const PORT = process.env.PORT || 3000;

// Verificar que JWT_SECRET está configurado
if (!process.env.JWT_SECRET) {
  console.warn('⚠️  Advertencia: JWT_SECRET no está configurado. Configure un secreto seguro en el archivo .env');
}

app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
  console.log(`📚 API disponible en http://localhost:${PORT}/api`);
  console.log(`🔐 Login disponible en http://localhost:${PORT}/api/auth/login`);
});