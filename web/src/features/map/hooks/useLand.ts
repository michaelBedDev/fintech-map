import { useQuery } from "@tanstack/react-query";
import { fetchLand } from "../api/landApi";

export const useLand = () =>
  useQuery({
    queryKey: ["map", "land"],
    queryFn: fetchLand,
    staleTime: Infinity,
  });
