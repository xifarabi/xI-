// Edge Function: backup codes for Supabase TOTP two-step sign-in.
// Actions (POST JSON { action }):
//   status   -> { remaining }                     (any signed-in session)
//   generate -> { codes: ["XXXXX-XXXXX", ...] }  (needs an aal2 session, i.e. authenticator already passed)
//   use      -> { ok: true }  with { code }       (signed-in aal1 session; turns the authenticator OFF)
//
// Secrets needed: BACKUP_CODE_PEPPER (random, 32+ chars). SUPABASE_URL and
// SUPABASE_SERVICE_ROLE_KEY are provided automatically by Supabase.
import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const ALPHABET = "ABCDEFGHJKMNPQRSTVWXYZ23456789"; // 30 symbols, no look-alikes
const CODE_COUNT = 10;
const CODE_LEN = 10; // about 49 bits each
const MAX_FAILS = 5;
const LOCK_MINUTES = 15;

const admin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false, autoRefreshToken: false } },
);

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "Content-Type": "application/json" },
  });
}

function normalize(s: string) {
  return s.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

function newCode() {
  const limit = 256 - (256 % ALPHABET.length); // rejection sampling, no modulo bias
  let out = "";
  while (out.length < CODE_LEN) {
    for (const b of crypto.getRandomValues(new Uint8Array(16))) {
      if (b < limit && out.length < CODE_LEN) out += ALPHABET[b % ALPHABET.length];
    }
  }
  return out;
}

const pretty = (c: string) => c.slice(0, 5) + "-" + c.slice(5);

async function hashCode(userId: string, code: string) {
  const pepper = Deno.env.get("BACKUP_CODE_PEPPER");
  if (!pepper || pepper.length < 16) throw new Error("BACKUP_CODE_PEPPER is not set"); // fail closed
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(pepper),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(userId + ":" + code));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function aalOf(jwt: string): string | null {
  try {
    const p = jwt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(p.padEnd(p.length + ((4 - (p.length % 4)) % 4), "="))).aal ?? null;
  } catch {
    return null;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json(405, { error: "Method not allowed." });

  try {
    const jwt = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
    if (!jwt) return json(401, { error: "Please sign in first." });
    const { data: u, error: ue } = await admin.auth.getUser(jwt); // verifies the token with Supabase Auth
    if (ue || !u?.user) return json(401, { error: "Please sign in again." });
    const userId = u.user.id;

    let body: Record<string, unknown> = {};
    try {
      body = await req.json();
    } catch { /* empty body */ }
    const action = body.action;

    // ---- status ----
    if (action === "status") {
      const { count, error } = await admin
        .from("mfa_backup_codes")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .is("used_at", null);
      if (error) throw error;
      return json(200, { remaining: count ?? 0 });
    }

    // ---- generate ----
    if (action === "generate") {
      if (aalOf(jwt) !== "aal2") {
        return json(403, { error: "Sign in with your authenticator code first." });
      }
      const codes = Array.from({ length: CODE_COUNT }, newCode);
      const rows = await Promise.all(
        codes.map(async (c) => ({ user_id: userId, code_hash: await hashCode(userId, c) })),
      );
      const del = await admin.from("mfa_backup_codes").delete().eq("user_id", userId);
      if (del.error) throw del.error;
      const ins = await admin.from("mfa_backup_codes").insert(rows);
      if (ins.error) throw ins.error;
      return json(200, { codes: codes.map(pretty) });
    }

    // ---- use ----
    if (action === "use") {
      const code = normalize(String(body.code ?? ""));
      if (code.length !== CODE_LEN) return json(400, { error: "Enter the full backup code." });

      const { data: att } = await admin
        .from("mfa_backup_attempts")
        .select("failed, locked_until")
        .eq("user_id", userId)
        .maybeSingle();
      if (att?.locked_until && new Date(att.locked_until) > new Date()) {
        return json(429, { error: `Too many tries. Wait ${LOCK_MINUTES} minutes and try again.` });
      }

      // Atomically claim the code: only one request can flip used_at from null.
      const hash = await hashCode(userId, code);
      const { data: claimed, error: ce } = await admin
        .from("mfa_backup_codes")
        .update({ used_at: new Date().toISOString() })
        .eq("user_id", userId)
        .eq("code_hash", hash)
        .is("used_at", null)
        .select("id");
      if (ce) throw ce;

      if (!claimed?.length) {
        const failed = (att?.failed ?? 0) + 1;
        const lock = failed >= MAX_FAILS;
        await admin.from("mfa_backup_attempts").upsert({
          user_id: userId,
          failed: lock ? 0 : failed,
          locked_until: lock ? new Date(Date.now() + LOCK_MINUTES * 60_000).toISOString() : null,
        });
        return json(400, {
          error: lock
            ? `Too many wrong codes. Wait ${LOCK_MINUTES} minutes.`
            : "Wrong or already used backup code.",
        });
      }

      try {
        const { data: fl, error: fe } = await admin.auth.admin.mfa.listFactors({ userId });
        if (fe) throw fe;
        for (const f of fl?.factors ?? []) {
          if (f.factor_type === "totp") {
            const { error: de } = await admin.auth.admin.mfa.deleteFactor({ id: f.id, userId });
            if (de) throw de;
          }
        }
      } catch (e) {
        // Could not turn the authenticator off: give the code back so the user can retry.
        await admin.from("mfa_backup_codes").update({ used_at: null }).eq("id", claimed[0].id);
        throw e;
      }

      // Authenticator is off now, so leftover codes are meaningless: remove them.
      await admin.from("mfa_backup_codes").delete().eq("user_id", userId);
      await admin.from("mfa_backup_attempts").delete().eq("user_id", userId);
      return json(200, { ok: true });
    }

    return json(400, { error: "Unknown action." });
  } catch (e) {
    console.error(e);
    return json(500, { error: "Something went wrong. Please try again." });
  }
});
