import { RouteObject } from 'react-router-dom';
import { lazy, Suspense } from 'react';

// Loading component
const LoadingComponent = () => (
  <div className="min-h-screen bg-black text-white flex items-center justify-center">
    <div className="text-center">
      <div className="w-16 h-16 border-4 border-red-600 border-t-transparent rounded-full animate-spin mb-4 mx-auto"></div>
      <p className="text-xl">Carregando...</p>
    </div>
  </div>
);

// Lazy load components com fallback melhorado
const HomePage = lazy(() => import('../pages/home/page'));
const ChannelsPage = lazy(() => import('../pages/channels/page'));
const MoviesPage = lazy(() => import('../pages/movies/page'));
const SeriesPage = lazy(() => import('../pages/series/page'));
const FilmesSeriesPage = lazy(() => import('../pages/filmes-series/page'));
const SportsPage = lazy(() => import('../pages/sports/page'));
const NewsPage = lazy(() => import('../pages/news/page'));
const KidsPage = lazy(() => import('../pages/kids/page'));
const GeralPage = lazy(() => import('../pages/geral/page'));
const RecentPage = lazy(() => import('../pages/recent/page'));
const SettingsPage = lazy(() => import('../pages/settings/page'));
const PresentationPage = lazy(() => import('../pages/presentation/page'));
const AdminPage = lazy(() => import('../pages/admin/page'));
const LoginPage = lazy(() => import('../pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('../pages/auth/RegisterPage'));
const DashboardPage = lazy(() => import('../pages/user/DashboardPage'));
const ResellerDashboard = lazy(() => import('../pages/reseller/ResellerDashboard'));
const NotFound = lazy(() => import('../pages/NotFound'));

// Mobile components
const MobileHome = lazy(() => import('../pages/mobile/MobileHome'));
const MobilePlayer = lazy(() => import('../pages/mobile/MobilePlayer'));
const MobileSearch = lazy(() => import('../pages/mobile/MobileSearch'));
const MobileMenu = lazy(() => import('../pages/mobile/MobileMenu'));
const MobileAuth = lazy(() => import('../pages/mobile/MobileAuth'));
const SplashScreen = lazy(() => import('../pages/mobile/SplashScreen'));
const MobileOnboarding = lazy(() => import('../pages/mobile/MobileOnboarding'));
const MobileDownloads = lazy(() => import('../pages/mobile/MobileDownloads'));

// Wrapper para componentes lazy
const LazyWrapper = ({ children }: { children: React.ReactNode }) => (
  <Suspense fallback={<LoadingComponent />}>
    {children}
  </Suspense>
);

const routes: RouteObject[] = [
  {
    path: '/',
    element: <LazyWrapper><HomePage /></LazyWrapper>
  },
  {
    path: '/filmes-series',
    element: <LazyWrapper><FilmesSeriesPage /></LazyWrapper>
  },
  {
    path: '/movies',
    element: <LazyWrapper><MoviesPage /></LazyWrapper>
  },
  {
    path: '/movies/:id',
    element: <LazyWrapper><MoviesPage /></LazyWrapper>
  },
  {
    path: '/series',
    element: <LazyWrapper><SeriesPage /></LazyWrapper>
  },
  {
    path: '/series/:id',
    element: <LazyWrapper><SeriesPage /></LazyWrapper>
  },
  {
    path: '/channels',
    element: <LazyWrapper><ChannelsPage /></LazyWrapper>
  },
  {
    path: '/channels/:id',
    element: <LazyWrapper><ChannelsPage /></LazyWrapper>
  },
  {
    path: '/sports',
    element: <LazyWrapper><SportsPage /></LazyWrapper>
  },
  {
    path: '/news',
    element: <LazyWrapper><NewsPage /></LazyWrapper>
  },
  {
    path: '/kids',
    element: <LazyWrapper><KidsPage /></LazyWrapper>
  },
  {
    path: '/recent',
    element: <LazyWrapper><RecentPage /></LazyWrapper>
  },
  {
    path: '/geral',
    element: <LazyWrapper><GeralPage /></LazyWrapper>
  },
  {
    path: '/presentation',
    element: <LazyWrapper><PresentationPage /></LazyWrapper>
  },
  {
    path: '/settings',
    element: <LazyWrapper><SettingsPage /></LazyWrapper>
  },
  {
    path: '/admin',
    element: <LazyWrapper><AdminPage /></LazyWrapper>
  },
  {
    path: '/login',
    element: <LazyWrapper><LoginPage /></LazyWrapper>
  },
  {
    path: '/registro',
    element: <LazyWrapper><RegisterPage /></LazyWrapper>
  },
  {
    path: '/dashboard',
    element: <LazyWrapper><DashboardPage /></LazyWrapper>
  },
  {
    path: '/reseller',
    element: <LazyWrapper><ResellerDashboard /></LazyWrapper>
  },
  {
    path: '/mobile/splash',
    element: <LazyWrapper><SplashScreen /></LazyWrapper>
  },
  {
    path: '/mobile/onboarding',
    element: <LazyWrapper><MobileOnboarding /></LazyWrapper>
  },
  {
    path: '/mobile/auth',
    element: <LazyWrapper><MobileAuth /></LazyWrapper>
  },
  {
    path: '/mobile/home',
    element: <LazyWrapper><MobileHome /></LazyWrapper>
  },
  {
    path: '/mobile/search',
    element: <LazyWrapper><MobileSearch /></LazyWrapper>
  },
  {
    path: '/mobile/player',
    element: <LazyWrapper><MobilePlayer /></LazyWrapper>
  },
  {
    path: '/mobile/menu',
    element: <LazyWrapper><MobileMenu /></LazyWrapper>
  },
  {
    path: '/mobile/downloads',
    element: <MobileDownloads />,
  },
  {
    path: '/mobile/favorites',
    element: <div className="min-h-screen bg-white flex items-center justify-center"><p className="text-gray-500">Minha Lista - Em desenvolvimento</p></div>
  },
  {
    path: '/mobile/explore',
    element: <LazyWrapper><MobileSearch /></LazyWrapper>
  },
  {
    path: '*',
    element: <LazyWrapper><NotFound /></LazyWrapper>
  }
];

export default routes;
