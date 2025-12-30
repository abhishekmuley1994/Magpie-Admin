import { Switch, Route, useParams, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import { useEffect, createContext, useContext } from "react";
import { redirectToLogin } from "@/lib/auth-utils";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";
import Projects from "@/pages/Projects";
import ProjectLayout from "@/components/ProjectLayout";
import Dashboard from "@/pages/Dashboard";
import Policy from "@/pages/Policy";
import Observability from "@/pages/Observability";
import Reviews from "@/pages/Reviews";
import AuditLogs from "@/pages/AuditLogs";
import Team from "@/pages/Team";
import Settings from "@/pages/Settings";
import type { Project } from "@shared/schema";

// Project context for sharing project data
interface ProjectContextType {
  project: Project | null;
  projectId: number;
}

export const ProjectContext = createContext<ProjectContextType>({
  project: null,
  projectId: 0,
});

export const useProject = () => useContext(ProjectContext);

// Wrapper for protected routes
function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      redirectToLogin();
    }
  }, [isLoading, isAuthenticated]);

  if (isLoading || !isAuthenticated) {
    return <div className="min-h-screen flex items-center justify-center"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"/></div>;
  }

  return <Component />;
}

// Project-scoped route wrapper
function ProjectRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated, isLoading } = useAuth();
  const params = useParams<{ projectId: string }>();
  const [, setLocation] = useLocation();
  const projectId = Number(params.projectId);

  const { data: project, isLoading: projectLoading } = useQuery<Project>({
    queryKey: ["/api/projects", projectId],
    queryFn: async () => {
      const res = await fetch(`/api/projects/${projectId}`, { credentials: "include" });
      if (!res.ok) throw new Error("Project not found");
      return res.json();
    },
    enabled: isAuthenticated && !!projectId,
  });

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      redirectToLogin();
    }
  }, [isLoading, isAuthenticated]);

  useEffect(() => {
    if (!projectLoading && !project && isAuthenticated) {
      setLocation("/projects");
    }
  }, [projectLoading, project, isAuthenticated, setLocation]);

  if (isLoading || projectLoading || !isAuthenticated) {
    return <div className="min-h-screen flex items-center justify-center"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"/></div>;
  }

  if (!project) {
    return null;
  }

  return (
    <ProjectContext.Provider value={{ project, projectId }}>
      <ProjectLayout>
        <Component />
      </ProjectLayout>
    </ProjectContext.Provider>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/projects">
        {() => <ProtectedRoute component={Projects} />}
      </Route>
      <Route path="/project/:projectId/dashboard">
        {() => <ProjectRoute component={Dashboard} />}
      </Route>
      <Route path="/project/:projectId/policy">
        {() => <ProjectRoute component={Policy} />}
      </Route>
      <Route path="/project/:projectId/observability">
        {() => <ProjectRoute component={Observability} />}
      </Route>
      <Route path="/project/:projectId/reviews">
        {() => <ProjectRoute component={Reviews} />}
      </Route>
      <Route path="/project/:projectId/audit-logs">
        {() => <ProjectRoute component={AuditLogs} />}
      </Route>
      <Route path="/project/:projectId/team">
        {() => <ProjectRoute component={Team} />}
      </Route>
      <Route path="/project/:projectId/settings">
        {() => <ProjectRoute component={Settings} />}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
