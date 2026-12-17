// Strict type checks also block NoSQL-injection payloads such as { "email": { "$ne": null } }
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const bad = (res, error) => res.status(400).json({ error });

const passwordProblem = (pw) => {
  if (typeof pw !== 'string') return 'Password is required.';
  if (pw.length < 8) return 'Password must be at least 8 characters.';
  if (pw.length > 72) return 'Password must be 72 characters or fewer.'; // bcrypt truncates beyond 72 bytes
  if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return 'Password must contain a letter and a number.';
  return null;
};
const nameOk = (n) => typeof n === 'string' && n.trim().length >= 2 && n.trim().length <= 50;

exports.validateSignup = (req, res, next) => {
  const { name, email, password } = req.body || {};
  if (!nameOk(name)) return bad(res, 'Name must be 2–50 characters.');
  if (typeof email !== 'string' || email.length > 254 || !EMAIL_RE.test(email.trim())) return bad(res, 'Please enter a valid email.');
  const problem = passwordProblem(password);
  if (problem) return bad(res, problem);
  req.body = { name: name.trim(), email: email.trim().toLowerCase(), password };
  next();
};

exports.validateLogin = (req, res, next) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) return bad(res, 'Email and password are required.');
  req.body = { email: email.trim().toLowerCase(), password };
  next();
};

exports.validateProfile = (req, res, next) => {
  const { name } = req.body || {};
  if (!nameOk(name)) return bad(res, 'Name must be 2–50 characters.');
  req.body = { name: name.trim() };
  next();
};

exports.validatePasswordChange = (req, res, next) => {
  const { currentPassword, newPassword } = req.body || {};
  if (typeof currentPassword !== 'string' || !currentPassword) return bad(res, 'Current password is required.');
  const problem = passwordProblem(newPassword);
  if (problem) return bad(res, problem);
  next();
};
