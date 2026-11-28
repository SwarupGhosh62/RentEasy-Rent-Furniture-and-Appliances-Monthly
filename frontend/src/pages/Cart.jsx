import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, money } from '../api';
import { useApp } from '../context';

export default function Cart() {
  const { cart, user, updateCart, removeFromCart, clearCart } = useApp();
  const nav = useNavigate();
  const [areas, setAreas] = useState([]);
  const [form, setForm] = useState({ city: '', address: '', deliveryDate: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  useEffect(() => { api('/products/areas').then(setAreas).catch(() => {}); }, []);

  const rent = (i) => i.product.tenures.find((t) => t.months === i.months)?.monthlyRent || 0;
  const monthly = cart.reduce((s, i) => s + rent(i) * i.qty, 0);
  const deposit = cart.reduce((s, i) => s + i.product.securityDeposit * i.qty, 0);
  const today = new Date().toISOString().slice(0, 10);

  async function checkout(e) {
    e.preventDefault();
    setErr('');
    if (!user) return nav('/login');
    setBusy(true);
    try {
      await api('/orders', { method: 'POST', body: { ...form, items: cart.map((i) => ({ productId: i.product._id, months: i.months, qty: i.qty })) } });
      clearCart();
      nav('/rentals');
    } catch (e2) { setErr(e2.message); } finally { setBusy(false); }
  }

  if (!cart.length) return <div><h1>Your cart is empty</h1><p><Link to="/">Browse furniture and appliances</Link> to start your rental.</p></div>;

  return (
    <div className="two">
      <section>
        <h1>Your cart</h1>
        {cart.map((i) => (
          <div className="row" key={i.product._id}>
            <span className="emoji">{i.product.emoji}</span>
            <div className="grow">
              <b>{i.product.name}</b>
              <div className="inline">
                <select value={i.months} onChange={(e) => updateCart(i.product._id, { months: Number(e.target.value) })}>
                  {i.product.tenures.map((t) => <option key={t.months} value={t.months}>{t.months} months</option>)}
                </select>
                <input type="number" min="1" max={i.product.available} value={i.qty} style={{ width: 64 }}
                  onChange={(e) => updateCart(i.product._id, { qty: Math.max(1, Number(e.target.value) || 1) })} />
              </div>
            </div>
            <div className="right"><b>{money(rent(i) * i.qty)}</b>/mo<br /><button className="link" onClick={() => removeFromCart(i.product._id)}>Remove</button></div>
          </div>
        ))}
      </section>
      <form className="panel" onSubmit={checkout}>
        <h2>Delivery details</h2>
        <label>City
          <select required value={form.city} onChange={set('city')}>
            <option value="">Select your city</option>
            {areas.map((a) => <option key={a._id}>{a.city}</option>)}
          </select>
        </label>
        <label>Delivery address<textarea required rows="3" value={form.address} onChange={set('address')} /></label>
        <label>Delivery date<input type="date" required min={today} value={form.deliveryDate} onChange={set('deliveryDate')} /></label>
        <div className="sum"><span>Monthly rent</span><b>{money(monthly)}</b></div>
        <div className="sum"><span>Refundable deposit</span><b>{money(deposit)}</b></div>
        {err && <p className="err">{err}</p>}
        <button className="btn" disabled={busy}>{user ? (busy ? 'Placing order…' : 'Place rental order') : 'Log in to place order'}</button>
        <p className="muted small">Payment is collected at delivery. Online payments are planned for a later release.</p>
      </form>
    </div>
  );
}
