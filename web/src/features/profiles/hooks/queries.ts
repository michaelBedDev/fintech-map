import { queryOptions, useQuery } from "@tanstack/react-query";
import { useSession } from "@/features/auth";
import { profilesApi } from "../api/profilesApi";
import type { Profile } from "../model/profile";

const FIVE_MINUTES = 5 * 60 * 1000;

export const profilesQuery = queryOptions({
  queryKey: ["profiles", "list"],
  queryFn: profilesApi.list,
  staleTime: FIVE_MINUTES,
});

export const meQuery = (userId: string | undefined) =>
  queryOptions({
    queryKey: ["profiles", "me", userId],
    queryFn: profilesApi.me,
    enabled: userId !== undefined,
    staleTime: Infinity,
  });

export const useProfiles = () => useQuery(profilesQuery);

const count = (profiles: Profile[]) => profiles.length;

export const useProfileCount = () => useQuery({ ...profilesQuery, select: count });

/** Perfil propio; sin datos si no hay sesión. */
export function useMe() {
  const { user } = useSession();
  return useQuery(meQuery(user?.id));
}
