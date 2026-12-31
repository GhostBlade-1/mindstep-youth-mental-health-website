import {
  normalizeEmail,
  isValidEmail,
  verifyPassword,
  createSessionCookie,
  checkEnv,
  getClientIp,
  hashRateKey,
  checkRateLimit,
  clearRateLimit
} from "../../server/auth.js";

const LOGIN_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const LOGIN_IP_LIMIT = 25;
const LOGIN_IP_EMAIL_LIMIT = 5;
const LOGIN_EMAIL_LIMIT = 10;

export async function onRequestPost(context) {
  const envError = checkEnv(context.env);
  if (envError) {
    return Response.json({ ok: false, message: envError }, { status: 500 });
  }

  try {
    const clientIp = getClientIp(context.request);
    const ipKey = await hashRateKey("login_ip", clientIp, context.env.SESSION_SECRET);
    const ipRate = await checkRateLimit(context.env, ipKey, LOGIN_IP_LIMIT, LOGIN_WINDOW_MS);

    if (!ipRate.allowed) {
      return Response.json(
        { ok: false, message: "Too many sign-in attempts. Please wait a few minutes and try again." },
        { status: 429, headers: { "Retry-After": String(ipRate.retryAfter) } }
      );
    }

    const body = await context.request.json();
    const email = normalizeEmail(body.email);
    const password = String(body.password || "");

    if (!isValidEmail(email) || !password) {
      return Response.json(
        { ok: false, message: "Please enter both your email address and password." },
        { status: 400 }
      );
    }

    const ipEmailKey = await hashRateKey("login_ip_email", `${clientIp}::${email}`, context.env.SESSION_SECRET);
    const ipEmailRate = await checkRateLimit(context.env, ipEmailKey, LOGIN_IP_EMAIL_LIMIT, LOGIN_WINDOW_MS);
    if (!ipEmailRate.allowed) {
      return Response.json(
        { ok: false, message: "Too many sign-in attempts for this account. Please wait a few minutes and try again." },
        { status: 429, headers: { "Retry-After": String(ipEmailRate.retryAfter) } }
      );
    }

    const emailKey = await hashRateKey("login_email", email, context.env.SESSION_SECRET);
    const emailRate = await checkRateLimit(context.env, emailKey, LOGIN_EMAIL_LIMIT, LOGIN_WINDOW_MS);
    if (!emailRate.allowed) {
      return Response.json(
        { ok: false, message: "Too many sign-in attempts for this account. Please wait a few minutes and try again." },
        { status: 429, headers: { "Retry-After": String(emailRate.retryAfter) } }
      );
    }

    const user = await context.env.DB
      .prepare("SELECT id, email, password_hash, has_submitted FROM users WHERE email = ?")
      .bind(email)
      .first();

    if (!user) {
      return Response.json(
        { ok: false, message: "Incorrect email or password." },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(password, user.password_hash);
    if (!valid) {
      return Response.json(
        { ok: false, message: "Incorrect email or password." },
        { status: 401 }
      );
    }

    await clearRateLimit(context.env, ipEmailKey);
    await clearRateLimit(context.env, emailKey);

    const cookie = await createSessionCookie({ id: user.id, email: user.email }, context.env.SESSION_SECRET);

    return Response.json(
      {
        ok: true,
        user: {
          email: user.email,
          has_submitted: Boolean(user.has_submitted)
        }
      },
      { status: 200, headers: { "Set-Cookie": cookie } }
    );
  } catch (err) {
    return Response.json(
      { ok: false, message: "Could not sign in right now. Please try again." },
      { status: 500 }
    );
  }
}
