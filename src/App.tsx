import { Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { Loading } from './components';
import { useLoc } from './lib/loc';
import { useSession } from './lib/session';
import Book from './pages/Book';
import BookingPage from './pages/BookingPage';
import Bookings from './pages/Bookings';
import Home from './pages/Home';
import Location from './pages/Location';
import Login from './pages/Login';
import Profile from './pages/Profile';
import Report from './pages/Report';
import ProfileSetup from './pages/ProfileSetup';
import ProviderDetail from './pages/ProviderDetail';
import Providers from './pages/Providers';

export default function App() {
  const { user, ready } = useSession();
  const loc = useLoc();
  const { pathname } = useLocation();
  if (!ready) return <div className="app"><Loading /></div>;
  if (!user) return <div className="app"><Login /></div>;
  if (!user.name) return <div className="app"><ProfileSetup user={user} /></div>;
  if (!loc) return <div className="app"><Location first /></div>;

  const cls = ({ isActive }: { isActive: boolean }) => (isActive ? 'on' : '');
  const hideNav = pathname.startsWith('/booking/') || pathname.startsWith('/book/');
  return (
    <div className="app">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/location" element={<Location />} />
        <Route path="/services/:service" element={<Providers />} />
        <Route path="/provider/:id" element={<ProviderDetail />} />
        <Route path="/book/:id" element={<Book />} />
        <Route path="/booking/:id" element={<BookingPage />} />
        <Route path="/bookings" element={<Bookings />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/report" element={<Report />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {!hideNav && (
        <nav className="nav" aria-label="Main">
          <NavLink to="/" end className={cls}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>Home</NavLink>
          <NavLink to="/bookings" className={cls}><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/></svg>Bookings</NavLink>
          <NavLink to="/profile" className={cls}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-7 8-7s8 3 8 7"/></svg>Profile</NavLink>
        </nav>
      )}
    </div>
  );
}
