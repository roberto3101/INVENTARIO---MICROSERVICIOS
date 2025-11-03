const bcrypt = require('bcryptjs');

// Contraseñas de ejemplo
const passwords = {
  admin: 'admin123',
  vendedor: 'vendedor123'
};

console.log('=== HASHES BCRYPT PARA LA BASE DE DATOS ===\n');

// Generar hashes
Object.entries(passwords).forEach(async ([user, password]) => {
  const hash = await bcrypt.hash(password, 10);
  console.log(`Usuario: ${user}`);
  console.log(`Contraseña: ${password}`);
  console.log(`Hash: ${hash}\n`);
  console.log(`UPDATE users SET password = '${hash}' WHERE username = '${user}';\n`);
});

console.log('Copia los comandos UPDATE y ejecutalos en MySQL para actualizar las contraseñas.');