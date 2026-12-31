import { getSessionFromRequest, checkEnv } from "../../server/auth.js";

export async function onRequestGet(context) {
  const envError = checkEnv(context.env);
  if (envError) {
    return Response.json({ ok: false, authenticated: false, message: envError }, { status: 500 });
  }

  const session = await getSessionFromRequest(context.request, context.env.SESSION_SECRET);
  if (!session) {
    return Response.json({ ok: true, authenticated: false });
  }

  const user = await context.env.DB
    .prepare("SELECT email, has_submitted FROM users WHERE id = ?")
    .bind(session.uid)
    .first();

  if (!user) {
    return Response.json({ ok: true, authenticated: false });
  }

  return Response.json({
    ok: true,
    authenticated: true,
    user: {
      email: user.email,
      has_submitted: Boolean(user.has_submitted)
    }
  });
}
