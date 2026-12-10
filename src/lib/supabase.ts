import { PUBLIC_SUPABASE_PUBLISHABLE_KEY, PUBLIC_SUPABASE_URL } from "astro:env/client";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/** Row shape of public.diary_entries, see supabase/schema.sql */
export interface DiaryEntry {
	id: string;
	entry_date: string; // YYYY-MM-DD
	title: string;
	content: string;
	created_at: string;
	updated_at: string;
}

/**
 * Browser-only client. The publishable key is safe to ship to the client:
 * access to diary rows is restricted by Row Level Security, not by this key.
 * null when the env variables are not set (e.g. CI builds without them).
 */
export const supabase: SupabaseClient | null =
	PUBLIC_SUPABASE_URL && PUBLIC_SUPABASE_PUBLISHABLE_KEY
		? createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY)
		: null;
