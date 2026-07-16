import { createClient } from "@supabase/supabase-js";
const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const email = process.argv[2]; const flag = process.argv[3] === "true";
const { error } = await s.from("profiles").update({ must_change_password: flag }).eq("email", email);
console.log(error ? "ERR "+error.message : `must_change_password=${flag} for ${email}`);
