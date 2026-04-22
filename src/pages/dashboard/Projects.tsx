import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { FolderKanban, Plus, MoreVertical, Pencil, Trash2, Loader2, Hammer, Atom, Globe } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

interface Project {
  id: string;
  name: string;
  description: string | null;
  status: string;
  tech_stack: string;
  created_at: string;
  updated_at: string;
}

const Projects = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Project | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [techStack, setTechStack] = useState("react");

  const { data: projects, isLoading } = useQuery({
    queryKey: ["projects"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Project[];
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      const { data, error } = await supabase.from("projects").insert({
        name,
        description: description || null,
        tech_stack: techStack,
        user_id: user.id,
      }).select("id").single();
      if (error) throw error;
      return data.id as string;
    },
    onSuccess: (newId) => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      toast.success(techStack === "react" ? "React project created! ⚛️" : "Project created");
      closeDialog();
      // Auto-navigate to workspace for React projects
      if (techStack === "react") {
        navigate(`/dashboard/projects/${newId}`);
      }
    },
    onError: (e) => toast.error(e.message),
  });

  const updateMutation = useMutation({
    mutationFn: async () => {
      if (!editing) return;
      const { error } = await supabase
        .from("projects")
        .update({ 
          name, 
          description: description || null,
          tech_stack: techStack 
        })
        .eq("id", editing.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      toast.success("Project updated");
      closeDialog();
    },
    onError: (e) => toast.error(e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("projects").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      toast.success("Project deleted");
      setDeleteId(null);
    },
    onError: (e) => toast.error(e.message),
  });

  const openCreate = () => {
    setEditing(null);
    setName("");
    setDescription("");
    setTechStack("react");
    setDialogOpen(true);
  };

  const openEdit = (p: Project) => {
    setEditing(p);
    setName(p.name);
    setDescription(p.description ?? "");
    setTechStack(p.tech_stack || "react");
    setDialogOpen(true);
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setEditing(null);
    setName("");
    setDescription("");
    setTechStack("react");
  };

  const handleSubmit = () => {
    if (!name.trim()) return toast.error("Name is required");
    editing ? updateMutation.mutate() : createMutation.mutate();
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-foreground">Projects</h1>
          <p className="text-muted-foreground mt-1">Manage your workspace projects</p>
        </div>
        <Button onClick={openCreate} className="clay-btn">
          <Plus className="h-4 w-4 mr-2" /> New Project
        </Button>
      </div>

      {projects?.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[50vh] text-center clay-panel rounded-3xl p-12 max-w-2xl mx-auto shadow-xl border border-white/5">
          <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 shadow-inner">
            <FolderKanban className="h-10 w-10 text-primary" />
          </div>
          <h2 className="text-2xl font-bold mb-3 tracking-tight">No projects yet</h2>
          <p className="text-muted-foreground mb-8 text-lg">Create your first project to give your AI team some work!</p>
          <Button onClick={openCreate} className="clay-btn px-8 py-6 text-base">
            <Plus className="h-5 w-5 mr-2" /> Create First Project
          </Button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects?.map((p) => (
            <Card key={p.id} className="clay-panel border border-white/5 p-5 flex flex-col gap-4 hover:-translate-y-1 hover:shadow-2xl transition-all duration-300 interactive group">
              <div className="flex items-start justify-between">
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-lg truncate group-hover:text-primary transition-colors">{p.name}</h3>
                  {p.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{p.description}</p>
                  )}
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="shrink-0 h-8 w-8">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => openEdit(p)}>
                      <Pencil className="h-4 w-4 mr-2" /> Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="text-destructive focus:text-destructive"
                      onClick={() => setDeleteId(p.id)}
                    >
                      <Trash2 className="h-4 w-4 mr-2" /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div className="flex items-center justify-between mt-auto">
                <Badge variant="secondary" className="text-xs">{p.status}</Badge>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    className="clay-btn h-8 text-xs px-4"
                    onClick={() => navigate(`/dashboard/projects/${p.id}`)}
                  >
                    <Hammer className="h-3 w-3 mr-1" /> Build
                  </Button>
                  <span className="text-xs text-muted-foreground">
                    {new Date(p.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Project" : "New Project"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="space-y-2">
              <Label className="text-sm font-bold text-muted-foreground ml-1 uppercase tracking-wider">Project Identity</Label>
              <Input
                placeholder="Project name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
                className="clay-inset border-0 h-12 text-base focus-visible:ring-1 focus-visible:ring-primary/50"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-bold text-muted-foreground ml-1 uppercase tracking-wider">Prompt</Label>
              <Textarea
                placeholder="Give your AI a prompt to build your project..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="clay-inset border-0 text-base focus-visible:ring-1 focus-visible:ring-primary/50"
              />
            </div>

            <div className="space-y-3">
              <Label className="text-sm font-bold text-muted-foreground ml-1 uppercase tracking-wider">Framework</Label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setTechStack("react")}
                  className={`p-4 rounded-2xl flex flex-col items-center justify-center gap-2 transition-all duration-300 border-2 ${
                    techStack === "react" 
                      ? "bg-primary/10 border-primary shadow-[0_0_15px_rgba(249,115,22,0.2)]" 
                      : "bg-muted/30 border-transparent hover:bg-muted/50"
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${techStack === "react" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                    <Atom className="h-6 w-6" />
                  </div>
                  <span className={`font-bold ${techStack === "react" ? "text-primary" : "text-muted-foreground"}`}>React</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTechStack("vanilla")}
                  className={`p-4 rounded-2xl flex flex-col items-center justify-center gap-2 transition-all duration-300 border-2 ${
                    techStack === "vanilla" 
                      ? "bg-primary/10 border-primary shadow-[0_0_15px_rgba(249,115,22,0.2)]" 
                      : "bg-muted/30 border-transparent hover:bg-muted/50"
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${techStack === "vanilla" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                    <Globe className="h-6 w-6" />
                  </div>
                  <span className={`font-bold ${techStack === "vanilla" ? "text-primary" : "text-muted-foreground"}`}>HTML CSS</span>
                </button>
              </div>

              <div className="flex items-center gap-3 mt-4 pt-4 border-t border-border/50">
                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">Coming Soon:</span>
                <div className="flex gap-2">
                  <Badge variant="outline" className="opacity-40 grayscale pointer-events-none text-[10px] bg-transparent">Next.js</Badge>
                  <Badge variant="outline" className="opacity-40 grayscale pointer-events-none text-[10px] bg-transparent">Vue</Badge>
                  <Badge variant="outline" className="opacity-40 grayscale pointer-events-none text-[10px] bg-transparent">Svelte</Badge>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" className="clay-panel" onClick={closeDialog}>Cancel</Button>
            <Button className="clay-btn" onClick={handleSubmit} disabled={isSaving}>
              {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editing ? "Save" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete project?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The project will be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && deleteMutation.mutate(deleteId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Projects;
