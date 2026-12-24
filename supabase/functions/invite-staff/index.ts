import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
  Vary: "Origin",
};

type StaffRole = "staff" | "chairman";

function jsonResponse(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isRole(value: unknown): value is StaffRole {
  return value === "staff" || value === "chairman";
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (request.method !== "POST") {
    return jsonResponse(405, { ok: false, message: "Only POST requests are supported." });
  }

  try {
    const authorization = request.headers.get("Authorization");
    const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
    if (!token || !authorization) {
      return jsonResponse(401, { ok: false, message: "A valid sign-in session is required." });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseAnonKey =
      Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !supabaseAnonKey || !serviceRoleKey) {
      console.error("Staff management function is missing Supabase environment configuration.");
      return jsonResponse(500, { ok: false, message: "Staff management is not configured." });
    }

    const callerClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authorization } },
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data: authData, error: authError } = await callerClient.auth.getUser(token);
    if (authError || !authData.user) {
      return jsonResponse(401, {
        ok: false,
        message: "Your sign-in session is invalid or expired.",
      });
    }

    const { data: callerProfile, error: profileError } = await callerClient
      .from("profiles")
      .select("role")
      .eq("id", authData.user.id)
      .maybeSingle();
    if (profileError) {
      console.error("Could not verify staff-management caller role:", profileError.message);
      return jsonResponse(500, { ok: false, message: "Could not verify your account role." });
    }
    if (callerProfile?.role !== "chairman") {
      return jsonResponse(403, { ok: false, message: "Chairman access is required." });
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return jsonResponse(400, { ok: false, message: "Request body must be valid JSON." });
    }
    if (!isRecord(body)) {
      return jsonResponse(400, { ok: false, message: "Request body must be a JSON object." });
    }

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    if (body.action === "list") {
      const { data: members, error: listError } = await admin
        .from("profiles")
        .select("id, email, full_name, role, created_at")
        .order("created_at", { ascending: true });
      if (listError) {
        console.error("Could not load team profiles:", listError.message);
        return jsonResponse(500, { ok: false, message: "Could not load team members." });
      }
      return jsonResponse(200, { ok: true, members });
    }
    if (body.action !== undefined && body.action !== "invite") {
      return jsonResponse(400, { ok: false, message: "Unsupported staff-management action." });
    }

    const emailValue = body.email;
    const nameValue = body.full_name;
    const roleValue = body.role;
    if (typeof emailValue !== "string" || typeof nameValue !== "string" || !isRole(roleValue)) {
      return jsonResponse(400, {
        ok: false,
        message: "Full name, email, and a valid staff role are required.",
      });
    }

    const email = emailValue.trim().toLowerCase();
    const fullName = nameValue.trim();
    if (
      !fullName ||
      fullName.length > 120 ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return jsonResponse(400, {
        ok: false,
        message: "Enter a valid email address and a full name of 1–120 characters.",
      });
    }

    const { data: inviteData, error: inviteError } = await admin.auth.admin.inviteUserByEmail(
      email,
      { data: { full_name: fullName } },
    );
    if (inviteError) {
      console.error("Could not send staff invite:", inviteError.message);
      return jsonResponse(400, {
        ok: false,
        message: `Could not send the invite: ${inviteError.message}`,
      });
    }
    if (!inviteData.user) {
      return jsonResponse(500, {
        ok: false,
        message: "The invite was initiated but no user record was returned.",
      });
    }

    const { data: member, error: upsertError } = await admin
      .from("profiles")
      .upsert(
        { id: inviteData.user.id, email, full_name: fullName, role: roleValue },
        { onConflict: "id" },
      )
      .select("id, email, full_name, role, created_at")
      .single();
    if (upsertError) {
      const { error: cleanupError } = await admin.auth.admin.deleteUser(inviteData.user.id);
      console.error("Could not save invited user's profile:", upsertError.message);
      if (cleanupError) {
        console.error(
          "Could not remove invited user after profile save failed:",
          cleanupError.message,
        );
      }
      return jsonResponse(500, {
        ok: false,
        message: cleanupError
          ? "The invitation was sent, but the profile could not be saved or cleaned up. Contact support."
          : "The invitation was sent, but the profile could not be saved. The incomplete account was removed.",
      });
    }

    return jsonResponse(201, {
      ok: true,
      message: `Invite sent to ${email}.`,
      member,
    });
  } catch (error) {
    console.error("Unexpected staff-management failure:", error);
    return jsonResponse(500, {
      ok: false,
      message: "An unexpected staff-management error occurred.",
    });
  }
});
