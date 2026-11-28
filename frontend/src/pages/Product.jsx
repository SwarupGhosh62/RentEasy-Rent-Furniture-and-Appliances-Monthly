import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, money } from '../api';
import { useApp } from '../context';

export default function Product() {
  const { id } = useParams();
  const { addToCart } = useApp();
  const nav = useNavigate();
  const [p, setP] = useState(null);
  const [months, setMonths] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    api('/products/' + id).then((d) => { setP(d); setMonths(d.tenures[d.tenures.length - 1]?.months); }).catch((e) => setErr(e.message));
  }, [id]);

  if (err) return <p className="err">{err}</p>;
  if (!p) return <p className="muted">Loading…</p>;
  const plan = p.tenures.find((t) => t.months === months);

  return (
    <div className="detail">
      <div className="tile big">{p.emoji}</div>
      <div>
        <h1>{p.name}</h1>
        <p className="muted">{p.category} · {p.description}</p>
        <h3>Choose how long you need it</h3>
        <div className="plans">
          {p.tenures.map((t) => (
            <label key={t.months} className={t.months === months ? 'plan on' : 'plan'}>
              <input type="radio" name="tenure" checked={t.months === months} onChange={() => setMonths(t.months)} />
              <b>{t.months} months</b>
              <span>{money(t.monthlyRent)}/month</span>
            </label>
          ))}
        </div>
        <p>Refundable security deposit: <b>{money(p.securityDeposit)}</b></p>
        <p className={p.available > 0 ? 'ok' : 'err'}>{p.available > 0 ? `${p.available} in stock` : 'Out of stock right now'}</p>
        <button className="btn" disabled={!p.available} onClick={() => { addToCart(p, months); nav('/cart'); }}>
          Add to cart · {money(plan?.monthlyRent)}/month
        </button>
      </div>
    </div>
  );
}
