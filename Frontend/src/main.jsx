// Global CSS first: it declares the cascade-layer order every other stylesheet relies on.
import "./index.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useParams } from "react-router-dom";
import ThemeModeProvider from "./components/theme/ThemeModeProvider";
import { LinkProvider } from "@astryxdesign/core/Link";
import { LayerProvider } from "@astryxdesign/core/Layer";
import { themes, defaultThemeSlug } from "./astryx-themes";
import RouterLink from "./lib/RouterLink";
import { AuthProvider, useAuth } from "./context/AuthContext";
import AppLayout from "./components/layout/AppLayout";
import LandingPage from "./pages/landing/LandingPage";
import LoginPage from "./pages/auth/LoginPage";
import SignupPage from "./pages/auth/SignupPage";
import OnboardingPage from "./pages/onboarding/OnboardingPage";
import HomePage from "./pages/home/HomePage";
import MySkillsPage from "./pages/skills/MySkillsPage";
import EditSkillPage from "./pages/skills/EditSkillPage";
import ProfilePage from "./pages/profile/ProfilePage";
import UserProfilePage from "./pages/profile/UserProfilePage";
import AvailabilityPage from "./pages/profile/AvailabilityPage";
import RequestsPage from "./pages/requests/RequestsPage";
import RequestDetailPage from "./pages/requests/RequestDetailPage";
import ChatPage from "./pages/chat/ChatPage";
import SchedulePage from "./pages/schedule/SchedulePage";
import SessionsPage from "./pages/history/HistoryPage";
import NotFound from "./pages/Not-found";

/** "/" is the public landing page when signed out and the app (with its shell) when signed in. */
function RootGate() {
  const { user } = useAuth();
  const { pathname, search } = useLocation();
  if (user) return <AppLayout />;
  if (pathname === "/") return <LandingPage />;
  return <Navigate to={`/login?next=${encodeURIComponent(pathname + search)}`} replace />;
}

function RequireAuth({ children }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(pathname)}`} replace />;
  return children;
}

function PublicOnly({ children }) {
  const { user } = useAuth();
  return user ? <Navigate to="/" replace /> : children;
}

// Older links passed ids through router state; send them to the URL-based routes.
function LegacyUserDetail() {
  const id = useLocation().state?.user;
  return <Navigate to={id ? `/users/${id}` : "/profile"} replace />;
}

function LegacyEditSkill() {
  const id = useLocation().state?.id;
  return <Navigate to={id ? `/skills/${id}/edit` : "/app"} replace />;
}

function LegacyRequestDetail() {
  const { id } = useParams();
  return <Navigate to={`/requests/${id}`} replace />;
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ThemeModeProvider theme={themes[defaultThemeSlug]}>
      <LayerProvider toast={{ position: "bottom-end" }}>
        <BrowserRouter>
          <LinkProvider component={RouterLink}>
            <AuthProvider>
              <Routes>
                <Route path="/welcome" element={<LandingPage />} />
                <Route path="/login" element={<PublicOnly><LoginPage /></PublicOnly>} />
                <Route path="/signup" element={<PublicOnly><SignupPage /></PublicOnly>} />
                <Route path="/learn" element={<RequireAuth><OnboardingPage step="learn" /></RequireAuth>} />
                <Route path="/teach" element={<RequireAuth><OnboardingPage step="teach" /></RequireAuth>} />

                <Route path="/" element={<RootGate />}>
                  <Route index element={<HomePage />} />
                  <Route path="app" element={<MySkillsPage />} />
                  <Route path="skills/:id/edit" element={<EditSkillPage />} />
                  <Route path="profile" element={<ProfilePage />} />
                  <Route path="users/:id" element={<UserProfilePage />} />
                  <Route path="availability" element={<AvailabilityPage />} />
                  <Route path="requests" element={<RequestsPage />} />
                  <Route path="requests/:id" element={<RequestDetailPage />} />
                  <Route path="chat" element={<ChatPage />} />
                  <Route path="schedule" element={<SchedulePage />} />
                  <Route path="sessions" element={<SessionsPage />} />

                  <Route path="userdetail" element={<LegacyUserDetail />} />
                  <Route path="editcanteach" element={<LegacyEditSkill />} />
                  <Route path="ReceivedRequests" element={<Navigate to="/requests" replace />} />
                  <Route path="RequestDetails/:id" element={<LegacyRequestDetail />} />
                  <Route path="schedule-calendar" element={<Navigate to="/schedule" replace />} />
                </Route>

                <Route path="*" element={<NotFound />} />
              </Routes>
            </AuthProvider>
          </LinkProvider>
        </BrowserRouter>
      </LayerProvider>
    </ThemeModeProvider>
  </StrictMode>,
);
