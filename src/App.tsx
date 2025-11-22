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
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import AgentDashboard from "./pages/AgentDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Search from "./pages/Search";
import ProfileView from "./pages/ProfileView";
import ProfileSettings from "./pages/ProfileSettings";
import CreateProfile from "./pages/CreateProfile";
import ContactUnlocks from "./pages/dashboard/ContactUnlocks";
import Chat from "./pages/Chat";
import Interests from "./pages/Interests";
import Shortlists from "./pages/Shortlists";
import Matches from "./pages/Matches";
import RequestPayout from "./pages/agent/RequestPayout";
import PayoutRequests from "./pages/admin/PayoutRequests";
import NotFound from "./pages/NotFound";

import EditProfile from "./pages/EditProfile";
import PartnerPreferences from "./pages/PartnerPreferences";
import Notifications from "./pages/Notifications";
import OwnerOverview from "./pages/owner/OwnerOverview";
import PhotoModeration from "./pages/owner/PhotoModeration";
import ProfileEdits from "./pages/owner/ProfileEdits";
import AdminEmployees from "./pages/owner/AdminEmployees";
import Permissions from "./pages/owner/Permissions";
import DeletionRequests from "./pages/owner/DeletionRequests";
import PeopleManagement from "./pages/owner/PeopleManagement";
import SafetySettings from "./pages/owner/SafetySettings";
import AuditLogs from "./pages/owner/AuditLogs";
import ReportedProfiles from "./pages/owner/ReportedProfiles";
import Analytics from "./pages/owner/Analytics";
import OwnerRoute from "./components/OwnerRoute";
import ImportLocations from "./pages/admin/ImportLocations";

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
          <Route path="/register" element={<Register />} />
          <Route path="/profile/create" element={<Register />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/dashboard/unlocks" element={<ContactUnlocks />} />
              <Route path="/dashboard/preferences" element={<PartnerPreferences />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/chat" element={<Chat />} />
              <Route path="/interests" element={<Interests />} />
              <Route path="/shortlists" element={<Shortlists />} />
              <Route path="/profile/settings" element={<ProfileSettings />} />
          <Route path="/profile/create" element={<Register />} />
          <Route path="/profile/edit" element={<EditProfile />} />
              <Route path="/agent/*" element={<AgentDashboard />} />
              <Route path="/agent/payout" element={<RequestPayout />} />
              <Route path="/admin/*" element={<AdminDashboard />} />
              <Route path="/admin/payouts" element={<PayoutRequests />} />
              <Route path="/admin/import-locations" element={<ImportLocations />} />
              <Route path="/search" element={<Search />} />
              <Route path="/matches" element={<Matches />} />
              <Route path="/profile/:id" element={<ProfileView />} />
              
              {/* Owner Console Routes */}
              <Route path="/owner" element={<OwnerRoute><OwnerOverview /></OwnerRoute>} />
              <Route path="/owner/people" element={<OwnerRoute><PeopleManagement /></OwnerRoute>} />
              <Route path="/owner/moderation/edits" element={<OwnerRoute><ProfileEdits /></OwnerRoute>} />
              <Route path="/owner/moderation/photos" element={<OwnerRoute><PhotoModeration /></OwnerRoute>} />
              <Route path="/owner/reports" element={<OwnerRoute><ReportedProfiles /></OwnerRoute>} />
              <Route path="/owner/analytics" element={<OwnerRoute><Analytics /></OwnerRoute>} />
              <Route path="/owner/permissions" element={<OwnerRoute><Permissions /></OwnerRoute>} />
              <Route path="/owner/admins" element={<OwnerRoute><AdminEmployees /></OwnerRoute>} />
              <Route path="/owner/deletions" element={<OwnerRoute><DeletionRequests /></OwnerRoute>} />
              <Route path="/owner/settings" element={<OwnerRoute><SafetySettings /></OwnerRoute>} />
              <Route path="/owner/audit" element={<OwnerRoute><AuditLogs /></OwnerRoute>} />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </LanguageProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;