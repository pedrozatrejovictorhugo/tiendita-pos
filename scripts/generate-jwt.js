const crypto = require('crypto');
const secret = crypto.randomBytes(48).toString('hex');
console.log('\nTu JWT_SECRET seguro para produccion:\n');
console.log(secret);
console.log('\nCopialo y pegalo en Vercel Environment Variables como JWT_SECRET\n');
