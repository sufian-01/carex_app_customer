import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { PROVIDERS, SERVICES, initials, rupee } from '../lib/data';

type Sort = 'near' | 'rating' | 'price';

export default function Providers() {
  const { service = '' } = useParams();
  const nav = useNavigate();
  const [sort, setSort] = useState<Sort>('near');
  const sv = SERVICES.find((x) => x.id === service);
  const list = useMemo(() => {
    const l = PROVIDERS.filter((p) => p.service.includes(service));
    return [...l].sort((a, b) => (sort === 'near' ? a.km - b.km : sort === 'rating' ? b.rating - a.rating : a.rate - b.rate));
  }, [service, sort]);

  return (
    <main className="scr">
      <button className="btn sm" style={{ minWidth: 44 }} onClick={() => nav(-1)} aria-label="Back">‹ Back</button>
      <h1>{sv?.name ?? 'Providers'}</h1>
      <div className="chips" role="group" aria-label="Sort">
        {([['near', 'Nearest'], ['rating', 'Top rated'], ['price', 'Lowest price']] as [Sort, string][]).map(([k, l]) => (
          <button key={k} className={'chip' + (sort === k ? ' on' : '')} aria-pressed={sort === k} onClick={() => setSort(k)}>{l}</button>
        ))}
      </div>
      {list.length === 0 && <div className="card dash mt" style={{ textAlign: 'center' }}>No providers available near you for this service yet.</div>}
      {list.map((p) => (
        <Link key={p.id} to={`/provider/${p.id}?service=${service}`} className="card" style={{ display: 'flex', gap: 12 }}>
          <div className="av">{initials(p.name)}</div>
          <div className="flex1" style={{ minWidth: 0 }}>
            <div className="row"><b>{p.name}</b><b style={{ color: 'var(--pri-h)' }}>{rupee(p.rate)}/hr</b></div>
            <div className="mt">Verified · {p.rating} ★ ({p.reviews}) · {p.years} yrs</div>
            <div className="mt">{p.km} km · {p.area}</div>
          </div>
        </Link>
      ))}
    </main>
  );
}
