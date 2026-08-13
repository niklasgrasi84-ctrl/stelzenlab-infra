import { createHmac, timingSafeEqual } from "node:crypto";

const MAX_CLOCK_SKEW_SECONDS = 5 * 60;

/**
 * HMAC-SHA256 signature check + replay protection (section 36).
 * `signatureHex` is expected as `hex(hmac_sha256(secret, "<timestamp>.<rawBody>"))`
 * — the timestamp is part of the signed payload specifically so an
 * attacker can't just replay an old, validly-signed request forever;
 * combined with the freshness check below, a captured request is only
 * replayable within the skew window.
 */
export function verifyWebhookSignature(rawBody: string, signatureHex: string, timestampHeader: string, secret: string): boolean {
  if (!signatureHex || !timestampHeader) return false;

  const timestamp = Number(timestampHeader);
  if (!Number.isFinite(timestamp)) return false;

  const skewSeconds = Math.abs(Date.now() / 1000 - timestamp);
  if (skewSeconds > MAX_CLOCK_SKEW_SECONDS) return false;

  const expected = createHmac("sha256", secret).update(`${timestampHeader}.${rawBody}`).digest("hex");

  const expectedBuf = Buffer.from(expected, "hex");
  const actualBuf = Buffer.from(signatureHex, "hex");
  if (expectedBuf.length !== actualBuf.length) return false;

  return timingSafeEqual(expectedBuf, actualBuf);
}
