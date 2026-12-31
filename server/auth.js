/* Shared authentication, crypto & rate-limiting helpers for Cloudflare Pages Functions */

const encoder = new TextEncoder();
const SESSION_COOKIE_NAME = "mindstep_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export function normalizeEmail(raw) {
  return String(raw || "").trim().toLowerCase();
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 254;
}

function bytesToHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex) {
  const arr = new Uint8Array(hex.length / 2);
  for (let i = 0; i < arr.length; i++) {
    arr[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return arr;
}

function base64UrlEncode(str) {
  const bytes = encoder.encode(str);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlDecode(b64url) {
  const padded = b64url.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((b64url.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/* PBKDF2-SHA256 password hashing (100,000 iterations, random 16-byte salt) */
export async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits"]
  );
  const derived = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
    keyMaterial,
    256
  );
  return `${bytesToHex(salt)}:${bytesToHex(new Uint8Array(derived))}`;
}

export async function verifyPassword(password, storedHash) {
  const parts = String(storedHash || "").split(":");
  if (parts.length !== 2) return false;
  const [saltHex, expectedHex] = parts;
  const salt = hexToBytes(saltHex);
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits"]
  );
  const derived = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
    keyMaterial,
    256
  );
  const actualHex = bytesToHex(new Uint8Array(derived));
  return timingSafeEqual(actualHex, expectedHex);
}

/* One-way salted hash so survey answers stay separated from plain email addresses */
export async function computeUserHash(email, secret) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    encoder.encode(`${normalizeEmail(email)}::${secret}`)
  );
  return bytesToHex(new Uint8Array(digest));
}

async function signHmac(message, secret) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return bytesToHex(new Uint8Array(sig));
}

export async function createSessionCookie(user, secret) {
  const payload = {
    uid: user.id,
    email: user.email,
    exp: Date.now() + SESSION_TTL_SECONDS * 1000
  };
  const encoded = base64UrlEncode(JSON.stringify(payload));
  const sig = await signHmac(encoded, secret);
  const token = `${encoded}.${sig}`;
  return `${SESSION_COOKIE_NAME}=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${SESSION_TTL_SECONDS}`;
}

export function clearSessionCookie() {
  return `${SESSION_COOKIE_NAME}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`;
}

export async function getSessionFromRequest(request, secret) {
  const cookieHeader = request.headers.get("Cookie") || "";
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${SESSION_COOKIE_NAME}=([^;]+)`));
  if (!match) return null;

  const parts = match[1].split(".");
  if (parts.length !== 2) return null;

  const [encoded, sig] = parts;
  const expectedSig = await signHmac(encoded, secret);
  if (!timingSafeEqual(sig, expectedSig)) return null;

  try {
    const payload = JSON.parse(base64UrlDecode(encoded));
    if (!payload.uid || !payload.email || Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function checkEnv(env) {
  if (!env.DB) {
    return "Database not bound. Bind Cloudflare D1 database 'mindstep-db' as variable 'DB' in Pages Settings.";
  }
  if (!env.SESSION_SECRET || String(env.SESSION_SECRET).length < 16) {
    return "Missing SESSION_SECRET. Add a random secret (16+ characters) under Pages Settings -> Variables and Secrets.";
  }
  return null;
}

/* ==================== RATE LIMITING (D1-BACKED) ==================== */
export function getClientIp(request) {
  const cfIp = request.headers.get("CF-Connecting-IP");
  if (cfIp) return cfIp.trim();
  const xff = request.headers.get("X-Forwarded-For") || "";
  const first = xff.split(",")[0].trim();
  return first || "unknown";
}

export async function hashRateKey(scope, identifier, secret) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    encoder.encode(`rl::${scope}::${identifier}::${secret}`)
  );
  return `${scope}:${bytesToHex(new Uint8Array(digest))}`;
}

export async function checkRateLimit(env, key, limit, windowMs) {
  const now = Date.now();
  const nextReset = now + windowMs;

  const row = await env.DB.prepare(`
    INSERT INTO rate_limits (key, count, reset_at)
    VALUES (?, 1, ?)
    ON CONFLICT(key) DO UPDATE SET
      count = CASE WHEN rate_limits.reset_at <= ? THEN 1 ELSE rate_limits.count + 1 END,
      reset_at = CASE WHEN rate_limits.reset_at <= ? THEN ? ELSE rate_limits.reset_at END
    RETURNING count, reset_at
  `).bind(key, nextReset, now, now, nextReset).first();

  const count = Number(row && row.count ? row.count : 1);
  const resetAt = Number(row && row.reset_at ? row.reset_at : nextReset);

  if (count > limit) {
    const retryAfter = Math.max(1, Math.ceil((resetAt - now) / 1000));
    return { allowed: false, retryAfter };
  }

  // Opportunistic cleanup of expired rate-limit entries
  if (Math.random() < 0.05) {
    env.DB.prepare("DELETE FROM rate_limits WHERE reset_at <= ?").bind(now).run().catch(() => {});
  }

  return { allowed: true, retryAfter: 0 };
}

export async function clearRateLimit(env, key) {
  await env.DB.prepare("DELETE FROM rate_limits WHERE key = ?").bind(key).run().catch(() => {});
}
