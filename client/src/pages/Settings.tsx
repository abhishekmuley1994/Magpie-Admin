import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { useLlmConfigs, useCreateLlmConfig, useDeleteLlmConfig } from "@/hooks/use-llm-configs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BrainCircuit, Trash2, Key, Database, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertLlmConfigSchema, type InsertLlmConfig } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export default function Settings() {
  const { data: configs, isLoading } = useLlmConfigs();
  const deleteMutation = useDeleteLlmConfig();
  const { toast } = useToast();

  const handleDelete = (id: number) => {
    if (confirm("Delete this LLM configuration?")) {
      deleteMutation.mutate(id, {
        onSuccess: () => toast({ title: "Deleted", description: "Config removed." })
      });
    }
  };

  return (
    <div className="flex min-h-screen bg-muted/30">
      <Sidebar />
      <main className="flex-1 ml-64 p-8 animate-in fade-in duration-500">
        <header className="mb-8">
          <h1 className="text-3xl font-display font-bold">Settings</h1>
          <p className="text-muted-foreground mt-1">Configure system integrations and preferences.</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* LLM Integrations */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold font-display flex items-center gap-2">
                <BrainCircuit className="w-5 h-5 text-primary" />
                LLM Providers
              </h2>
              <AddConfigDialog />
            </div>
            
            <div className="space-y-4">
              {isLoading ? <p>Loading...</p> : configs?.map(config => (
                <div key={config.id} className="bg-card border border-border rounded-xl p-4 flex items-center justify-between shadow-sm">
                  <div>
                    <h3 className="font-bold text-sm">{config.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs px-2 py-0.5 bg-muted rounded-md font-mono text-muted-foreground">{config.provider}</span>
                      <span className="text-xs text-muted-foreground">{config.modelName}</span>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(config.id)} className="text-destructive">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
              {configs?.length === 0 && (
                <div className="text-center p-8 border border-dashed border-border rounded-xl text-muted-foreground text-sm">
                  No LLM providers configured.
                </div>
              )}
            </div>
          </section>

          {/* General System Settings */}
          <section className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Audit Log Retention</CardTitle>
                <CardDescription>How long to keep system logs.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4">
                  <Input type="number" defaultValue={90} className="w-24" />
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
                <div className="p-3 bg-muted rounded-lg border border-border flex items-center justify-between">
                  <code className="text-xs font-mono">sk_live_...9f2a</code>
                  <Button variant="outline" size="sm">Roll Key</Button>
                </div>
              </CardContent>
            </Card>
          </section>
        </div>
      </main>
    </div>
  );
}

function AddConfigDialog() {
  const createMutation = useCreateLlmConfig();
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
        <Button size="sm" variant="outline" className="gap-2">
          <Plus className="w-4 h-4" /> Add Provider
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add LLM Provider</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Name</label>
            <Input {...form.register("name")} placeholder="My OpenAI Config" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Provider</label>
              <select {...form.register("provider")} className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm">
                <option value="openai">OpenAI</option>
                <option value="anthropic">Anthropic</option>
                <option value="local">Local / Custom</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Model Name</label>
              <Input {...form.register("modelName")} placeholder="gpt-4" />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">API Key</label>
            <Input {...form.register("apiKey")} type="password" placeholder="sk-..." />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Endpoint (Optional)</label>
            <Input {...form.register("endpoint")} placeholder="https://api.openai.com/v1" />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={createMutation.isPending}>Connect</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
