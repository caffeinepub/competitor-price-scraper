import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { Layout } from "./components/Layout";
import { AddCompetitorPage } from "./pages/AddCompetitorPage";
import { AlertsPage } from "./pages/AlertsPage";
import { DashboardPage } from "./pages/DashboardPage";
import { HomePage } from "./pages/HomePage";
import { ScrapedDataPage } from "./pages/ScrapedDataPage";

const rootRoute = createRootRoute({
  component: () => (
    <Layout>
      <Outlet />
    </Layout>
  ),
});

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});
const addCompetitorRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/competitors/add",
  component: AddCompetitorPage,
});
const scrapedDataRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/scraped-data",
  component: ScrapedDataPage,
});
const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/dashboard",
  component: DashboardPage,
});
const alertsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/alerts",
  component: AlertsPage,
});

const routeTree = rootRoute.addChildren([
  homeRoute,
  addCompetitorRoute,
  scrapedDataRoute,
  dashboardRoute,
  alertsRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
