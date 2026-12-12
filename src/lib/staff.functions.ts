import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { DEPARTMENT_IDS } from "@/lib/workflow";

function requestOrigin(): string {
  const origin = getRequestHeader("origin");
  if (origin) return origin;
  const host = getRequestHeader("host");
  return host ? `https://${host}` : "";
}

const NOT_ADMIN = { ok: false as const, error: "Only administrators can do this." };

export const getSetupState = createServerFn({ method: "GET" }).handler(async () => {
  const { adminExists } = await import("@/lib/staff.server");
  return { needsSetup: !(await adminExists()) };
});

export const startFirstAdminSetup = createServerFn({ method: "POST" }).handler(async () => {
  const { bootstrapFirstAdmin } = await import("@/lib/staff.server");
  return bootstrapFirstAdmin(requestOrigin());
});

export const inviteStaff = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        email: z.email().max(254),
        fullName: z.string().trim().min(2).max(120),
        department: z.enum(DEPARTMENT_IDS),
        admin: z.boolean(),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (isAdmin !== true) return NOT_ADMIN;
    const { inviteStaffMember } = await import("@/lib/staff.server");
    return inviteStaffMember({
      actorId: context.userId,
      email: data.email.toLowerCase(),
      fullName: data.fullName,
      department: data.department,
      admin: data.admin,
      origin: requestOrigin(),
    });
  });

export const updateStaff = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        userId: z.uuid(),
        department: z.enum(DEPARTMENT_IDS),
        active: z.boolean(),
        admin: z.boolean(),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (isAdmin !== true) return NOT_ADMIN;
    const { updateStaffMember } = await import("@/lib/staff.server");
    return updateStaffMember({ actorId: context.userId, ...data });
  });

export const openAttachment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ attachmentId: z.uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    // Read as the signed-in staff member: the row only comes back when their queues allow it.
    const { data: attachment } = await context.supabase
      .from("submission_attachments")
      .select("path, file_name, submission_id")
      .eq("id", data.attachmentId)
      .maybeSingle();
    if (!attachment) return { ok: false as const, error: "You do not have access to this file." };
    const { signedAttachmentUrl } = await import("@/lib/staff.server");
    return signedAttachmentUrl({
      actorId: context.userId,
      submissionId: attachment.submission_id,
      path: attachment.path,
      fileName: attachment.file_name,
    });
  });

export const retryAlert = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ notificationId: z.uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (isAdmin !== true) return NOT_ADMIN;
    const { retryStaffAlert } = await import("@/lib/staff.server");
    return retryStaffAlert(data.notificationId, requestOrigin());
  });
