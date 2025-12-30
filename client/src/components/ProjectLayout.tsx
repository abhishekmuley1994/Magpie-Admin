import { useLocation, Link } from "wouter";
import { useProject } from "@/App";
import { Button } from "@/components/ui/button";
import { 
  SidebarProvider, 
  Sidebar, 
  SidebarContent, 
  SidebarHeader, 
  SidebarMenu, 
  SidebarMenuItem, 
  SidebarMenuButton,
  SidebarTrigger,
  SidebarGroup,
  SidebarGroupContent,
} from "@/components/ui/sidebar";
import { 
  LayoutDashboard, 
  Shield, 
  AlertTriangle, 
  FileText, 
  Users, 
  Settings,
  FolderOpen,
  ChevronLeft,
  Activity,
} from "lucide-react";

interface ProjectLayoutProps {
  children: React.ReactNode;
}

export default function ProjectLayout({ children }: ProjectLayoutProps) {
  const [location] = useLocation();
  const { project, projectId } = useProject();

  const navItems = [
    { title: "Dashboard", href: `/project/${projectId}/dashboard`, icon: LayoutDashboard },
    { title: "Policy", href: `/project/${projectId}/policy`, icon: Shield },
    { title: "Observability", href: `/project/${projectId}/observability`, icon: Activity },
    { title: "Review Queue", href: `/project/${projectId}/reviews`, icon: AlertTriangle },
    { title: "Audit Logs", href: `/project/${projectId}/audit-logs`, icon: FileText },
    { title: "Team", href: `/project/${projectId}/team`, icon: Users },
    { title: "Settings", href: `/project/${projectId}/settings`, icon: Settings },
  ];

  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <Sidebar>
          <SidebarHeader className="p-4 border-b">
            <div className="flex items-center gap-2">
              <FolderOpen className="h-5 w-5 text-primary" />
              <span className="font-semibold truncate" data-testid="text-project-name">
                {project?.name}
              </span>
            </div>
            <Link href="/projects">
              <Button variant="ghost" size="sm" className="w-full mt-2 justify-start" data-testid="button-back-to-projects">
                <ChevronLeft className="h-4 w-4 mr-1" />
                All Projects
              </Button>
            </Link>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  {navItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton 
                        asChild 
                        isActive={location === item.href}
                        data-testid={`nav-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                      >
                        <Link href={item.href}>
                          <item.icon className="h-4 w-4" />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center gap-2 p-2 border-b h-12 shrink-0">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
          </header>
          <main className="flex-1 overflow-auto">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
