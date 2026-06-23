const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
const authHeader = req.headers["authorization"];
const token = authHeader && authHeader.split(" ")[1]; // "Bearer TOKEN"

if (!token) {
return res
.status(401)
.json({ message: "Access denied. No token provided." });
}

try {
const decoded = jwt.verify(token, process.env.JWT_SECRET);
req.user = decoded; // { id, role, name }
next();
} catch (err) {
console.error("Invalid token:", err.message);
res.status(403).json({ message: "Invalid or expired token." });
}
};