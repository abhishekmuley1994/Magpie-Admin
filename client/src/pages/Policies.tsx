import { useState } from "react";
import { Plus, Trash2, Edit2, Shield, Search, ChevronRight, Download, Copy } from "lucide-react";
import { Sidebar } from "@/components/Sidebar";
import { usePolicies, useCreatePolicy, useDeletePolicy, useUpdatePolicy, useGenerateSdk } from "@/hooks/use-policies";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { insertPolicySchema, type Policy } from "@shared/schema";
import { cn } from "@/lib/utils";
import { POLICY_TEMPLATES, groupTemplatesByCategory, type PolicyTemplate } from "@shared/policy-templates";
import { Card } from "@/components/ui/card";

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
  const [sdkPolicyId, setSdkPolicyId] = useState<number | null>(null);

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
                      onClick={() => setSdkPolicyId(policy.id)}
                      data-testid={`button-generate-sdk-${policy.id}`}
                    >
                      <Download className="w-4 h-4 text-muted-foreground" />
                    </Button>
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

        {/* SDK Generation Dialog */}
        <SDKModal 
          policyId={sdkPolicyId}
          onOpenChange={(open) => !open && setSdkPolicyId(null)}
        />
      </main>
    </div>
  );
}

function SDKModal({ policyId, onOpenChange }: { policyId: number | null; onOpenChange: (o: boolean) => void }) {
  const { data: sdk } = useGenerateSdk(policyId || 0);
  const { toast } = useToast();

  const handleCopyToClipboard = () => {
    if (sdk?.code) {
      navigator.clipboard.writeText(sdk.code);
      toast({ title: "Copied!", description: "SDK code copied to clipboard." });
    }
  };

  const handleDownload = () => {
    if (sdk?.code && sdk?.filename) {
      const element = document.createElement("a");
      const file = new Blob([sdk.code], { type: "text/plain" });
      element.href = URL.createObjectURL(file);
      element.download = sdk.filename;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
      toast({ title: "Downloaded!", description: `Saved as ${sdk.filename}` });
    }
  };

  return (
    <Dialog open={!!policyId} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Policy SDK</DialogTitle>
        </DialogHeader>

        {sdk && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Copy this code to integrate the policy into your application. The SDK includes example usage and helper functions.
            </p>

            <div className="bg-muted rounded-lg border border-border overflow-hidden">
              <div className="flex items-center justify-between p-3 border-b border-border bg-muted/50">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-muted-foreground">{sdk.filename}</span>
                  <span className="text-xs px-2 py-0.5 bg-muted rounded font-mono">{sdk.language}</span>
                </div>
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    variant="ghost"
                    onClick={handleCopyToClipboard}
                    data-testid="button-copy-sdk"
                  >
                    <Copy className="w-4 h-4 mr-1" /> Copy
                  </Button>
                  <Button 
                    size="sm" 
                    variant="ghost"
                    onClick={handleDownload}
                    data-testid="button-download-sdk"
                  >
                    <Download className="w-4 h-4 mr-1" /> Download
                  </Button>
                </div>
              </div>
              <pre className="p-4 text-xs overflow-x-auto font-mono text-muted-foreground max-h-96 overflow-y-auto">
                <code>{sdk.code}</code>
              </pre>
            </div>

            <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-900 space-y-2">
              <p className="text-sm font-medium text-blue-900 dark:text-blue-100">Integration Tips</p>
              <ul className="text-xs text-blue-700 dark:text-blue-300 space-y-1 ml-4 list-disc">
                <li>Save the file in your project and import the functions</li>
                <li>Update the API endpoint to point to your AI Judge backend</li>
                <li>Replace placeholder logic with actual ML model calls</li>
                <li>Add error handling for network requests</li>
              </ul>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function PolicyFormDialog({ open, onOpenChange, policy }: { open: boolean, onOpenChange: (o: boolean) => void, policy: Policy | null }) {
  const createMutation = useCreatePolicy();
  const updateMutation = useUpdatePolicy();
  const { toast } = useToast();
  const [selectedTemplate, setSelectedTemplate] = useState<PolicyTemplate | null>(null);
  const [showTemplates, setShowTemplates] = useState(!policy); // Show templates only on create, not edit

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

  const applyTemplate = (template: PolicyTemplate) => {
    setSelectedTemplate(template);
    form.reset({
      name: template.title,
      description: template.description,
      category: template.category,
      severity: template.severity,
      rules: template.rules,
      isEnabled: true,
    });
    setShowTemplates(false);
  };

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
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{policy ? "Edit Policy" : "Create New Policy"}</DialogTitle>
        </DialogHeader>

        {!policy && showTemplates && !selectedTemplate && (
          <TemplateSelector onSelectTemplate={applyTemplate} />
        )}

        {(!showTemplates || policy || selectedTemplate) && (
          <>
            {selectedTemplate && !policy && (
              <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-900 text-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-blue-900 dark:text-blue-100">Template: {selectedTemplate.title}</p>
                    <p className="text-blue-700 dark:text-blue-300 mt-1">{selectedTemplate.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTemplate(null);
                      setShowTemplates(true);
                      form.reset();
                    }}
                    className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200 text-sm font-medium"
                  >
                    Change
                  </button>
                </div>
              </div>
            )}
            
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
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function TemplateSelector({ onSelectTemplate }: { onSelectTemplate: (template: PolicyTemplate) => void }) {
  const grouped = groupTemplatesByCategory(POLICY_TEMPLATES);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  
  return (
    <div className="space-y-6 my-4">
      <p className="text-sm text-muted-foreground">Select a template to get started. All sub-options are enabled by default.</p>
      
      {Array.from(grouped.entries()).map(([group, templates]) => (
        <div key={group}>
          <h3 className="text-sm font-semibold text-foreground mb-3 px-1">{group}</h3>
          <div className="space-y-2">
            {templates.map((template) => (
              <div key={template.id}>
                <Card
                  className="p-4 hover:bg-muted/60 cursor-pointer transition-colors border border-border hover:border-primary/50"
                  onClick={() => {
                    if (template.options?.length) {
                      setExpandedId(expandedId === template.id ? null : template.id);
                    } else {
                      onSelectTemplate(template);
                    }
                  }}
                  data-testid={`button-template-${template.id}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-foreground">{template.title}</h4>
                        <span className={cn(
                          "text-[10px] uppercase font-bold px-1.5 py-0.5 rounded border whitespace-nowrap",
                          template.severity === 'critical' ? "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-900" :
                          template.severity === 'high' ? "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-900" :
                          template.severity === 'medium' ? "bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-900" :
                          "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-900"
                        )}>
                          {template.severity}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">{template.description}</p>
                      {template.options && (
                        <p className="text-xs text-muted-foreground mt-2">{template.options.length} detection options enabled</p>
                      )}
                    </div>
                    <ChevronRight className={cn(
                      "w-5 h-5 text-muted-foreground flex-shrink-0 ml-2 transition-transform",
                      expandedId === template.id && "rotate-90"
                    )} />
                  </div>
                </Card>

                {expandedId === template.id && template.options && (
                  <div className="mt-2 ml-4 p-4 bg-muted/30 rounded-lg border border-border/50 space-y-3">
                    <p className="text-xs font-medium text-muted-foreground uppercase">Detection Options</p>
                    {template.options.map((option) => (
                      <div key={option.id} className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          id={option.id}
                          defaultChecked={option.checked}
                          className="h-4 w-4 rounded border-input cursor-pointer"
                          data-testid={`checkbox-option-${option.id}`}
                        />
                        <label
                          htmlFor={option.id}
                          className="text-sm cursor-pointer font-medium text-foreground"
                        >
                          {option.label}
                        </label>
                      </div>
                    ))}
                    <button
                      onClick={() => onSelectTemplate(template)}
                      className="mt-4 w-full px-3 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors"
                      data-testid={`button-confirm-template-${template.id}`}
                    >
                      Use This Policy
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
