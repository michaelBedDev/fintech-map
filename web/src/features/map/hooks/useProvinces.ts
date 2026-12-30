import { useQuery } from "@tanstack/react-query";
import { fetchProvinces } from "../api/provincesApi";

export const useProvinces = () =>
  useQuery({
    queryKey: ["map", "provinces"],
    queryFn: fetchProvinces,
    staleTime: Infinity,
  });
