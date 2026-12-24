import { createClient } from "@supabase/supabase-js";

import type { MissionSubmission } from "@/lib/missions";

export type ProfileRole = "chairman" | "staff";

export type StaffProfile = {
  id: string;
  email: string | null;
  full_name: string | null;
  role: ProfileRole;
  created_at: string;
};

type MissionReportRow = MissionSubmission & { created_at: string };
type MissionReportInsert = Omit<MissionReportRow, "id" | "created_at"> & {
  id?: string;
  created_at?: string;
};

export type VolunteerSubmissionRow = {
  id: string;
  name: string;
  location: string;
  skill: string;
  contact: string;
  created_at: string;
  email?: string | null;
  country?: string | null;
  phone?: string | null;
  whatsapp_number?: string | null;
  role?: string | null;
  interest?: string | null;
};

type Table<Row, Insert, Update> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

type OutreachDatabase = {
  public: {
    Tables: {
      profiles: Table<
        StaffProfile,
        Omit<StaffProfile, "created_at"> & { created_at?: string },
        Partial<Omit<StaffProfile, "id">>
      >;
      missions_reports: Table<MissionReportRow, MissionReportInsert, Partial<MissionReportInsert>>;
      volunteer_submissions: Table<
        VolunteerSubmissionRow,
        Omit<VolunteerSubmissionRow, "id" | "created_at"> & {
          id?: string;
          created_at?: string;
        },
        Partial<VolunteerSubmissionRow>
      >;
    };
    Views: Record<never, never>;
    Functions: Record<never, never>;
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};

const supabaseUrl = import.meta.env["VITE_SUPABASE_URL"];
const supabaseKey =
  import.meta.env["VITE_SUPABASE_ANON_KEY"] || import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.");
}

const isBrowser = typeof window !== "undefined";

export const supabase = createClient<OutreachDatabase>(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: isBrowser,
    autoRefreshToken: isBrowser,
    detectSessionInUrl: isBrowser,
  },
});
