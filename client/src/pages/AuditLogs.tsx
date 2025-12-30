import { useState } from "react";
import { useProject } from "@/App";
import { useAuditLogs } from "@/hooks/use-audit-logs";
import { format } from "date-fns";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card } from "@/components/ui/card";
import { FileText, LogIn, LogOut, Plus, Edit2, Trash2, CheckCircle, Download, Settings } from "lucide-react";
import { type AuditLog } from "@shared/schema";

const actionLabels: { [key: string]: string } = {
  'login': 'User Login',
  'logout': 'User Logout',
  'create_policy': 'Policy Created',
  'update_policy': 'Policy Updated',
  'delete_policy': 'Policy Deleted',
  'review_decision': 'Review Decision',
  'policy_export': 'Policy Exported',
  'settings_change': 'Settings Changed',
};

const ActionIcon = ({ action }: { action: string }) => {
  const iconClass = "w-4 h-4";
  switch(action) {
    case 'login': return <LogIn className={iconClass} />;
    case 'logout': return <LogOut className={iconClass} />;
    case 'create_policy': return <Plus className={iconClass} />;
    case 'update_policy': return <Edit2 className={iconClass} />;
    case 'delete_policy': return <Trash2 className={iconClass} />;
    case 'review_decision': return <CheckCircle className={iconClass} />;
    case 'policy_export': return <Download className={iconClass} />;
    case 'settings_change': return <Settings className={iconClass} />;
    default: return <FileText className={iconClass} />;
  }
};

export default function AuditLogs() {
  const { projectId } = useProject();
  const { data: logs, isLoading } = useAuditLogs(projectId);
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  return (
    <div className="p-6 space-y-6">
      <header>
        <h1 className="text-2xl font-bold">Audit Logs</h1>
        <p className="text-muted-foreground mt-1">Track all system actions and changes.</p>
      </header>

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-muted-foreground">Loading audit logs...</div>
        ) : logs?.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-muted-foreground">
            <FileText className="w-12 h-12 mb-4 opacity-50" />
            <p className="font-medium">No audit logs yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-muted/30">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-xs uppercase text-muted-foreground">Timestamp</th>
                  <th className="px-4 py-3 text-left font-semibold text-xs uppercase text-muted-foreground">User ID</th>
                  <th className="px-4 py-3 text-left font-semibold text-xs uppercase text-muted-foreground">Action</th>
                  <th className="px-4 py-3 text-left font-semibold text-xs uppercase text-muted-foreground">IP Address</th>
                  <th className="px-4 py-3 text-left font-semibold text-xs uppercase text-muted-foreground">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {logs?.map((log) => (
                  <tr 
                    key={log.id} 
                    onClick={() => setSelectedLog(log)}
                    className="hover:bg-muted/20 transition-colors cursor-pointer"
                    data-testid={`row-audit-${log.id}`}
                  >
                    <td className="px-4 py-3">
                      <span className="text-xs font-mono text-muted-foreground">
                        {log.createdAt ? format(new Date(log.createdAt), 'MMM d, yyyy HH:mm:ss') : '-'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-mono text-muted-foreground">{log.userId?.substring(0, 8)}...</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <ActionIcon action={log.action} />
                        <span className="text-xs font-semibold">{actionLabels[log.action] || log.action}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-muted-foreground">{log.ipAddress || '-'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-muted-foreground truncate max-w-xs block">
                        {log.details ? JSON.stringify(log.details).substring(0, 50) + '...' : '-'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <AuditLogDetailModal 
        log={selectedLog} 
        open={!!selectedLog} 
        onOpenChange={(open) => !open && setSelectedLog(null)} 
      />
    </div>
  );
}

function AuditLogDetailModal({ log, open, onOpenChange }: { log: AuditLog | null, open: boolean, onOpenChange: (o: boolean) => void }) {
  if (!log) return null;

  const actionLabel = actionLabels[log.action] || log.action;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Audit Log Details
          </DialogTitle>
        </DialogHeader>

        <div className="py-4 space-y-6">
          <div className="bg-muted/30 border border-border rounded-lg p-4">
            <h3 className="text-sm font-semibold mb-4 text-foreground">Summary</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <span className="text-sm font-medium text-muted-foreground">Action</span>
                <span className="text-sm font-semibold">{actionLabel}</span>
              </div>
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <span className="text-sm font-medium text-muted-foreground">Timestamp</span>
                <span className="text-sm font-mono">{log.createdAt ? format(new Date(log.createdAt), 'MMMM d, yyyy HH:mm:ss') : '-'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">Status</span>
                <span className="text-sm px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded font-medium">Completed</span>
              </div>
            </div>
          </div>

          <div className="bg-muted/30 border border-border rounded-lg p-4">
            <h3 className="text-sm font-semibold mb-4 text-foreground">User Information</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <span className="text-sm font-medium text-muted-foreground">User ID</span>
                <span className="text-sm font-mono text-muted-foreground break-all">{log.userId}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">IP Address</span>
                <span className="text-sm font-mono text-muted-foreground">{log.ipAddress || '-'}</span>
              </div>
            </div>
          </div>

          {log.details && (
            <div className="bg-muted/30 border border-border rounded-lg p-4">
              <h3 className="text-sm font-semibold mb-4 text-foreground">Action Details</h3>
              <div className="bg-background border border-border rounded p-3">
                <pre className="text-xs font-mono text-muted-foreground overflow-auto max-h-64 whitespace-pre-wrap break-words">
                  {JSON.stringify(log.details, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
