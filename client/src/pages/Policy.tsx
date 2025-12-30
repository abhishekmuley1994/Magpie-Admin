import { useState } from "react";
import { Download, Copy, Shield, ArrowLeft, ChevronDown } from "lucide-react";
import { useProject } from "@/App";
import { usePolicies, useUpdatePolicy, useGenerateSdk } from "@/hooks/use-policies";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { insertPolicySchema, type Policy } from "@shared/schema";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { POLICY_TEMPLATES, groupTemplatesByCategory, type PolicyTemplate } from "@shared/policy-templates";
import { Card } from "@/components/ui/card";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";

const formSchema = insertPolicySchema.extend({
  severity: z.enum(['low', 'medium', 'high', 'critical']),
});

type PolicyFormData = z.infer<typeof formSchema>;

export default function Policy() {
  const { projectId } = useProject();
  const { data: policies, isLoading } = usePolicies(projectId);
  const policy = policies?.[0]; // Get the first (and only) policy
  const { toast } = useToast();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [sdkPolicyId, setSdkPolicyId] = useState<number | null>(null);
  const [, setLocation] = useLocation();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!policy) {
    return (
      <div className="p-6 space-y-6">
        <div>
          <Button variant="ghost" size="sm" onClick={() => setLocation("/projects")} className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Projects
          </Button>
          <h1 className="text-2xl font-bold">Policy</h1>
          <p className="text-muted-foreground mt-1">Loading your content moderation policy...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Shield className="w-6 h-6 text-primary" />
            Policy
          </h1>
          <p className="text-muted-foreground mt-1">{policy.description}</p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline"
            onClick={() => setSdkPolicyId(policy.id)}
            data-testid="button-generate-sdk"
          >
            <Download className="w-4 h-4 mr-2" /> SDK
          </Button>
          <Button 
            onClick={() => setIsEditOpen(true)}
            data-testid="button-edit-policy"
          >
            Edit Policy
          </Button>
        </div>
      </div>

      <PolicyViewer />

      <PolicyFormDialog 
        projectId={projectId}
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        policy={policy}
      />

      <SDKModal 
        policyId={sdkPolicyId}
        onOpenChange={(open) => !open && setSdkPolicyId(null)}
      />
    </div>
  );
}

function PolicyViewer() {
  const policyTemplates = POLICY_TEMPLATES.filter(t => t.category_group !== 'Observability');
  const grouped = groupTemplatesByCategory(policyTemplates);
  const [selectedOptions, setSelectedOptions] = useState<Set<string>>(
    () => new Set(policyTemplates.flatMap(t => t.options?.filter(o => o.checked).map(o => o.id) || []))
  );

  const toggleOption = (optionId: string) => {
    const newSelected = new Set(selectedOptions);
    if (newSelected.has(optionId)) {
      newSelected.delete(optionId);
    } else {
      newSelected.add(optionId);
    }
    setSelectedOptions(newSelected);
  };

  const tabsArray = Array.from(grouped.entries());
  const getTabKey = (categoryGroup: string) => categoryGroup.toLowerCase().replace(/\s+/g, '-').replace(/[&/]/g, '');

  return (
    <Card className="overflow-hidden">
      <Tabs defaultValue={getTabKey(tabsArray[0]?.[0] || "")} className="w-full">
        <TabsList className="w-full rounded-none border-b bg-transparent p-0 h-auto" data-testid="tabs-policy-categories">
          {tabsArray.map(([categoryGroup]) => (
            <TabsTrigger 
              key={categoryGroup}
              value={getTabKey(categoryGroup)}
              className="rounded-none border-b-2 border-transparent px-6 py-4 font-semibold text-foreground data-[state=active]:border-primary data-[state=active]:bg-transparent"
              data-testid={`tab-${getTabKey(categoryGroup)}`}
            >
              {categoryGroup}
            </TabsTrigger>
          ))}
        </TabsList>

        {tabsArray.map(([categoryGroup, templates]) => (
          <TabsContent key={categoryGroup} value={getTabKey(categoryGroup)} className="p-0 m-0">
            <Accordion type="multiple" defaultValue={templates.map(t => t.id)} className="w-full">
              {templates.map((template) => (
                <AccordionItem key={template.id} value={template.id} className="border-t border-border/50 first:border-t-0">
                  <AccordionTrigger className="px-6 py-3 hover:no-underline hover:bg-muted/20 transition-colors group text-sm" data-testid={`accordion-template-${template.id}`}>
                    <div className="flex items-start gap-3 text-left w-full">
                      <ChevronDown className="h-4 w-4 transition-transform group-data-[state=open]:rotate-180 mt-0.5 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <h4 className="font-medium text-foreground">{template.title}</h4>
                          <span className={cn(
                            "text-[10px] uppercase font-bold px-1.5 py-0.5 rounded border whitespace-nowrap",
                            template.severity === 'critical' ? "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300" :
                            template.severity === 'high' ? "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300" :
                            template.severity === 'medium' ? "bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300" :
                            "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300"
                          )}>
                            {template.severity}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">{template.description}</p>
                      </div>
                    </div>
                  </AccordionTrigger>
                  
                  <AccordionContent className="px-6 py-3 bg-muted/10">
                    <div className="space-y-3">
                      <p className="text-sm text-foreground font-medium">Description:</p>
                      <div className="text-sm text-muted-foreground whitespace-pre-wrap font-mono bg-background rounded p-3 border border-border/50">
                        {template.rules}
                      </div>
                      
                      {template.options && template.options.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-sm text-foreground font-medium">Detection Options:</p>
                          <div className="space-y-2">
                            {template.options.map((option) => {
                              const isSelected = selectedOptions.has(option.id);
                              return (
                                <div key={option.id} className="flex items-center gap-3 p-2 rounded bg-background border border-border/30 hover:bg-muted/10 transition-colors cursor-pointer" onClick={() => toggleOption(option.id)}>
                                  <input
                                    type="checkbox"
                                    id={option.id}
                                    checked={isSelected}
                                    onChange={(e) => {
                                      e.stopPropagation();
                                      toggleOption(option.id);
                                    }}
                                    className="h-4 w-4 rounded border-input cursor-pointer"
                                    data-testid={`checkbox-option-${option.id}`}
                                  />
                                  <label htmlFor={option.id} className="text-sm text-foreground cursor-pointer font-medium flex-1">
                                    {option.label}
                                  </label>
                                  {isSelected && (
                                    <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 rounded border border-green-200 dark:border-green-900">
                                      Enabled
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </TabsContent>
        ))}
      </Tabs>
    </Card>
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
              Copy this code to integrate the policy into your application.
            </p>

            <div className="bg-muted rounded-lg border border-border overflow-hidden">
              <div className="flex items-center justify-between gap-2 p-3 border-b border-border bg-muted/50">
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
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function PolicyFormDialog({ projectId, open, onOpenChange, policy }: { projectId: number, open: boolean, onOpenChange: (o: boolean) => void, policy: Policy }) {
  const updateMutation = useUpdatePolicy(projectId);
  const { toast } = useToast();

  const form = useForm<PolicyFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: policy.name,
      description: policy.description,
      category: policy.category,
      severity: policy.severity as any,
      rules: policy.rules,
      isEnabled: policy.isEnabled,
    }
  });

  const onSubmit = (data: PolicyFormData) => {
    updateMutation.mutate({ id: policy.id, ...data }, {
      onSuccess: () => {
        toast({ title: "Policy updated", description: "Changes saved successfully." });
        onOpenChange(false);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Policy</DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Policy Name</label>
            <Input {...form.register("name")} placeholder="e.g. Master Policy" data-testid="input-policy-name" />
            {form.formState.errors.name && <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>}
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Category</label>
              <Input {...form.register("category")} placeholder="e.g. master" data-testid="input-policy-category" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Severity</label>
              <select 
                {...form.register("severity")}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                data-testid="select-policy-severity"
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
            <Input {...form.register("description")} placeholder="Brief description" data-testid="input-policy-description" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Rules (Natural Language)</label>
            <textarea 
              {...form.register("rules")}
              className="flex min-h-[200px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              placeholder="Describe the rule logic..."
              data-testid="textarea-policy-rules"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={updateMutation.isPending} data-testid="button-save-policy">
              {updateMutation.isPending ? "Saving..." : "Save Policy"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
