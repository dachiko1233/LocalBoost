package dodo

import (
	"encoding/base64"
	"errors"
	"net/http"
	"strconv"
	"testing"
	"time"
)

func TestVerify(t *testing.T) {
	key := []byte("0123456789abcdef0123456789abcdef")
	secret := "whsec_" + base64.StdEncoding.EncodeToString(key)
	decoded, err := DecodeSecret(secret)
	if err != nil || string(decoded) != string(key) {
		t.Fatalf("DecodeSecret = %q, %v", decoded, err)
	}

	now := time.Unix(1_800_000_000, 0)
	body := []byte(`{"type":"subscription.active"}`)
	headers := func(ts time.Time, sig string) http.Header {
		h := http.Header{}
		h.Set("webhook-id", "msg_1")
		h.Set("webhook-timestamp", strconv.FormatInt(ts.Unix(), 10))
		h.Set("webhook-signature", sig)
		return h
	}
	good := Sign(key, "msg_1", now.Unix(), body)
	other := Sign([]byte("another-key"), "msg_1", now.Unix(), body)

	tests := []struct {
		name string
		h    http.Header
		body []byte
		want error
	}{
		{"valid", headers(now, good), body, nil},
		{"valid among several signatures", headers(now, other+" "+good), body, nil},
		{"clock skew within tolerance", headers(now.Add(-4*time.Minute), Sign(key, "msg_1", now.Add(-4*time.Minute).Unix(), body)), body, nil},
		{"wrong key", headers(now, other), body, ErrBadSignature},
		{"body changed", headers(now, good), []byte(`{"type":"subscription.cancelled"}`), ErrBadSignature},
		{"unknown version", headers(now, "v2,"+good[3:]), body, ErrBadSignature},
		{"too old", headers(now.Add(-6*time.Minute), Sign(key, "msg_1", now.Add(-6*time.Minute).Unix(), body)), body, ErrBadTimestamp},
		{"from the future", headers(now.Add(6*time.Minute), Sign(key, "msg_1", now.Add(6*time.Minute).Unix(), body)), body, ErrBadTimestamp},
		{"missing headers", http.Header{}, body, ErrMissingHeaders},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if err := Verify(key, tt.h, tt.body, now); !errors.Is(err, tt.want) {
				t.Fatalf("Verify = %v, want %v", err, tt.want)
			}
		})
	}
}

func TestDecodeSecretRejectsGarbage(t *testing.T) {
	for _, s := range []string{"", "whsec_", "whsec_not base64!"} {
		if _, err := DecodeSecret(s); err == nil {
			t.Errorf("DecodeSecret(%q) succeeded", s)
		}
	}
}
