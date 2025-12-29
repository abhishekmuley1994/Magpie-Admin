import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { useAuditLogs } from "@/hooks/use-audit-logs";
import { format } from "date-fns";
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

export default function AuditLogs() {
  const { data: logs, isLoading } = useAuditLogs();

  return (
    <div className="flex min-h-screen bg-muted/30">
      <Sidebar />
      <main className="flex-1 ml-64 p-8 animate-in fade-in duration-500">
        <header className="mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold">Audit Logs</h1>
            <p className="text-muted-foreground mt-1">Track all system actions and changes.</p>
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
                      <tr key={log.id} className="hover:bg-muted/20 transition-colors">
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
                          <span className="text-xs text-muted-foreground">
                            {log.details ? JSON.stringify(log.details).substring(0, 50) : '—'}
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
      </main>
    </div>
  );
}
