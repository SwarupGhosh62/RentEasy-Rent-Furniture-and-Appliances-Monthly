import { useEffect, useState } from 'react';
import { api, day, money } from '../api';

const TABS = ['Dashboard', 'Inventory', 'Orders', 'Support', 'Users', 'Service areas'];
const blank = { name: '', category: 'Furniture', type: '', emoji: '📦', description: '', securityDeposit: 1000, stock: 5, t3: 500, t6: 450, t12: 400 };

export default function Admin() {
  const [tab, setTab] = useState('Dashboard');
  const [err, setErr] = useState('');
  return (
    <>
      <h1>Admin dashboard</h1>
      <div className="filters">{TABS.map((t) => <button key={t} className={t === tab ? 'chip on' : 'chip'} onClick={() => { setTab(t); setErr(''); }}>{t}</button>)}</div>
      {err && <p className="err">{err}</p>}
      {tab === 'Dashboard' && <Dashboard />}
      {tab === 'Inventory' && <Inventory onErr={setErr} />}
      {tab === 'Orders' && <Orders onErr={setErr} />}
      {tab === 'Support' && <Support onErr={setErr} />}
      {tab === 'Users' && <Users />}
      {tab === 'Service areas' && <Areas onErr={setErr} />}
    </>
  );
}

function useLoad(path) {
  const [data, setData] = useState([]);
  const load = () => api(path).then(setData).catch(() => {});
  useEffect(() => { load(); }, [path]);
  return [data, load];
}

function Dashboard() {
  const [s, setS] = useState(null);
  useEffect(() => { api('/admin/stats').then(setS); }, []);
  if (!s) return <p className="muted">Loading…</p>;
  const K = [
    ['Active rentals', s.activeRentals], ['Monthly recurring revenue', money(s.mrr)], ['Product utilization', s.utilization + '%'],
    ['Customer retention', s.retention + '%'], ['Avg. maintenance resolution', s.avgResolutionHrs + ' hrs'],
    ['Registered users', s.users], ['Open support tickets', s.openTickets], ['Total orders', s.totalOrders],
  ];
  return <div className="kpis">{K.map(([l, v]) => <div className="kpi" key={l}><b>{v}</b><span>{l}</span></div>)}</div>;
}

function Inventory({ onErr }) {
  const [list, load] = useLoad('/products');
  const [f, setF] = useState(blank);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const add = async (e) => {
    e.preventDefault(); onErr('');
    const { t3, t6, t12, ...rest } = f;
    try {
      await api('/products', { method: 'POST', body: { ...rest, securityDeposit: +f.securityDeposit, stock: +f.stock, tenures: [{ months: 3, monthlyRent: +t3 }, { months: 6, monthlyRent: +t6 }, { months: 12, monthlyRent: +t12 }] } });
      setF(blank); load();
    } catch (e2) { onErr(e2.message); }
  };
  const edit = async (p, key, label) => {
    const v = prompt(label, p[key]); if (v === null) return;
    try { await api('/products/' + p._id, { method: 'PUT', body: { [key]: +v, ...(key === 'stock' && { available: Math.max(0, p.available + (+v - p.stock)) }) } }); load(); } catch (e) { onErr(e.message); }
  };
  const del = async (p) => { if (confirm(`Remove ${p.name} from the catalog?`)) { await api('/products/' + p._id, { method: 'DELETE' }); load(); } };

  return (
    <>
      <div className="scroll"><table>
        <thead><tr><th>Product</th><th>3 / 6 / 12 mo rent</th><th>Deposit</th><th>Available / Total</th><th></th></tr></thead>
        <tbody>{list.map((p) => (
          <tr key={p._id}>
            <td>{p.emoji} {p.name}</td>
            <td>{p.tenures.map((t) => t.monthlyRent).join(' / ')}</td>
            <td>{money(p.securityDeposit)}</td>
            <td>{p.available} / {p.stock}</td>
            <td className="inline"><button className="link" onClick={() => edit(p, 'stock', 'New total stock')}>Stock</button><button className="link" onClick={() => edit(p, 'securityDeposit', 'New deposit (₹)')}>Deposit</button><button className="link" onClick={() => del(p)}>Remove</button></td>
          </tr>))}</tbody>
      </table></div>
      <form className="panel" onSubmit={add}>
        <h2>Add a product</h2>
        <div className="formgrid">
          <label>Name<input required value={f.name} onChange={set('name')} /></label>
          <label>Category<select value={f.category} onChange={set('category')}><option>Furniture</option><option>Appliance</option></select></label>
          <label>Type (bed, fridge…)<input value={f.type} onChange={set('type')} /></label>
          <label>Emoji<input value={f.emoji} onChange={set('emoji')} /></label>
          <label>Security deposit (₹)<input type="number" required value={f.securityDeposit} onChange={set('securityDeposit')} /></label>
          <label>Units in stock<input type="number" required value={f.stock} onChange={set('stock')} /></label>
          <label>Rent, 3 months (₹)<input type="number" required value={f.t3} onChange={set('t3')} /></label>
          <label>Rent, 6 months (₹)<input type="number" required value={f.t6} onChange={set('t6')} /></label>
          <label>Rent, 12 months (₹)<input type="number" required value={f.t12} onChange={set('t12')} /></label>
        </div>
        <label>Description<input value={f.description} onChange={set('description')} /></label>
        <button className="btn">Add product</button>
      </form>
    </>
  );
}

function Orders({ onErr }) {
  const [list, load] = useLoad('/admin/orders');
  const patch = async (id, body) => { try { await api('/admin/orders/' + id, { method: 'PATCH', body }); load(); } catch (e) { onErr(e.message); } };
  const damage = (o) => {
    const note = prompt('Describe the damage', o.damageNote || ''); if (note === null) return;
    const charge = prompt('Damage charge (₹)', o.damageCharge || 0); if (charge === null) return;
    patch(o._id, { damageNote: note, damageCharge: charge });
  };
  return (
    <div className="scroll"><table>
      <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>City / Delivery / Pickup</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>{list.map((o) => (
        <tr key={o._id}>
          <td>#{o._id.slice(-6)}<br /><small>{money(o.monthlyTotal)}/mo</small></td>
          <td>{o.user?.name}<br /><small>{o.user?.email}</small></td>
          <td>{o.items.map((i) => `${i.name} ×${i.qty}`).join(', ')}</td>
          <td>{o.city}<br /><small>{day(o.deliveryDate)} / {day(o.pickupDate)}</small></td>
          <td><select value={o.status} onChange={(e) => patch(o._id, { status: e.target.value })}>
            {['scheduled', 'active', 'return_requested', 'returned', 'cancelled'].map((s) => <option key={s}>{s}</option>)}</select></td>
          <td><button className="link" onClick={() => damage(o)}>Damage claim</button>{o.damageCharge > 0 && <small className="err"> {money(o.damageCharge)}</small>}</td>
        </tr>))}</tbody>
    </table></div>
  );
}

function Support({ onErr }) {
  const [list, load] = useLoad('/admin/tickets');
  const patch = async (id, body) => { try { await api('/admin/tickets/' + id, { method: 'PATCH', body }); load(); } catch (e) { onErr(e.message); } };
  return list.length === 0 ? <p className="muted">No maintenance requests yet.</p> : list.map((t) => (
    <div className="order" key={t._id}>
      <div className="head"><b>{t.subject}</b>
        <select value={t.status} onChange={(e) => patch(t._id, { status: e.target.value })}>{['open', 'in_progress', 'resolved'].map((s) => <option key={s}>{s}</option>)}</select></div>
      <p>{t.message}</p>
      <p className="muted small">{t.user?.name} · {t.user?.email} · {day(t.createdAt)}</p>
      <button className="link" onClick={() => { const n = prompt('Reply to customer', t.adminNote || ''); if (n !== null) patch(t._id, { adminNote: n }); }}>{t.adminNote ? 'Edit reply' : 'Reply'}</button>
      {t.adminNote && <p>Reply: {t.adminNote}</p>}
    </div>
  ));
}

function Users() {
  const [list] = useLoad('/admin/users');
  return <div className="scroll"><table><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Joined</th></tr></thead>
    <tbody>{list.map((u) => <tr key={u._id}><td>{u.name}</td><td>{u.email}</td><td>{u.phone || '–'}</td><td>{u.role}</td><td>{day(u.createdAt)}</td></tr>)}</tbody></table></div>;
}

function Areas({ onErr }) {
  const [list, load] = useLoad('/admin/areas');
  const [city, setCity] = useState('');
  const run = async (fn) => { onErr(''); try { await fn(); load(); } catch (e) { onErr(e.message); } };
  return (
    <>
      <form className="inline" onSubmit={(e) => { e.preventDefault(); run(async () => { await api('/admin/areas', { method: 'POST', body: { city } }); setCity(''); }); }}>
        <input required placeholder="Add a city" value={city} onChange={(e) => setCity(e.target.value)} /><button className="btn sm">Add city</button>
      </form>
      {list.map((a) => (
        <div className="row" key={a._id}><b className="grow">{a.city}</b><span className={a.active ? 'ok' : 'err'}>{a.active ? 'Serving' : 'Paused'}</span>
          <button className="link" onClick={() => run(() => api('/admin/areas/' + a._id, { method: 'PATCH', body: { active: !a.active } }))}>{a.active ? 'Pause' : 'Resume'}</button>
          <button className="link" onClick={() => run(() => api('/admin/areas/' + a._id, { method: 'DELETE' }))}>Delete</button></div>
      ))}
    </>
  );
}
