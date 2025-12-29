import { useState } from "react";
import { Plus, Trash2, Edit2, Shield, Search } from "lucide-react";
import { Sidebar } from "@/components/Sidebar";
import { usePolicies, useCreatePolicy, useDeletePolicy, useUpdatePolicy } from "@/hooks/use-policies";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { insertPolicySchema, type Policy } from "@shared/schema";
import { cn } from "@/lib/utils";

// Form schema based on insertPolicySchema but with required fields explicitly handled
const formSchema = insertPolicySchema.extend({
  severity: z.enum(['low', 'medium', 'high', 'critical']),
});

type PolicyFormData = z.infer<typeof formSchema>;

export default function Policies() {
  const { data: policies, isLoading } = usePolicies();
  const [search, setSearch] = useState("");
  const { toast } = useToast();
  const deleteMutation = useDeletePolicy();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<Policy | null>(null);

  const filteredPolicies = policies?.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this policy?")) {
      deleteMutation.mutate(id, {
        onSuccess: () => toast({ title: "Policy deleted", description: "The policy has been removed." }),
        onError: () => toast({ title: "Error", description: "Could not delete policy.", variant: "destructive" })
      });
    }
  };

  return (
    <div className="flex min-h-screen bg-muted/30">
      <Sidebar />
      <main className="flex-1 ml-64 p-8 animate-in fade-in duration-500">
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold">Policy Manager</h1>
            <p className="text-muted-foreground mt-1">Configure content moderation rules.</p>
          </div>
          <Button onClick={() => setIsCreateOpen(true)} className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground">
            <Plus className="w-4 h-4" /> Create Policy
          </Button>
        </header>

        <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
          <div className="p-4 border-b border-border bg-muted/20 flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Search policies..." 
                className="pl-9 bg-background"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="text-sm text-muted-foreground ml-auto">
              {filteredPolicies?.length} policies active
            </div>
          </div>

          <div className="divide-y divide-border">
            {isLoading ? (
              <div className="p-8 text-center text-muted-foreground">Loading policies...</div>
            ) : filteredPolicies?.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">No policies found.</div>
            ) : (
              filteredPolicies?.map((policy) => (
                <div key={policy.id} className="p-4 hover:bg-muted/30 transition-colors flex items-center justify-between group">
                  <div className="flex items-start gap-4">
                    <div className={cn(
                      "p-2 rounded-lg mt-1",
                      policy.isEnabled ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" : "bg-gray-100 text-gray-500"
                    )}>
                      <Shield className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-foreground">{policy.name}</h3>
                        <span className={cn(
                          "text-[10px] uppercase font-bold px-1.5 py-0.5 rounded border",
                          policy.severity === 'critical' ? "bg-red-100 text-red-700 border-red-200" :
                          policy.severity === 'high' ? "bg-orange-100 text-orange-700 border-orange-200" :
                          "bg-blue-100 text-blue-700 border-blue-200"
                        )}>
                          {policy.severity}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-1">{policy.description}</p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                        <span className="px-2 py-0.5 bg-muted rounded-full font-mono">{policy.category}</span>
                        <span>v{policy.version}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => setEditingPolicy(policy)}
                    >
                      <Edit2 className="w-4 h-4 text-muted-foreground" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => handleDelete(policy.id)}
                      className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Create/Edit Dialog */}
        <PolicyFormDialog 
          open={isCreateOpen || !!editingPolicy} 
          onOpenChange={(open) => {
            if (!open) {
              setIsCreateOpen(false);
              setEditingPolicy(null);
            }
          }}
          policy={editingPolicy}
        />
      </main>
    </div>
  );
}

function PolicyFormDialog({ open, onOpenChange, policy }: { open: boolean, onOpenChange: (o: boolean) => void, policy: Policy | null }) {
  const createMutation = useCreatePolicy();
  const updateMutation = useUpdatePolicy();
  const { toast } = useToast();

  const form = useForm<PolicyFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: policy ? {
      name: policy.name,
      description: policy.description,
      category: policy.category,
      severity: policy.severity as any,
      rules: policy.rules,
      isEnabled: policy.isEnabled,
    } : {
      name: "",
      description: "",
      category: "general",
      severity: "medium",
      rules: "",
      isEnabled: true,
    }
  });

  // Reset form when policy changes (switching between create/edit)
  if (policy && form.getValues("name") !== policy.name) {
    form.reset({
      name: policy.name,
      description: policy.description,
      category: policy.category,
      severity: policy.severity as any,
      rules: policy.rules,
      isEnabled: policy.isEnabled,
    });
  }

  const onSubmit = (data: PolicyFormData) => {
    if (policy) {
      updateMutation.mutate({ id: policy.id, ...data }, {
        onSuccess: () => {
          toast({ title: "Policy updated", description: "Changes saved successfully." });
          onOpenChange(false);
        }
      });
    } else {
      createMutation.mutate(data, {
        onSuccess: () => {
          toast({ title: "Policy created", description: "New policy is now active." });
          onOpenChange(false);
          form.reset();
        }
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{policy ? "Edit Policy" : "Create New Policy"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Policy Name</label>
            <Input {...form.register("name")} placeholder="e.g. Hate Speech Detection" />
            {form.formState.errors.name && <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>}
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Category</label>
              <Input {...form.register("category")} placeholder="e.g. harmful" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Severity</label>
              <select 
                {...form.register("severity")}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Description</label>
            <Input {...form.register("description")} placeholder="Brief description of what this catches" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Rules (Natural Language)</label>
            <textarea 
              {...form.register("rules")}
              className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="Describe the rule logic for the AI to follow..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
              {createMutation.isPending || updateMutation.isPending ? "Saving..." : "Save Policy"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
