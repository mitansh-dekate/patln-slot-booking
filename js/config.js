// CONFIG: the only JavaScript file you need to edit.
export const CONFIG = {
  // Supabase: Project Settings -> API
  SUPABASE_URL: "YOUR_SUPABASE_URL",            // e.g. https://abcdxyz.supabase.co
  SUPABASE_ANON_KEY: "YOUR_SUPABASE_ANON_KEY",  // "anon public" key only. Never the service_role key.

  EVENT_DATE: "DD Month 2026",                  // shown at the top of the page
  REFRESH_MS: 15000,                            // backup refresh if live updates drop
};
