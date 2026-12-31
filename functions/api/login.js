import {
  normalizeEmail,
  isValidEmail,
  verifyPassword,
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

    if (!isValidEmail(email) || !password) {
      return Response.json(
        { ok: false, message: "Please enter both your email address and password." },
        { status: 400 }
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
