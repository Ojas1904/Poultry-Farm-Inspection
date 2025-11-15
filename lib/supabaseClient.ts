import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://ooyzzulprhfpopoprrhg.supabase.com";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9veXp6dWxwcmhmcG9wb3BycmhnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg1NjI1MzAsImV4cCI6MjA3NDEzODUzMH0.nIxAb8Ej6Gw27l4_uAWchA1Vm4_wx0S9haazwpR6jvg";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

