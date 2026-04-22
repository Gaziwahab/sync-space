import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface UsageStats {
  total_tokens: number;
  prompt_tokens: number;
  completion_tokens: number;
  by_provider: Record<string, {
    total: number;
    prompt: number;
    completion: number;
  }>;
  recent_logs: any[];
}

export const useUsageStats = () => {
  return useQuery({
    queryKey: ["usage-stats"],
    queryFn: async (): Promise<UsageStats> => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // Fetch all logs for the user
      const { data, error } = await supabase
        .from("api_usage_log")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const stats: UsageStats = {
        total_tokens: 0,
        prompt_tokens: 0,
        completion_tokens: 0,
        by_provider: {},
        recent_logs: data || [],
      };

      if (data) {
        data.forEach((log) => {
          stats.total_tokens += log.total_tokens || 0;
          stats.prompt_tokens += log.prompt_tokens || 0;
          stats.completion_tokens += log.completion_tokens || 0;

          if (!stats.by_provider[log.provider]) {
            stats.by_provider[log.provider] = {
              total: 0,
              prompt: 0,
              completion: 0,
            };
          }

          stats.by_provider[log.provider].total += log.total_tokens || 0;
          stats.by_provider[log.provider].prompt += log.prompt_tokens || 0;
          stats.by_provider[log.provider].completion += log.completion_tokens || 0;
        });
      }

      return stats;
    },
  });
};
