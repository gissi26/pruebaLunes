import app from './app';
import dotenv from 'dotenv';

dotenv.config();

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
  console.log(`📡 APIs disponibles:`);
  console.log(`   - GET  http://localhost:${PORT}/api/products`);
  console.log(`   - POST http://localhost:${PORT}/api/login`);
  console.log(`   - GET  http://localhost:${PORT}/api/sales`);
});