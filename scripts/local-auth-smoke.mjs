// LO-02.4. Local synthetic smoke test only. Run with Node 22:
// node --env-file=.env.local scripts/local-auth-smoke.mjs
// Never use an admin or secret key. No token, session, key or OTP is printed.
import { createClient } from "@supabase/supabase-js";
import { createInterface } from "node:readline/promises";
import { randomUUID } from "node:crypto";

const url = process.env.VITE_SUPABASE_URL?.trim();
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
const ownerEmail = "form-owner@example.com";
const allowed = new Set(["http://127.0.0.1:15321", "http://localhost:15321"]);

let origin;
try {
  const endpoint = new URL(url);
  if (
    endpoint.pathname !== "/" ||
    endpoint.search ||
    endpoint.hash ||
    endpoint.username ||
    endpoint.password
  ) {
    throw new Error("unexpected URL");
  }
  origin = endpoint.origin;
} catch {
  console.error("STOP: VITE_SUPABASE_URL must be the FORM local API URL.");
  process.exit(1);
}
if (!allowed.has(origin) || !key?.startsWith("sb_publishable_")) {
  console.error(
    "STOP: this script accepts only the FORM loopback API on port 15321 and a publishable key.",
  );
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});

const terminal = createInterface({
  input: process.stdin,
  output: process.stdout,
});
let signedIn = false;

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

try {
  // No data is read by an unauthenticated browser.
  const anonymous = await supabase.from("profiles").select("user_id").limit(1);
  assert(
    anonymous.error?.code === "42501",
    "FAIL: anonymous profile read did not return the expected permission denial.",
  );
  console.log("PASS 1 — Anonymous profile read denied.");

  // Deliberately ask the LOCAL server to create a new synthetic account.
  // If this unexpectedly succeeds, stop and inspect local Auth users.
  // This is not a real user or real email delivery.
  const unknownEmail =
    "form-unregistered-" + randomUUID().slice(0, 12) + "@example.com";
  const signupAttempt = await supabase.auth.signUp({
    email: unknownEmail,
    password: randomUUID() + "!Aa9",
  });
  console.log(
    "Signup diagnostic:",
    signupAttempt.error?.code ?? "NO_ERROR",
    signupAttempt.error?.status ?? "",
  );
  assert(
    signupAttempt.error?.code === "signup_disabled",
    "FAIL: local public signup did not return signup_disabled. Review the Auth configuration and inspect local synthetic Auth users.",
  );
  const otpSignupAttempt = await supabase.auth.signInWithOtp({
    email: unknownEmail,
    options: { shouldCreateUser: true },
  });
  assert(
    ["signup_disabled", "otp_disabled"].includes(otpSignupAttempt.error?.code),
    "FAIL: OTP-based public account creation did not return the expected disabled error.",
  );
  console.log(
    "PASS 2 — Public password and OTP signup disabled (local synthetic address).",
  );

  const request = await supabase.auth.signInWithOtp({
    email: ownerEmail,
    options: { shouldCreateUser: false },
  });
  assert(
    !request.error,
    "FAIL: OTP request rejected. Confirm the synthetic owner exists, email is confirmed, and local mail settings are correct. Wait for the resend cooldown if necessary.",
  );
  console.log("PASS 3 — OTP request accepted for the provisioned local owner.");
  console.log(
    "Open FORM Mailpit at http://127.0.0.1:15324 and read the newest sign-in email.",
  );
  const code = (
    await terminal.question(
      "Enter the six-digit code here in your local terminal: ",
    )
  ).trim();
  assert(/^\d{6}$/.test(code), "FAIL: expected a six-digit code.");
  const verify = await supabase.auth.verifyOtp({
    email: ownerEmail,
    token: code,
    type: "email",
  });
  assert(
    !verify.error && verify.data.session && verify.data.user,
    "FAIL: OTP verification was rejected. Request a fresh code.",
  );
  signedIn = true;
  const verified = await supabase.auth.getUser();
  assert(
    !verified.error && verified.data.user?.email === ownerEmail,
    "FAIL: server did not confirm the expected synthetic owner.",
  );
  console.log("PASS 4 — OTP verified and owner identity checked.");

  // No profile data is inserted by this script. An empty owner result is valid.
  const profile = await supabase.from("profiles").select("user_id").limit(1);
  assert(
    !profile.error &&
      (profile.data ?? []).every(
        (row) => row.user_id === verified.data.user.id,
      ),
    "FAIL: authenticated profile read did not return only owned rows.",
  );
  console.log("PASS 5 — Authenticated profile access works.");

  const logout = await supabase.auth.signOut({ scope: "local" });
  assert(!logout.error, "FAIL: sign-out rejected.");
  signedIn = false;
  const session = await supabase.auth.getSession();
  assert(
    !session.error && !session.data.session,
    "FAIL: an active local session remains.",
  );
  const afterLogout = await supabase
    .from("profiles")
    .select("user_id")
    .limit(1);
  assert(
    afterLogout.error?.code === "42501",
    "FAIL: signed-out profile read did not return the expected permission denial.",
  );
  console.log("PASS 6 — Session cleared; signed-out profile read denied.");
  console.log("LOCAL AUTH SMOKE TEST PASSED — 6/6 checks.");
} catch (error) {
  console.error(
    error?.message?.startsWith("FAIL:")
      ? error.message
      : "FAIL: local authentication test encountered an unexpected error.",
  );
  process.exitCode = 1;
} finally {
  if (signedIn) {
    try {
      await supabase.auth.signOut({ scope: "local" });
    } catch {}
  }
  terminal.close();
}
