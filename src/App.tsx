import { Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { useStore } from './lib/store';
import Login from './pages/Login';
import ProfileSetup from './pages/ProfileSetup';
import Location from './pages/Location';
import Home from './pages/Home';
import Providers from './pages/Providers';
import ProviderDetail from './pages/ProviderDetail';
import Book from './pages/Book';
import BookingPage from './pages/BookingPage';
import Bookings from './pages/Bookings';
import Profile from './pages/Profile';

export default function App() {
  const s = useStore();
  const { pathname } = useLocation();
  if (!s.loggedIn) return <div className="app"><Login /></div>;
  if (!s.name) return <div className="app"><ProfileSetup /></div>;
  if (!s.address) return <div className="app"><Location first /></div>;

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
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {!hideNav && (
        <nav className="nav" aria-label="Main">
          <NavLink to="/" end className={cls}>Home</NavLink>
          <NavLink to="/bookings" className={cls}>Bookings</NavLink>
          <NavLink to="/profile" className={cls}>Profile</NavLink>
        </nav>
      )}
    </div>
  );
}
