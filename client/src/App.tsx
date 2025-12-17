import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { HelmetProvider } from "react-helmet-async";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import GenerateDocument from "./pages/GenerateDocument";
import Clients from "./pages/Clients";
import BulkGeneration from "./pages/BulkGeneration";
import Blog from "./pages/Blog";
import BlogArticle from "./pages/BlogArticle";
import Templates from "./pages/Templates";
import MyDocuments from "./pages/MyDocuments";
import Account from "./pages/Account";
import Resources from "./pages/Resources";
import ResourceArticle from "./pages/ResourceArticle";
import Sitemap from "./pages/Sitemap";
import Analytics from "./components/Analytics";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/generate/:type" component={GenerateDocument} />
      <Route path="/clients" component={Clients} />
      <Route path="/bulk-generation" component={BulkGeneration} />
      <Route path="/templates" component={Templates} />
      <Route path="/my-documents" component={MyDocuments} />
      <Route path="/account" component={Account} />
      <Route path="/resources" component={Resources} />
      <Route path="/resources/:slug" component={ResourceArticle} />
      <Route path="/sitemap" component={Sitemap} />
      <Route path="/blog" component={Blog} />
      <Route path="/blog/:slug" component={BlogArticle} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <HelmetProvider>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Analytics />
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
      </HelmetProvider>
    </ErrorBoundary>
  );
}

export default App;
