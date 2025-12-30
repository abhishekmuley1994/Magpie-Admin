import { useState } from "react";
import { useProject } from "@/App";
import { useLlmConfigs, useCreateLlmConfig, useDeleteLlmConfig } from "@/hooks/use-llm-configs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BrainCircuit, Trash2, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertLlmConfigSchema, type InsertLlmConfig } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export default function Settings() {
  const { projectId } = useProject();
  const { data: configs, isLoading } = useLlmConfigs(projectId);
  const deleteMutation = useDeleteLlmConfig(projectId);
  const { toast } = useToast();

  const handleDelete = (id: number) => {
    if (confirm("Delete this LLM configuration?")) {
      deleteMutation.mutate(id, {
        onSuccess: () => toast({ title: "Deleted", description: "Config removed." })
      });
    }
  };

  return (
    <div className="p-6 space-y-6">
      <header>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-muted-foreground mt-1">Configure system integrations and preferences.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section>
          <div className="flex items-center justify-between gap-2 mb-4 flex-wrap">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <BrainCircuit className="w-5 h-5 text-primary" />
              LLM Providers
            </h2>
            <AddConfigDialog projectId={projectId} />
          </div>
          
          <div className="space-y-4">
            {isLoading ? <p>Loading...</p> : configs?.map(config => (
              <Card key={config.id} className="p-4 flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-bold text-sm">{config.name}</h3>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className="text-xs px-2 py-0.5 bg-muted rounded-md font-mono text-muted-foreground">{config.provider}</span>
                    <span className="text-xs text-muted-foreground">{config.modelName}</span>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => handleDelete(config.id)} data-testid={`button-delete-config-${config.id}`}>
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </Card>
            ))}
            {configs?.length === 0 && (
              <div className="text-center p-8 border border-dashed border-border rounded-xl text-muted-foreground text-sm">
                No LLM providers configured.
              </div>
            )}
          </div>
        </section>

        <section className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Audit Log Retention</CardTitle>
              <CardDescription>How long to keep system logs.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4">
                <Input type="number" defaultValue={90} className="w-24" data-testid="input-retention-days" />
                <div className="flex items-center text-sm text-muted-foreground">days</div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">API Access</CardTitle>
              <CardDescription>Manage your API keys for external access.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="p-3 bg-muted rounded-lg border border-border flex items-center justify-between gap-2 flex-wrap">
                <code className="text-xs font-mono">sk_live_...9f2a</code>
                <Button variant="outline" size="sm" data-testid="button-roll-key">Roll Key</Button>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}

function AddConfigDialog({ projectId }: { projectId: number }) {
  const createMutation = useCreateLlmConfig(projectId);
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const form = useForm<InsertLlmConfig>({
    resolver: zodResolver(insertLlmConfigSchema),
    defaultValues: {
      name: "",
      provider: "openai",
      modelName: "gpt-4",
      apiKey: "",
      endpoint: "",
      isDefault: false
    }
  });

  const onSubmit = (data: InsertLlmConfig) => {
    createMutation.mutate(data, {
      onSuccess: () => {
        toast({ title: "Config Added", description: "New LLM provider connected." });
        setOpen(false);
        form.reset();
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" data-testid="button-add-provider">
          <Plus className="w-4 h-4 mr-2" /> Add Provider
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add LLM Provider</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Name</label>
            <Input {...form.register("name")} placeholder="My OpenAI Config" data-testid="input-config-name" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Provider</label>
              <select {...form.register("provider")} className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm" data-testid="select-config-provider">
                <option value="openai">OpenAI</option>
                <option value="anthropic">Anthropic</option>
                <option value="local">Local / Custom</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Model Name</label>
              <Input {...form.register("modelName")} placeholder="gpt-4" data-testid="input-config-model" />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">API Key</label>
            <Input {...form.register("apiKey")} type="password" placeholder="sk-..." data-testid="input-config-apikey" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Endpoint (Optional)</label>
            <Input {...form.register("endpoint")} placeholder="https://api.openai.com/v1" data-testid="input-config-endpoint" />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={createMutation.isPending} data-testid="button-connect-provider">Connect</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
