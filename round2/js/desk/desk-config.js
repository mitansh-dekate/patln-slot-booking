// DESK CONFIG: the login id "admin" is turned into admin@<EMAIL_DOMAIN> behind the scenes.
// The user you create in Supabase (Authentication -> Users) must use this same email.
export const DESK = {
  EMAIL_DOMAIN: "patln.example.com",
  REFRESH_MS: 10000,   // backup refresh in case the live connection drops
};
