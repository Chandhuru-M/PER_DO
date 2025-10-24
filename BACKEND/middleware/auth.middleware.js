const jwt = require('jsonwebtoken');

module.exports = function(req, res, next) {
  // 1. Get token from the request header
  const token = req.header('x-auth-token');

  // 2. Check if there is no token
  if (!token) {
    return res.status(401).json({ message: 'No token, authorization denied.' });
  }

  // 3. If there is a token, verify it
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Add the user payload from the token to the request object
    req.user = decoded.user;
    
    // Call the next middleware or route handler
    next();
  } catch (error) {
    res.status(401).json({ message: 'Token is not valid.' });
  }
};