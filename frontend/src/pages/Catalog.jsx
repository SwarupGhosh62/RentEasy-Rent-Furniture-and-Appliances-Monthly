import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, money } from '../api';

export default function Catalog() {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('');
  const [q, setQ] = useState('');
  const [state, setState] = useState('loading');

  useEffect(() => {
    const t = setTimeout(() => {
      setState('loading');
      const qs = new URLSearchParams({ ...(category && { category }), ...(q && { q }) });
      api('/products?' + qs).then((d) => { setProducts(d); setState('ok'); }).catch(() => setState('error'));
    }, 250);
    return () => clearTimeout(t);
  }, [category, q]);

  return (
    <>
      <section className="hero">
        <h1>Furnish your room this month. Hand it back when you move.</h1>
        <p>Beds, sofas, fridges and washing machines on flexible monthly plans, delivered and picked up for you.</p>
      </section>
      <div className="filters">
        {['', 'Furniture', 'Appliance'].map((c) => (
          <button key={c} className={category === c ? 'chip on' : 'chip'} onClick={() => setCategory(c)}>{c || 'All items'}</button>
        ))}
        <input placeholder="Search bed, sofa, fridge…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {state === 'error' && <p className="err">We could not load products. Check that the API server is running.</p>}
      {state === 'ok' && products.length === 0 && <p className="muted">Nothing matches that search. Try another word or clear the filter.</p>}
      <div className="grid">
        {products.map((p) => {
          const cheapest = Math.min(...p.tenures.map((t) => t.monthlyRent));
          return (
            <Link to={`/product/${p._id}`} key={p._id} className="card">
              <div className="tile">{p.emoji}</div>
              <h3>{p.name}</h3>
              <p className="price">from {money(cheapest)}<small>/month</small></p>
              <p className="muted">Deposit {money(p.securityDeposit)}</p>
              <p className={p.available > 0 ? 'ok' : 'err'}>{p.available > 0 ? `${p.available} available` : 'Out of stock'}</p>
            </Link>
          );
        })}
      </div>
    </>
  );
}
