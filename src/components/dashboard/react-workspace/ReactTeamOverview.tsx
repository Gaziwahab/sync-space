import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Bot, Crown, Layers, Palette, Code, Database, TestTube, Bug, Loader2
} from "lucide-react";

interface ReactTeamOverviewProps {
  projectId: string;
  isBuilding: boolean;
}

const roleConfig: Record<string, { icon: React.ElementType; color: string; bg: string; label: string; description: string }> = {
  leader:    { icon: Crown,    color: "text-amber-500",   bg: "bg-amber-500/10",   label: "Boss",               description: "Manages the team and assigns tasks" },
  architect: { icon: Layers,   color: "text-cyan-500",    bg: "bg-cyan-500/10",    label: "Architect",          description: "Designs file structure and component tree" },
  designer:  { icon: Palette,  color: "text-pink-500",    bg: "bg-pink-500/10",    label: "Component Designer", description: "Defines visual system and theme tokens" },
  backend:   { icon: Database, color: "text-indigo-500",  bg: "bg-indigo-500/10",  label: "Data Layer",         description: "Creates typed mock data and utilities" },
  frontend:  { icon: Code,     color: "text-emerald-500", bg: "bg-emerald-500/10", label: "Code Generator",     description: "Writes all React/TSX/CSS files" },
  tester:    { icon: TestTube, color: "text-orange-500",  bg: "bg-orange-500/10",  label: "React Tester",       description: "Static analysis and QA verification" },
  debugger:  { icon: Bug,      color: "text-rose-500",    bg: "bg-rose-500/10",    label: "React Debugger",     description: "Fixes bugs and broken imports" },
};

// Fixed React team roster (we don't query the agents table since these are different from vanilla)
const REACT_TEAM = [
  { id: "boss", name: "Boss", role: "leader" },
  { id: "architect", name: "Architect", role: "architect" },
  { id: "component-designer", name: "Component Designer", role: "designer" },
  { id: "data-layer", name: "Data Layer", role: "backend" },
  { id: "code-generator", name: "Code Generator", role: "frontend" },
  { id: "react-tester", name: "React Tester", role: "tester" },
  { id: "react-debugger", name: "React Debugger", role: "debugger" },
];

export function ReactTeamOverview({ projectId, isBuilding }: ReactTeamOverviewProps) {
  const { data: recentActivity } = useQuery({
    queryKey: ["react-project-activity", projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("project_messages")
        .select("agent_role, content, created_at, message_type")
        .eq("project_id", projectId)
        .order("created_at", { ascending: false });
      if (error) throw error;

      const activityMap = new Map<string, any>();
      data?.forEach(msg => {
        if (!activityMap.has(msg.agent_role) && msg.agent_role !== 'user') {
          activityMap.set(msg.agent_role, msg);
        }
      });
      return activityMap;
    },
    refetchInterval: isBuilding ? 3000 : false,
  });

  const getStatus = (role: string) => {
    if (!isBuilding) return "idle";
    const lastMsg = recentActivity?.get(role);
    if (!lastMsg) return "idle";

    const timeDiff = new Date().getTime() - new Date(lastMsg.created_at).getTime();
    if (timeDiff < 60000) return "active";
    return "done";
  };

  return (
    <div className="flex flex-col h-full bg-background overflow-y-auto">
      <div className="px-4 py-3 border-b border-border bg-muted/20">
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <Bot className="h-4 w-4 text-primary" />
          React AI Team
        </h2>
        <p className="text-xs text-muted-foreground mt-1">
          {isBuilding ? "The team is actively building your React project." : "The team is standing by."}
        </p>
      </div>

      <div className="p-4 grid gap-3 grid-cols-1 md:grid-cols-2 overflow-y-auto">
        {REACT_TEAM.map((agent) => {
          const config = roleConfig[agent.role] || { icon: Bot, color: "text-muted-foreground", bg: "bg-muted", label: agent.name, description: "" };
          const Icon = config.icon;
          const status = getStatus(agent.role);
          const lastActivity = recentActivity?.get(agent.role);

          return (
            <Card key={agent.id} className="clay-panel overflow-hidden border-border/50">
              <div className="p-3">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className={`p-2 rounded-xl ${config.bg} ${config.color} shadow-sm`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-foreground leading-none">{config.label}</h3>
                      <span className="text-[10px] text-muted-foreground">{config.description}</span>
                    </div>
                  </div>
                  <div>
                    {status === "active" && (
                      <Badge variant="outline" className="text-[9px] bg-primary/10 text-primary border-primary/20 animate-pulse">
                        WORKING
                      </Badge>
                    )}
                    {status === "done" && (
                      <Badge variant="outline" className="text-[9px] bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                        FINISHED
                      </Badge>
                    )}
                    {status === "idle" && (
                      <Badge variant="outline" className="text-[9px] text-muted-foreground">
                        IDLE
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="mt-3">
                  <div className="text-xs text-muted-foreground line-clamp-2 min-h-8">
                    {lastActivity && lastActivity.message_type === "status" ? (
                      <span className="italic flex items-center gap-1">
                        {status === "active" && <Loader2 className="h-3 w-3 animate-spin inline" />}
                        {lastActivity.content}
                      </span>
                    ) : lastActivity ? (
                      <span className="text-foreground/80">{lastActivity.content.replace(/```[\s\S]*?```/g, "[Code generated]")}</span>
                    ) : (
                      "Waiting for assignment..."
                    )}
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
