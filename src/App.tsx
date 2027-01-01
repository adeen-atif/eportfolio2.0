import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import NFC from "./pages/NFC";
import RealtimeAI from "./pages/RealtimeAI";
import SpeakingPortfolio from "./pages/SpeakingPortfolio";
import DesignPortfolio from "./pages/DesignPortfolio";
import TimesSquare from "./pages/TimesSquare";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/NFC" element={<NFC />} />
          <Route path="/rt-ai" element={<RealtimeAI />} />
          <Route path="/speakingportfolio" element={<SpeakingPortfolio />} />
          {/* Shared by link, deliberately absent from the site nav */}
          <Route path="/design" element={<DesignPortfolio />} />
          {/* Alternate version of the home page, not linked from the nav yet */}
          <Route path="/times-square" element={<TimesSquare />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
