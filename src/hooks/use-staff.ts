import { queryOptions, useQuery } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import { isQueueId, type QueueId } from "@/lib/workflow";

export interface StaffAccess {
  userId: string;
  fullName: string;
  email: string;
  department: string;
  isAdmin: boolean;
  queues: QueueId[];
}

export const staffAccessOptions = queryOptions({
  queryKey: ["staff-access"],
  staleTime: 60_000,
  queryFn: async (): Promise<StaffAccess | null> => {
    const { data: auth } = await supabase.auth.getUser();
    const user = auth.user;
    if (!user) return null;
    const [profile, roles, queues] = await Promise.all([
      supabase.from("profiles").select("full_name, email, department, active").eq("id", user.id).maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", user.id),
      supabase.rpc("my_queues"),
    ]);
    if (!profile.data || !profile.data.active) return null;
    const roleList = (roles.data ?? []).map((row) => row.role);
    if (roleList.length === 0) return null;
    return {
      userId: user.id,
      fullName: profile.data.full_name,
      email: profile.data.email,
      department: profile.data.department,
      isAdmin: roleList.includes("admin"),
      queues: (queues.data ?? []).filter(isQueueId),
    };
  },
});

export interface StaffMember {
  id: string;
  full_name: string;
  email: string;
  department: string;
  active: boolean;
}

export const staffDirectoryOptions = queryOptions({
  queryKey: ["staff-directory"],
  staleTime: 60_000,
  queryFn: async (): Promise<StaffMember[]> => {
    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, email, department, active")
      .order("full_name");
    if (error) throw new Error("The staff list could not be loaded.");
    return data;
  },
});

export function useStaffNames(): (id: string | null) => string {
  const { data } = useQuery(staffDirectoryOptions);
  return (id) => {
    if (id === null) return "System";
    const match = data?.find((member) => member.id === id);
    return match ? match.full_name || match.email : "Former staff member";
  };
}

export const countsOptions = queryOptions({
  queryKey: ["submission-counts"],
  staleTime: 15_000,
  queryFn: async () => {
    const { data, error } = await supabase.rpc("submission_counts");
    if (error) throw new Error("The summary could not be loaded.");
    return data;
  },
});
