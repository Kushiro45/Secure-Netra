const bcrypt = require('bcryptjs');
const passwordToHash = 'admin';

bcrypt.hash(passwordToHash, 10, (err, hash) => {
  if (err) {
    console.error('Error generating hash:', err);
    return;
  }
  console.log('--- YOUR CORRECT PASSWORD HASH IS: ---');
  console.log(hash);
  console.log('--- COPY THE LINE ABOVE AND PASTE IT INTO server.js ---');
});