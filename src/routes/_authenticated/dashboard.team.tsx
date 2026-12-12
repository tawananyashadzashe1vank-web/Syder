import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Input } from "@/components/ui/input";
import { staffAccessOptions, staffDirectoryOptions } from "@/hooks/use-staff";
import { supabase } from "@/integrations/supabase/client";
import { inviteStaff, updateStaff } from "@/lib/staff.functions";
import { DEPARTMENT_IDS, DEPARTMENTS, isDepartmentId, type DepartmentId } from "@/lib/workflow";

export const Route = createFileRoute("/_authenticated/dashboard/team")({
  component: Team,
});

const SELECT = "h-11 rounded-xl border border-input bg-surface px-3 text-sm";

function Team() {
  const queryClient = useQueryClient();
  const access = useQuery(staffAccessOptions);
  const directory = useQuery(staffDirectoryOptions);
  const admins = useQuery({
    queryKey: ["admin-ids"],
    queryFn: async () => {
      const { data, error } = await supabase.from("user_roles").select("user_id").eq("role", "admin");
      if (error) throw new Error("Roles could not be loaded.");
      return data.map((row) => row.user_id);
    },
  });
  const invite = useServerFn(inviteStaff);
  const update = useServerFn(updateStaff);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [department, setDepartment] = useState<DepartmentId>("resources");
  const [admin, setAdmin] = useState(false);

  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["staff-directory"] }),
      queryClient.invalidateQueries({ queryKey: ["admin-ids"] }),
    ]);
  };

  const inviteMutation = useMutation({
    mutationFn: () => invite({ data: { email: email.trim(), fullName: fullName.trim(), department, admin } }),
    onSuccess: async (result) => {
      if (result.ok) {
        toast.success("Invitation sent. They will receive a link to choose a password.");
        setEmail("");
        setFullName("");
        setAdmin(false);
      } else {
        toast.error(result.error);
      }
      await refresh();
    },
    onError: () => toast.error("The invitation could not be sent. Check the name and email."),
  });

  const updateMutation = useMutation({
    mutationFn: (input: { userId: string; department: DepartmentId; active: boolean; admin: boolean }) =>
      update({ data: input }),
    onSuccess: async (result) => {
      if (result.ok) toast.success("Access updated.");
      else toast.error(result.error);
      await refresh();
    },
    onError: () => toast.error("The change could not be saved."),
  });

  if (access.data && !access.data.isAdmin) {
    return (
      <div className="max-w-md">
        <h1 className="text-2xl font-bold">Administrators only</h1>
        <p className="mt-2 text-muted-foreground">Only administrators can manage staff accounts.</p>
      </div>
    );
  }

  const onInvite = (event: FormEvent) => {
    event.preventDefault();
    if (!inviteMutation.isPending) inviteMutation.mutate();
  };
  const adminIds = admins.data ?? [];

  return (
    <div>
      <h1 className="text-3xl font-bold">Staff accounts</h1>
      <p className="mt-1 text-muted-foreground">
        Staff cannot register themselves. Invite them here, choose their department, and deactivate
        access as soon as someone leaves or changes role.
      </p>

      <form onSubmit={onInvite} className="mt-6 grid gap-4 rounded-2xl border border-border bg-card p-5 md:grid-cols-2 xl:grid-cols-[1fr_1fr_auto_auto_auto] xl:items-end">
        <div>
          <label htmlFor="invite-name" className="mb-2 block text-sm font-semibold">
            Full name
          </label>
          <Input id="invite-name" required minLength={2} maxLength={120} value={fullName} onChange={(event) => setFullName(event.target.value)} className="h-11 rounded-xl" />
        </div>
        <div>
          <label htmlFor="invite-email" className="mb-2 block text-sm font-semibold">
            Email
          </label>
          <Input id="invite-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="h-11 rounded-xl" />
        </div>
        <div>
          <label htmlFor="invite-department" className="mb-2 block text-sm font-semibold">
            Department
          </label>
          <select
            id="invite-department"
            className={SELECT}
            value={department}
            onChange={(event) => {
              if (isDepartmentId(event.target.value)) setDepartment(event.target.value);
            }}
          >
            {DEPARTMENT_IDS.map((id) => (
              <option key={id} value={id}>
                {DEPARTMENTS[id].label}
              </option>
            ))}
          </select>
        </div>
        <label className="flex h-11 items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={admin} onChange={(event) => setAdmin(event.target.checked)} className="size-4" />
          Administrator
        </label>
        <button
          type="submit"
          disabled={inviteMutation.isPending}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-ember px-6 text-sm font-semibold text-ember-foreground disabled:opacity-60"
        >
          {inviteMutation.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
          Send invitation
        </button>
        <p className="text-sm text-muted-foreground md:col-span-2 xl:col-span-5">{DEPARTMENTS[department].duties}</p>
      </form>

      <ul className="mt-6 space-y-3">
        {(directory.data ?? []).map((member) => {
          const isAdmin = adminIds.includes(member.id);
          const current: DepartmentId = isDepartmentId(member.department) ? member.department : "technology";
          const self = member.id === access.data?.userId;
          return (
            <li key={member.id} className="grid gap-4 rounded-2xl border border-border bg-card p-5 lg:grid-cols-[minmax(0,1fr)_auto_auto_auto] lg:items-center">
              <div className="min-w-0">
                <p className="truncate font-semibold">
                  {member.full_name || member.email}
                  {self ? <span className="font-normal text-muted-foreground"> (you)</span> : null}
                </p>
                <p className="truncate text-sm text-muted-foreground">
                  {member.email} · {member.active ? "Active" : "Deactivated"}
                </p>
              </div>
              <select
                aria-label={`Department for ${member.full_name || member.email}`}
                className={SELECT}
                value={current}
                disabled={updateMutation.isPending || !member.active}
                onChange={(event) => {
                  if (isDepartmentId(event.target.value)) {
                    updateMutation.mutate({ userId: member.id, department: event.target.value, active: member.active, admin: isAdmin });
                  }
                }}
              >
                {DEPARTMENT_IDS.map((id) => (
                  <option key={id} value={id}>
                    {DEPARTMENTS[id].label}
                  </option>
                ))}
              </select>
              <label className="flex items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  className="size-4"
                  checked={isAdmin}
                  disabled={updateMutation.isPending || self || !member.active}
                  onChange={(event) =>
                    updateMutation.mutate({ userId: member.id, department: current, active: member.active, admin: event.target.checked })
                  }
                />
                Administrator
              </label>
              <button
                type="button"
                disabled={updateMutation.isPending || self}
                onClick={() =>
                  updateMutation.mutate({ userId: member.id, department: current, active: !member.active, admin: isAdmin && !member.active })
                }
                className="rounded-full border border-border px-4 py-2 text-sm font-semibold disabled:opacity-40"
              >
                {member.active ? "Deactivate" : "Reactivate"}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
