import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect } from "react";
import { initTheme } from "@/lib/themes";
import AIChatbot from "@/components/AIChatbot";
import KeyboardShortcuts from "@/components/KeyboardShortcuts";
import Index from "./pages/Index";
import MovieDetail from "./pages/MovieDetail";
import WatchPage from "./pages/WatchPage";
import YouTubeWatchPage from "./pages/YouTubeWatchPage";
import SearchPage from "./pages/SearchPage";
import LoginPage from "./pages/LoginPage";
import ProfilePage from "./pages/ProfilePage";
import SettingsPage from "./pages/SettingsPage";
import GenrePage from "./pages/GenrePage";
import CategoryPage from "./pages/CategoryPage";
import AboutPage from "./pages/AboutPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import AdminPage from "./pages/AdminPage";
import YouTubePage from "./pages/YouTubePage";
import ShortDramasPage from "./pages/ShortDramasPage";
import ShortDramaDetailPage from "./pages/ShortDramaDetailPage";
import ProviderPage from "./pages/ProviderPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function ThemeInit() {
  useEffect(() => { initTheme(); }, []);
  return null;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <ThemeInit />
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/movie/:id" element={<MovieDetail />} />
          <Route path="/tv/:id" element={<MovieDetail />} />
          <Route path="/watch/:type/:id" element={<WatchPage />} />
          <Route path="/free/:videoId" element={<YouTubeWatchPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/genre" element={<GenrePage />} />
          <Route path="/genre/:id" element={<GenrePage />} />
          <Route path="/category/:slug" element={<CategoryPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/youtube" element={<YouTubePage />} />
          <Route path="/shortdramas" element={<ShortDramasPage />} />
          <Route path="/shortdrama/:playlistId" element={<ShortDramaDetailPage />} />
          <Route path="/provider/:slug" element={<ProviderPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <AIChatbot />
        <KeyboardShortcuts />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
