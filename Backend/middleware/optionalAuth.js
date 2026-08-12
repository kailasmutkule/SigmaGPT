import jwt from "jsonwebtoken";

// Authentication is optional for routes such as guest chat.
// If a valid Bearer token is present, req.user is populated.
// If no token is present, the request continues as a guest.
const optionalAuth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return next();
    }

    const [scheme, token] = authHeader.split(" ");

    if (scheme !== "Bearer" || !token) {
      return next();
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    // Invalid/expired token is treated as guest for the public chat endpoint.
    req.user = null;
    next();
  }
};

export default optionalAuth;
