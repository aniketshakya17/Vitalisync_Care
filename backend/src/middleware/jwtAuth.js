import jwt from "jsonwebtoken";
import { StatusCodes } from "http-status-codes";

export function jwtAuth(req, res, next) {
    try {
        let token;
        const authHeader = req.headers.authorization;
        if (authHeader?.startsWith("Bearer ")) {
            token = authHeader.split(" ")[1];
        }
        // Fallback to httpOnly cookie if Authorization header is missing
        if (!token && req.cookies && req.cookies.accessToken) {
            token = req.cookies.accessToken;
        }
        if (!token) {
            return res.status(StatusCodes.UNAUTHORIZED).json({ message: "Missing token" });
        }
        const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
        req.user = payload;
        return next();
    } catch (_e) {
        return res.status(StatusCodes.UNAUTHORIZED).json({ message: "Invalid or expired token" });
    }
}

export function requireRoles(...roles) {
	return function roleGuard(req, res, next) {
		if (!req.user || !roles.includes(req.user.role)) {
			return res.status(StatusCodes.FORBIDDEN).json({ message: "Forbidden" });
		}
		return next();
	};
}


