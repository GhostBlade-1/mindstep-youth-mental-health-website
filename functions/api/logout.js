import { clearSessionCookie } from "../../server/auth.js";

export async function onRequestPost() {
  return Response.json(
    { ok: true },
    { status: 200, headers: { "Set-Cookie": clearSessionCookie() } }
  );
}
