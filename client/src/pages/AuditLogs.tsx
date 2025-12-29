import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { useAuditLogs } from "@/hooks/use-audit-logs";
import { format } from "date-fns";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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

const actionIcons: { [key: string]: string } = {
  'login': '🔐',
  'logout': '🚪',
  'create_policy': '➕',
  'update_policy': '✏️',
  'delete_policy': '🗑️',
  'review_decision': '✅',
  'policy_export': '📥',
  'settings_change': '⚙️',
};

export default function AuditLogs() {
  const { data: logs, isLoading } = useAuditLogs();
  const [selectedLog, setSelectedLog] = useState<any | null>(null);

  return (
    <div className="flex min-h-screen bg-muted/30">
      <Sidebar />
      <main className="flex-1 ml-64 p-8 animate-in fade-in duration-500">
        <header className="mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold">Audit Logs</h1>
            <p className="text-muted-foreground mt-1">Track all system actions and changes. Click on any entry to view details.</p>
          </div>
        </header>

        <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="p-12 text-center text-muted-foreground">Loading audit logs...</div>
          ) : logs?.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-muted-foreground">
              <p className="font-medium">No audit logs yet.</p>
            </div>
          ) : (
            <>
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
                            {log.createdAt ? format(new Date(log.createdAt), 'MMM d, yyyy HH:mm:ss') : '—'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-xs font-mono text-muted-foreground">{log.userId}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-xs font-semibold">{actionLabels[log.action] || log.action}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-xs text-muted-foreground">{log.ipAddress || '—'}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-xs text-muted-foreground truncate max-w-xs block">
                            {log.details ? JSON.stringify(log.details).substring(0, 50) + (JSON.stringify(log.details).length > 50 ? '...' : '') : '—'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        <AuditLogDetailModal 
          log={selectedLog} 
          open={!!selectedLog} 
          onOpenChange={(open) => !open && setSelectedLog(null)} 
        />
      </main>
    </div>
  );
}

function AuditLogDetailModal({ log, open, onOpenChange }: { log: any | null, open: boolean, onOpenChange: (o: boolean) => void }) {
  if (!log) return null;

  const actionLabel = actionLabels[log.action] || log.action;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="text-2xl">📋</span>
            Audit Log Details
          </DialogTitle>
        </DialogHeader>

        <div className="py-4 space-y-6">
          {/* Summary Section */}
          <div className="bg-muted/30 border border-border rounded-lg p-4">
            <h3 className="text-sm font-semibold mb-4 text-foreground">Summary</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <span className="text-sm font-medium text-muted-foreground">Action</span>
                <span className="text-sm font-semibold">{actionLabel}</span>
              </div>
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <span className="text-sm font-medium text-muted-foreground">Timestamp</span>
                <span className="text-sm font-mono">{log.createdAt ? format(new Date(log.createdAt), 'MMMM d, yyyy HH:mm:ss') : '—'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">Status</span>
                <span className="text-sm px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded font-medium">Completed</span>
              </div>
            </div>
          </div>

          {/* User Information */}
          <div className="bg-muted/30 border border-border rounded-lg p-4">
            <h3 className="text-sm font-semibold mb-4 text-foreground">User Information</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <span className="text-sm font-medium text-muted-foreground">User ID</span>
                <span className="text-sm font-mono text-muted-foreground break-all">{log.userId}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">IP Address</span>
                <span className="text-sm font-mono text-muted-foreground">{log.ipAddress || '—'}</span>
              </div>
            </div>
          </div>

          {/* Action Details */}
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

          {/* Metadata */}
          <div className="bg-muted/30 border border-border rounded-lg p-4">
            <h3 className="text-sm font-semibold mb-4 text-foreground">Metadata</h3>
            <div className="space-y-3 text-xs text-muted-foreground">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <span>Log ID</span>
                <span className="font-mono">{log.id}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Event Recorded</span>
                <span className="font-mono">{log.createdAt ? new Date(log.createdAt).toISOString() : '—'}</span>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
