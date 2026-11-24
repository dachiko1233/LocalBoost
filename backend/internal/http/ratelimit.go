package http

import (
	"net/http"
	"strconv"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
	"golang.org/x/time/rate"
)

// ipLimiter is a per-IP token bucket. Idle entries are dropped after an hour.
type ipLimiter struct {
	mu      sync.Mutex
	perHour int
	clients map[string]*client
	lastGC  time.Time
}

type client struct {
	limiter *rate.Limiter
	seen    time.Time
}

func newIPLimiter(perHour int) *ipLimiter {
	return &ipLimiter{perHour: perHour, clients: map[string]*client{}, lastGC: time.Now()}
}

func (l *ipLimiter) allow(ip string) bool {
	l.mu.Lock()
	defer l.mu.Unlock()
	now := time.Now()
	if now.Sub(l.lastGC) > 10*time.Minute {
		for k, c := range l.clients {
			if now.Sub(c.seen) > time.Hour {
				delete(l.clients, k)
			}
		}
		l.lastGC = now
	}
	c, ok := l.clients[ip]
	if !ok {
		every := rate.Every(time.Hour / time.Duration(l.perHour))
		c = &client{limiter: rate.NewLimiter(every, l.perHour)}
		l.clients[ip] = c
	}
	c.seen = now
	return c.limiter.Allow()
}

func (l *ipLimiter) middleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		if !l.allow(c.ClientIP()) {
			c.Header("Retry-After", strconv.Itoa(int((time.Hour / time.Duration(l.perHour)).Seconds())))
			writeError(c, http.StatusTooManyRequests, codeRateLimited,
				"Too many requests. Please try again a little later.", nil)
			return
		}
		c.Next()
	}
}
