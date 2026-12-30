import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

let client;

export function isSupabaseConfigured() {
  if (!url || !publishableKey) {
    return false;
  }

  if (!publishableKey.startsWith("sb_publishable_")) {
    return false;
  }

  try {
    const endpoint = new URL(url);

    const isLocal =
      endpoint.hostname === "localhost" || endpoint.hostname === "127.0.0.1";

    return (
      endpoint.protocol === "https:" ||
      (endpoint.protocol === "http:" && isLocal)
    );
  } catch {
    return false;
  }
}

export function getSupabaseClient() {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase environment is not configured correctly.");
  }

  if (!client) {
    client = createClient(url, publishableKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    });
  }

  return client;
}
