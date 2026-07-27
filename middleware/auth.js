// Ensure user is authenticated
exports.ensureAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ error: 'You must be logged in to access this resource' });
};

// Ensure user is a customer
exports.ensureCustomer = (req, res, next) => {
  if (req.isAuthenticated() && req.user.role === 'customer') {
    return next();
  }
  res.status(403).json({ error: 'Access denied. Customer role required.' });
};

// Ensure user is an admin or owner
exports.ensureAdmin = (req, res, next) => {
  if (req.isAuthenticated() && (req.user.role === 'admin' || req.user.role === 'owner')) {
    return next();
  }
  res.status(403).json({ error: 'Access denied. Admin role required.' });
};

// Ensure user is a driver (or owner for oversight)
exports.ensureDriver = (req, res, next) => {
  if (req.isAuthenticated() && (req.user.role === 'driver' || req.user.role === 'owner')) {
    return next();
  }
  res.status(403).json({ error: 'Access denied. Driver role required.' });
};

// Ensure user is the owner
exports.ensureOwner = (req, res, next) => {
  if (req.isAuthenticated() && req.user.role === 'owner') {
    return next();
  }
  res.status(403).json({ error: 'Access denied. Owner role required.' });
};

// For view routes - redirect to login if not authenticated
exports.ensureAuthenticatedView = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect('/auth/login');
};

// For view routes - ensure admin or owner
exports.ensureAdminView = (req, res, next) => {
  if (req.isAuthenticated() && (req.user.role === 'admin' || req.user.role === 'owner')) {
    return next();
  }
  res.redirect('/auth/login');
};

// For view routes - ensure owner only
exports.ensureOwnerView = (req, res, next) => {
  if (req.isAuthenticated() && req.user.role === 'owner') {
    return next();
  }
  res.redirect('/auth/login');
};

// For view routes - ensure driver
exports.ensureDriverView = (req, res, next) => {
  if (req.isAuthenticated() && (req.user.role === 'driver' || req.user.role === 'owner')) {
    return next();
  }
  res.redirect('/auth/login');
};