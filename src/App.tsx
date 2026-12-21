// The whole site: shared state, the frame (top bar, header, footer, phone tab bar) and the page for the current address.
import { RouterProvider, useRoute, type Route } from "./lib/router";
import { SessionProvider } from "./state/session";
import { PrefsProvider } from "./state/prefs";
import { CatalogProvider } from "./state/catalog";
import { ToastProvider } from "./state/toast";
import { Banner } from "./components/layout/Banner";
import { TopBar } from "./components/layout/TopBar";
import { FormHeader } from "./components/layout/FormHeader";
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

/** Every page sits between the site header and footer, under the top banner strip, except the sign-in window,
    which (like Turbo.az) fills the whole screen on its own. The listing form has Turbo.az's plain white form
    header instead of the strip, the top bar and the red header. */
function Frame() {
  const route = useRoute();
  const bare = route.page === "login";
  const form = route.page === "new" || route.page === "edit";

  return (
    <>
      <a href="#main" className="skip-link">
        Əsas məzmuna keç
      </a>
      {!bare && !form && <Banner place="siteTop" />}
      {!bare && !form && <TopBar />}
      {!bare && (form ? <FormHeader /> : <Header />)}
      <main id="main">
        <Page route={route} />
      </main>
      {!bare && <Footer />}
      {!bare && <TabBar />}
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
