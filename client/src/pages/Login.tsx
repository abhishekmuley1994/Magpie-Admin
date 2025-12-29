import { Button } from "@/components/ui/button";
import { Code } from "lucide-react";

export default function Login() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full text-center space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="flex justify-center">
          <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center shadow-2xl shadow-primary/30 rotate-3">
            <Code className="text-primary-foreground w-8 h-8" />
          </div>
        </div>
        
        <div className="space-y-2">
          <h1 className="text-4xl font-display font-bold tracking-tight">Magpie Admin</h1>
          <p className="text-muted-foreground text-lg">AI Governance & Policy Management</p>
        </div>

        <div className="bg-card border border-border p-8 rounded-2xl shadow-xl space-y-6">
          <p className="text-sm text-muted-foreground">Sign in to access your dashboard.</p>
          <Button onClick={handleLogin} size="lg" className="w-full gap-2 text-base h-12">
            Login with Replit
          </Button>
        </div>

        <p className="text-xs text-muted-foreground">
          Protected by Enterprise Grade Security
        </p>
      </div>
    </div>
  );
}
