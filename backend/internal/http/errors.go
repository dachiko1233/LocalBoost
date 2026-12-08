package http

import "github.com/gin-gonic/gin"

// Error codes used in the JSON error format { "error": { code, message, details } }.
const (
	codeValidation    = "VALIDATION_ERROR"
	codeNotFound      = "NOT_FOUND"
	codeRateLimited   = "RATE_LIMITED"
	codeUpstream      = "UPSTREAM_ERROR"
	codeNotConfigured = "NOT_CONFIGURED"
	codeInternal      = "INTERNAL_ERROR"
	codeUnauthorized  = "UNAUTHORIZED"
	codeForbidden     = "FORBIDDEN"
)

func writeError(c *gin.Context, status int, code, message string, details map[string]any) {
	if details == nil {
		details = map[string]any{}
	}
	c.AbortWithStatusJSON(status, gin.H{"error": gin.H{
		"code":    code,
		"message": message,
		"details": details,
	}})
}
