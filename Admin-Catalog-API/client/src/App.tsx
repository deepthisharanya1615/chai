import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";

// Pages
import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";
import Layout from "@/components/Layout";
import ProgramsList from "@/pages/cms/ProgramsList";
import ProgramDetail from "@/pages/cms/ProgramDetail";
import TopicManager from "@/pages/cms/TopicManager";
import CatalogHome from "@/pages/catalog/CatalogHome";
import ProgramView from "@/pages/catalog/ProgramView";

function DashboardPlaceholder() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-display font-bold">Dashboard</h1>
      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
           <h3 className="text-slate-500 text-sm font-medium">Total Programs</h3>
           <p className="text-3xl font-bold mt-2">12</p>
        </div>
         <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
           <h3 className="text-slate-500 text-sm font-medium">Published Lessons</h3>
           <p className="text-3xl font-bold mt-2">84</p>
        </div>
         <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
           <h3 className="text-slate-500 text-sm font-medium">Active Students</h3>
           <p className="text-3xl font-bold mt-2">1,204</p>
        </div>
      </div>
    </div>
  )
}

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div className="flex h-screen items-center justify-center bg-slate-50"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  if (!user) {
    window.location.href = "/api/login";
    return null;
  }

  return (
    <Layout>
      <Component />
    </Layout>
  );
}

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/" component={Landing} />
      <Route path="/catalog" component={CatalogHome} />
      <Route path="/catalog/programs/:id" component={ProgramView} />

      {/* CMS Routes (Protected) */}
      <Route path="/cms">
        <ProtectedRoute component={DashboardPlaceholder} />
      </Route>
      <Route path="/cms/programs">
        <ProtectedRoute component={ProgramsList} />
      </Route>
      <Route path="/cms/programs/:id">
        <ProtectedRoute component={ProgramDetail} />
      </Route>
      <Route path="/cms/topics">
        <ProtectedRoute component={TopicManager} />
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
