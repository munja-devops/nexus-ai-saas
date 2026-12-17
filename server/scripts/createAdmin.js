// Usage: ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='Str0ngPass1' npm run create-admin
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

(async () => {
  const { ADMIN_EMAIL, ADMIN_PASSWORD, MONGO_URI } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) { console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD'); process.exit(1); }
  await mongoose.connect(MONGO_URI);
  const user = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() });
  if (user) { user.role = 'admin'; await user.save(); console.log('Existing user promoted to admin.'); }
  else { await User.create({ name: 'Admin', email: ADMIN_EMAIL, password: ADMIN_PASSWORD, role: 'admin', plan: 'premium' }); console.log('Admin created.'); }
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
