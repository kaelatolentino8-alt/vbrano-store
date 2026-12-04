
const SUPABASE_URL = "https://yzuhomkggyhljjnbhthy.supabase.co";
const SUPABASE_KEY = "sb_publishable_peGgRQyk_nSy-NjVaxtKjA_YVcpTLpi";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

console.log("vbráno Supabase connection:", supabaseClient);
