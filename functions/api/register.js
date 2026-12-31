import {
  normalizeEmail,
  isValidEmail,
  hashPassword,
  createSessionCookie,
  checkEnv
} from "../../server/auth.js";

export async function onRequestPost(context) {
  const envError = checkEnv(context.env);
  if (envError) {
    return Response.json({ ok: false, message: envError }, { status: 500 });
  }

  try {
    const body = await context.request.json();
    const email = normalizeEmail(body.email);
    const password = String(body.password || "");

    if (!isValidEmail(email)) {
      return Response.json(
        { ok: false, message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return Response.json(
        { ok: false, message: "Please choose a password with at least 6 characters." },
        { status: 400 }
      );
    }

    const existing = await context.env.DB
      .prepare("SELECT id FROM users WHERE email = ?")
      .bind(email)
      .first();

    if (existing) {
      return Response.json(
        { ok: false, message: "An account with this email already exists. Please sign in instead." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const now = new Date().toISOString();

    const insertResult = await context.env.DB
      .prepare("INSERT INTO users (email, password_hash, created_at, has_submitted) VALUES (?, ?, ?, 0)")
      .bind(email, passwordHash, now)
      .run();

    const userId = insertResult.meta.last_row_id;
    const cookie = await createSessionCookie({ id: userId, email }, context.env.SESSION_SECRET);

    return Response.json(
      { ok: true, user: { email, has_submitted: false } },
      { status: 201, headers: { "Set-Cookie": cookie } }
    );
  } catch (err) {
    return Response.json(
      { ok: false, message: "Could not create account right now. Please try again." },
      { status: 500 }
    );
  }
}
