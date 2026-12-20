// The whole site: shared state, the frame (top bar, header, footer, phone tab bar) and the page for the current address.
import { useEffect } from "react";
import { RouterProvider, useLocation, useRoute, type Route } from "./lib/router";
import { SessionProvider } from "./state/session";
import { PrefsProvider } from "./state/prefs";
import { CatalogProvider } from "./state/catalog";
import { ToastProvider } from "./state/toast";
import { TopBar } from "./components/layout/TopBar";
import { Header } from "./components/layout/Header";
import { Footer } from "./components/layout/Footer";
import { TabBar } from "./components/layout/TabBar";
import { HomePage } from "./pages/HomePage";
import { ListingPage } from "./pages/ListingPage";
import { ListingFormPage } from "./pages/ListingFormPage";
import { AuthPage } from "./pages/AuthPage";
import { CabinetPage } from "./pages/CabinetPage";
import { AdminPage } from "./pages/AdminPage";
import { ComparePage } from "./pages/ComparePage";
import { CompaniesPage } from "./pages/CompaniesPage";
import { CompanyPage } from "./pages/CompanyPage";
import { InfoPage } from "./pages/InfoPage";
import { ServicesPage } from "./pages/ServicesPage";
import { NotFoundPage } from "./pages/NotFoundPage";

const DEFAULT_TITLE = "RENTACARR.AZ — Avtomobil kirayəsi";

function Page({ route }: { route: Route }) {
  switch (route.page) {
    case "home":
      return <HomePage />;
    case "listing":
      return <ListingPage key={route.id} id={route.id} />;
    case "edit":
      return <ListingFormPage key={route.id} id={route.id} />;
    case "new":
      return <ListingFormPage key="new" />;
    case "login":
      return <AuthPage />;
    case "cabinet":
      return <CabinetPage tab={route.tab} />;
    case "admin":
      return <AdminPage section={route.section} />;
    case "compare":
      return <ComparePage />;
    case "companies":
      return <CompaniesPage />;
    case "company":
      return <CompanyPage key={route.id} id={route.id} />;
    case "services":
      return <ServicesPage />;
    case "info":
      return <InfoPage topic={route.topic} />;
    default:
      return <NotFoundPage />;
  }
}

function Frame() {
  const route = useRoute();
  const { pathname } = useLocation();

  // Pages that set their own title do so after this; every other page gets the default.
  useEffect(() => {
    document.title = DEFAULT_TITLE;
  }, [pathname]);

  return (
    <>
      <a href="#main" className="skip-link">
        Əsas məzmuna keç
      </a>
      <TopBar />
      <Header />
      <main id="main">
        <Page route={route} />
      </main>
      <Footer />
      <TabBar />
    </>
  );
}

export function App() {
  return (
    <RouterProvider>
      <ToastProvider>
        <SessionProvider>
          <PrefsProvider>
            <CatalogProvider>
              <Frame />
            </CatalogProvider>
          </PrefsProvider>
        </SessionProvider>
      </ToastProvider>
    </RouterProvider>
  );
}
