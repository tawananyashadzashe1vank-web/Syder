import { useQuery } from "@tanstack/react-query";
import { useHydrated } from "@tanstack/react-router";

import { supabase } from "@/integrations/supabase/client";

/** The signed-in person's id, or null. Only known in the browser, after the page has loaded. */
export function useSessionUserId(): string | null {
  const hydrated = useHydrated();
  const { data } = useQuery({
    queryKey: ["session-user"],
    enabled: hydrated,
    staleTime: 60_000,
    queryFn: async () => {
      const { data: session } = await supabase.auth.getSession();
      return session.session?.user.id ?? null;
    },
  });
  return data ?? null;
}
