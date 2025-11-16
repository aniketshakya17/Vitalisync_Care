import { StatusCodes } from "http-status-codes";

export function notFound(_req, res, _next) {
	res.status(StatusCodes.NOT_FOUND).json({ message: "Route not found" });
}

export function errorHandler(err, _req, res, _next) {
	const status = err.status || StatusCodes.INTERNAL_SERVER_ERROR;
	const message = err.message || "Internal server error";
	const details = err.details || undefined;
	res.status(status).json({ message, details });
}


