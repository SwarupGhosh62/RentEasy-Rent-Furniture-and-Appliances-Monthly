import { Link, NavLink, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { useApp } from './context';
import Catalog from './pages/Catalog';
import Product from './pages/Product';
import Cart from './pages/Cart';
import { Login, Register } from './pages/Auth';
import Rentals from './pages/Rentals';
import Admin from './pages/Admin';

function Guard({ admin, children }) {
  const { user, ready } = useApp();
  if (!ready) return <p className="muted wrap">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (admin && user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const { user, logout, cart } = useApp();
  const nav = useNavigate();
  return (
    <>
      <header className="top">
        <div className="wrap bar">
          <Link to="/" className="logo">Rent<b>Ease</b></Link>
          <nav>
            <NavLink to="/" end>Browse</NavLink>
            {user && user.role === 'user' && <NavLink to="/rentals">My rentals</NavLink>}
            {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
            <NavLink to="/cart">Cart{cart.length > 0 && <span className="pill">{cart.length}</span>}</NavLink>
            {user ? (
              <button className="link" onClick={() => { logout(); nav('/'); }}>Log out ({user.name.split(' ')[0]})</button>
            ) : (
              <NavLink to="/login">Log in</NavLink>
            )}
          </nav>
        </div>
      </header>
      <main className="wrap">
        <Routes>
          <Route path="/" element={<Catalog />} />
          <Route path="/product/:id" element={<Product />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/rentals" element={<Guard><Rentals /></Guard>} />
          <Route path="/admin" element={<Guard admin><Admin /></Guard>} />
          <Route path="*" element={<p>Page not found. <Link to="/">Back to browsing</Link></p>} />
        </Routes>
      </main>
      <footer className="wrap foot">RentEase · Monthly rentals for students and professionals on the move.</footer>
    </>
  );
}
