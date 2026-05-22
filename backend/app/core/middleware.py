import time
import logging
from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware
from fastapi.responses import JSONResponse

logger = logging.getLogger("shopsphere.middleware")

class APILoggingMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next) -> Response:
        start_time = time.time()
        
        # Log incoming request
        client_host = request.client.host if request.client else "unknown"
        logger.info(f"Incoming: {request.method} {request.url.path} from {client_host}")
        
        try:
            response = await call_next(request)
            duration = time.time() - start_time
            logger.info(f"Outgoing: {request.method} {request.url.path} - Status: {response.status_code} - Duration: {duration:.4f}s")
            return response
        except Exception as exc:
            duration = time.time() - start_time
            logger.error(f"Request failed: {request.method} {request.url.path} - Duration: {duration:.4f}s - Error: {str(exc)}", exc_info=True)
            return JSONResponse(
                status_code=500,
                content={
                    "success": False,
                    "error": "InternalServerError",
                    "message": "An unexpected error occurred on the server.",
                    "details": str(exc) if logging.DEBUG else None
                }
            )
