const jwt = require('jsonwebtoken');

// It's important to use the same secret you defined in server.js
// Using process.env makes sure they stay in sync.
const JWT_SECRET = process.env.JWT_SECRET || 'a_default_secret_for_dev';

const authMiddleware = (req, res, next) => {
  // 1. Get the token from the request header.
  // The standard format is "Authorization: Bearer <TOKEN>"
  const authHeader = req.headers.authorization;

  // 2. Check if the token exists and is in the correct format.
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized: No token provided' });
  }

  // 3. Extract the token from the "Bearer <TOKEN>" string.
  const token = authHeader.split(' ')[1];

  try {
    // 4. Verify the token using your secret key.
    // If the token is invalid or expired, this will throw an error.
    const decodedPayload = jwt.verify(token, JWT_SECRET);

    // 5. If verification is successful, attach the decoded user info to the request object.
    // This makes the user's ID and username available in the next function (the actual route handler).
    req.user = decodedPayload;

    // 6. Call `next()` to pass control to the next function in the chain (the route handler).
    next();
  } catch (error) {
    // If jwt.verify fails, it will be caught here.
    return res.status(403).json({ message: 'Forbidden: Invalid or expired token' });
  }
};

module.exports = authMiddleware;