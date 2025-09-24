import { useRouter } from 'next/router';
import useSWR from 'swr';
const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
const fetcher = (url) => fetch(url).then(r => r.json());

export default function ProductPage() {
  const router = useRouter();
  const { id } = router.query;
  const { data, error } = useSWR(id ? `${API}/api/v1/products/${id}` : null, fetcher);

  if (!id) return null;
  if (error) return <div className="p-6">Failed to load</div>;
  if (!data) return <div className="p-6">Loading...</div>;

  const p = data;
  return (
    <div className="p-6">
      <h1 style={{fontSize:24,fontWeight:700}}>{p.title}</h1>
      <p style={{fontSize:14}}>{p.author}</p>
      <img src={`${API}/static/images/sherlock.jpg`} alt={p.title} style={{width:180,height:240}}/>
      <p style={{marginTop:12}}>{p.description}</p>
      <p style={{marginTop:8}}>Price: ₹{p.price}</p>
      <button onClick={async () => { await fetch(`${API}/api/v1/products/${p.id}/refresh`, { method: 'POST' }); alert('Refresh requested.'); }} style={{marginTop:12,padding:'8px 12px',background:'#2563eb',color:'#fff',borderRadius:6}}>Refresh</button>
    </div>
  );
}
