import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/lib/auth";
import { LanguageProvider } from "@/lib/LanguageContext";
import Index from "./pages/Index";
import SignIn from "./pages/auth/SignIn";
import SignUp from "./pages/auth/SignUp";
import Dashboard from "./pages/Dashboard";
import AgentDashboard from "./pages/AgentDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Search from "./pages/Search";
import ProfileView from "./pages/ProfileView";
import ProfileSettings from "./pages/ProfileSettings";
import CreateProfile from "./pages/CreateProfile";
import ContactUnlocks from "./pages/dashboard/ContactUnlocks";
import Chat from "./pages/Chat";
import RequestPayout from "./pages/agent/RequestPayout";
import PayoutRequests from "./pages/admin/PayoutRequests";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <LanguageProvider>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/auth/signin" element={<SignIn />} />
              <Route path="/auth/signup" element={<SignUp />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/dashboard/unlocks" element={<ContactUnlocks />} />
              <Route path="/chat" element={<Chat />} />
              <Route path="/profile/settings" element={<ProfileSettings />} />
              <Route path="/profile/create" element={<CreateProfile />} />
              <Route path="/agent/*" element={<AgentDashboard />} />
              <Route path="/admin/*" element={<AdminDashboard />} />
              <Route path="/search" element={<Search />} />
              <Route path="/profile/:id" element={<ProfileView />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </LanguageProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;