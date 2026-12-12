import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { sendStaffAlert } from "@/lib/submissions.server";
import { isQueueId } from "@/lib/workflow";

/** The designated SYDER inbox. The first administrator account is created for this address only. */
export const DESIGNATED_ADMIN_EMAIL = "tamirirasympathyzimuto@gmail.com";

type Result = { ok: true } | { ok: false; error: string };

async function findUserIdByEmail(email: string): Promise<string | null> {
  for (let page = 1; page <= 10; page += 1) {
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: 200 });
    if (error) return null;
    const match = data.users.find((user) => user.email?.toLowerCase() === email.toLowerCase());
    if (match) return match.id;
    if (data.users.length < 200) return null;
  }
  return null;
}

async function inviteOrFind(email: string, origin: string): Promise<{ id: string } | { error: string }> {
  const invite = await supabaseAdmin.auth.admin.inviteUserByEmail(email, {
    redirectTo: `${origin}/set-password`,
  });
  if (!invite.error && invite.data.user) return { id: invite.data.user.id };
  const existing = await findUserIdByEmail(email);
  if (existing !== null) return { id: existing };
  console.error("staff invite failed", invite.error?.message);
  return { error: "The invitation could not be sent. Please try again in a few minutes." };
}

async function grantAccess(input: {
  userId: string;
  email: string;
  fullName: string;
  department: string;
  admin: boolean;
}): Promise<Result> {
  const profile = await supabaseAdmin.from("profiles").upsert({
    id: input.userId,
    email: input.email,
    full_name: input.fullName,
    department: input.department,
    active: true,
  });
  if (profile.error) return { ok: false, error: "The staff profile could not be saved." };
  const roles: { user_id: string; role: "admin" | "staff" }[] = [
    { user_id: input.userId, role: "staff" },
  ];
  if (input.admin) roles.push({ user_id: input.userId, role: "admin" });
  const saved = await supabaseAdmin
    .from("user_roles")
    .upsert(roles, { onConflict: "user_id,role", ignoreDuplicates: true });
  if (saved.error) return { ok: false, error: "The staff role could not be saved." };
  return { ok: true };
}

export async function adminExists(): Promise<boolean> {
  const { count } = await supabaseAdmin
    .from("user_roles")
    .select("id", { count: "exact", head: true })
    .eq("role", "admin");
  return (count ?? 0) > 0;
}

/** One-time setup: only works while no administrator exists, and only for the designated inbox. */
export async function bootstrapFirstAdmin(origin: string): Promise<Result> {
  if (await adminExists()) return { ok: false, error: "An administrator already exists." };
  const user = await inviteOrFind(DESIGNATED_ADMIN_EMAIL, origin);
  if ("error" in user) return { ok: false, error: user.error };
  const granted = await grantAccess({
    userId: user.id,
    email: DESIGNATED_ADMIN_EMAIL,
    fullName: "SYDER Administrator",
    department: "executive",
    admin: true,
  });
  if (!granted.ok) return granted;
  await supabaseAdmin
    .from("activity_log")
    .insert({ actor_id: user.id, action: "first_admin_created", details: {} });
  return { ok: true };
}

export async function inviteStaffMember(input: {
  actorId: string;
  email: string;
  fullName: string;
  department: string;
  admin: boolean;
  origin: string;
}): Promise<Result> {
  const user = await inviteOrFind(input.email, input.origin);
  if ("error" in user) return { ok: false, error: user.error };
  const granted = await grantAccess({
    userId: user.id,
    email: input.email,
    fullName: input.fullName,
    department: input.department,
    admin: input.admin,
  });
  if (!granted.ok) return granted;
  await supabaseAdmin.auth.admin.updateUserById(user.id, { ban_duration: "none" });
  await supabaseAdmin.from("activity_log").insert({
    actor_id: input.actorId,
    action: "staff_invited",
    details: { staff: input.fullName, department: input.department, admin: input.admin },
  });
  return { ok: true };
}

export async function updateStaffMember(input: {
  actorId: string;
  userId: string;
  department: string;
  active: boolean;
  admin: boolean;
}): Promise<Result> {
  if (input.actorId === input.userId && (!input.active || !input.admin)) {
    return { ok: false, error: "You cannot remove your own administrator access." };
  }
  const { data: before } = await supabaseAdmin
    .from("profiles")
    .select("full_name")
    .eq("id", input.userId)
    .maybeSingle();
  if (!before) return { ok: false, error: "That staff member was not found." };
  const updated = await supabaseAdmin
    .from("profiles")
    .update({ department: input.department, active: input.active })
    .eq("id", input.userId);
  if (updated.error) return { ok: false, error: "The change could not be saved." };
  if (input.admin && input.active) {
    await supabaseAdmin
      .from("user_roles")
      .upsert([{ user_id: input.userId, role: "admin" }], { onConflict: "user_id,role", ignoreDuplicates: true });
  } else {
    await supabaseAdmin.from("user_roles").delete().eq("user_id", input.userId).eq("role", "admin");
  }
  // Signing a deactivated person out everywhere: block the account itself, not just the role.
  await supabaseAdmin.auth.admin.updateUserById(input.userId, {
    ban_duration: input.active ? "none" : "876000h",
  });
  await supabaseAdmin.from("activity_log").insert({
    actor_id: input.actorId,
    action: input.active ? "staff_updated" : "staff_deactivated",
    details: { staff: before.full_name, department: input.department, admin: input.admin && input.active },
  });
  return { ok: true };
}

export async function signedAttachmentUrl(input: {
  actorId: string;
  submissionId: string;
  path: string;
  fileName: string;
}): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  const { data, error } = await supabaseAdmin.storage
    .from("attachments")
    .createSignedUrl(input.path, 60, { download: input.fileName });
  if (error || !data) return { ok: false, error: "The file could not be opened." };
  await supabaseAdmin.from("activity_log").insert({
    submission_id: input.submissionId,
    actor_id: input.actorId,
    action: "attachment_opened",
    details: { file: input.fileName },
  });
  return { ok: true, url: data.signedUrl };
}

export async function retryStaffAlert(notificationId: string, origin: string): Promise<Result> {
  const { data: notification } = await supabaseAdmin
    .from("notifications")
    .select("id, status, attempts, submission_id")
    .eq("id", notificationId)
    .maybeSingle();
  if (!notification) return { ok: false, error: "That alert was not found." };
  if (notification.status === "sent") return { ok: true };
  const { data: submission } = await supabaseAdmin
    .from("submissions")
    .select("id, queue, reference, created_at")
    .eq("id", notification.submission_id)
    .maybeSingle();
  if (!submission || submission.reference === null || !isQueueId(submission.queue)) {
    return { ok: false, error: "The submission for this alert was not found." };
  }
  const sent = await sendStaffAlert({
    notificationId: notification.id,
    queue: submission.queue,
    reference: submission.reference,
    submissionId: submission.id,
    receivedAt: new Date(submission.created_at).toUTCString(),
    origin,
    attempt: notification.attempts + 1,
  });
  return sent ? { ok: true } : { ok: false, error: "The alert still could not be sent." };
}
