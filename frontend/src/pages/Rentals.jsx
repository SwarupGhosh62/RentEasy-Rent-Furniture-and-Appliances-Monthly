import { useEffect, useState } from 'react';
import { api, day, money } from '../api';

const label = { scheduled: 'Delivery scheduled', active: 'Active', return_requested: 'Pickup requested', returned: 'Returned', cancelled: 'Cancelled' };

export default function Rentals() {
  const [orders, setOrders] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [msg, setMsg] = useState('');
  const [tk, setTk] = useState({ orderId: '', subject: '', message: '' });

  const load = () => {
    api('/orders/mine').then(setOrders);
    api('/tickets/mine').then(setTickets);
  };
  useEffect(load, []);

  const act = async (fn) => { setMsg(''); try { await fn(); load(); } catch (e) { setMsg(e.message); } };
  const ret = (id) => {
    const pickupDate = prompt('Pickup date (YYYY-MM-DD)?', new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10));
    if (pickupDate) act(() => api(`/orders/${id}/return`, { method: 'PATCH', body: { pickupDate } }));
  };
  const ext = (id) => {
    const months = prompt('Extend by how many months (1-12)?', '3');
    if (months) act(() => api(`/orders/${id}/extend`, { method: 'PATCH', body: { months } }));
  };
  const sendTicket = (e) => {
    e.preventDefault();
    act(async () => { await api('/tickets', { method: 'POST', body: tk }); setTk({ orderId: '', subject: '', message: '' }); });
  };

  const current = orders.filter((o) => !['returned', 'cancelled'].includes(o.status));
  const history = orders.filter((o) => ['returned', 'cancelled'].includes(o.status));
  const Card = ({ o }) => (
    <div className="order">
      <div className="head"><b>Order #{o._id.slice(-6)}</b><span className={`tag ${o.status}`}>{label[o.status]}</span></div>
      {o.items.map((i, k) => <p key={k}>{i.emoji} {i.name} × {i.qty} · {i.months} months · {money(i.monthlyRent)}/mo</p>)}
      <p className="muted small">{o.city} · Delivery {day(o.deliveryDate)} · Ends {day(o.endDate)}{o.pickupDate && ` · Pickup ${day(o.pickupDate)}`}</p>
      <p><b>{money(o.monthlyTotal)}</b>/month · deposit {money(o.depositTotal)}{o.damageCharge > 0 && <span className="err"> · damage charge {money(o.damageCharge)}</span>}</p>
      {['scheduled', 'active'].includes(o.status) && (
        <div className="inline"><button className="btn sm" onClick={() => ext(o._id)}>Extend</button><button className="btn sm ghost" onClick={() => ret(o._id)}>Schedule return</button></div>
      )}
    </div>
  );

  return (
    <>
      <h1>My rentals</h1>
      {msg && <p className="err">{msg}</p>}
      {current.length === 0 && <p className="muted">No active rentals yet. Browse the catalog to start one.</p>}
      {current.map((o) => <Card key={o._id} o={o} />)}

      <h2>Request maintenance support</h2>
      <form className="panel" onSubmit={sendTicket}>
        <label>Which rental?
          <select value={tk.orderId} onChange={(e) => setTk({ ...tk, orderId: e.target.value })}>
            <option value="">General question</option>
            {current.map((o) => <option key={o._id} value={o._id}>Order #{o._id.slice(-6)}</option>)}
          </select>
        </label>
        <label>Subject<input required value={tk.subject} onChange={(e) => setTk({ ...tk, subject: e.target.value })} /></label>
        <label>What is wrong?<textarea required rows="3" value={tk.message} onChange={(e) => setTk({ ...tk, message: e.target.value })} /></label>
        <button className="btn">Send request</button>
      </form>
      {tickets.map((t) => (
        <div className="order" key={t._id}>
          <div className="head"><b>{t.subject}</b><span className={`tag ${t.status}`}>{t.status.replace('_', ' ')}</span></div>
          <p className="muted small">{t.message}</p>
          {t.adminNote && <p>Reply: {t.adminNote}</p>}
        </div>
      ))}

      <h2>Rental history</h2>
      {history.length === 0 && <p className="muted">Returned rentals will show up here.</p>}
      {history.map((o) => <Card key={o._id} o={o} />)}
    </>
  );
}
