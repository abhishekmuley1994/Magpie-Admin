import { Sidebar } from "@/components/Sidebar";
import { useProfiles, useUpdateUserRole } from "@/hooks/use-profiles";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { UserCog } from "lucide-react";

export default function Team() {
  const { data: profiles, isLoading } = useProfiles();
  const updateRoleMutation = useUpdateUserRole();
  const { toast } = useToast();

  const handleRoleChange = (userId: string, role: string) => {
    updateRoleMutation.mutate({ userId, role: role as any }, {
      onSuccess: () => toast({ title: "Role updated", description: "User permissions changed." }),
      onError: () => toast({ title: "Error", description: "Failed to update role.", variant: "destructive" })
    });
  };

  return (
    <div className="flex min-h-screen bg-muted/30">
      <Sidebar />
      <main className="flex-1 ml-64 p-8 animate-in fade-in duration-500">
        <header className="mb-8">
          <h1 className="text-3xl font-display font-bold">Team Management</h1>
          <p className="text-muted-foreground mt-1">Manage user roles and access permissions.</p>
        </header>

        <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="text-right">Last Login</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">Loading team...</TableCell>
                </TableRow>
              ) : profiles?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">No team members found.</TableCell>
                </TableRow>
              ) : (
                profiles?.map((profile) => (
                  <TableRow key={profile.id}>
                    <TableCell className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarImage src={`https://ui-avatars.com/api/?name=${profile.userId}`} />
                        <AvatarFallback>U</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-sm">User ID: {profile.userId.substring(0, 8)}...</p>
                        <p className="text-xs text-muted-foreground">ID: {profile.userId}</p>
                      </div>
                    </TableCell>
                    <TableCell>{profile.department || '-'}</TableCell>
                    <TableCell>
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                        {profile.status}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Select 
                        defaultValue={profile.role} 
                        onValueChange={(val) => handleRoleChange(profile.userId, val)}
                        disabled={updateRoleMutation.isPending}
                      >
                        <SelectTrigger className="w-[140px] h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="viewer">Viewer</SelectItem>
                          <SelectItem value="analyst">Analyst</SelectItem>
                          <SelectItem value="reviewer">Reviewer</SelectItem>
                          <SelectItem value="admin">Admin</SelectItem>
                          <SelectItem value="super_admin">Super Admin</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground text-xs font-mono">
                      {profile.lastLogin ? new Date(profile.lastLogin).toLocaleDateString() : 'Never'}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </main>
    </div>
  );
}
