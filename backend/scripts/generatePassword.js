// Script para generar passwords encriptados con bcrypt
// Uso: node scripts/generatePassword.js "tu-password"

const bcrypt = require('bcrypt');

const password = process.argv[2];

if (!password) {
  console.log('Uso: node scripts/generatePassword.js "tu-password"');
  process.exit(1);
}

const saltRounds = 10;

bcrypt.hash(password, saltRounds, (err, hash) => {
  if (err) {
    console.error('Error al encriptar:', err);
    process.exit(1);
  }
  console.log('Password encriptado:');
  console.log(hash);
});