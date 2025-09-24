import useSWR from 'swr';
import Link from 'next/link';
const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const fetcher = (url) => fetch(url).then(r => r.json());

export default function Home() {
  const { data, error } = useSWR(`${API}/api/v1/products`, fetcher);

  if (error) return <div className="p-6">Failed to load</div>;
  if (!data) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Product Data Explorer</h1>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
        {data.data.map(p => (
          <div key={p.id} style={{border:'1px solid #eee',padding:12,borderRadius:8}}>
            <img src={`${API}/static/images/sherlock.jpg`} alt={p.title} style={{width:120,height:160,objectFit:'cover'}}/>
            <h2 style={{fontSize:18,fontWeight:600}}>{p.title}</h2>
            <p style={{fontSize:14}}>{p.author}</p>
            <p style={{marginTop:8}}>₹{p.price}</p>
            <Link href={`/product/${p.id}`}><a style={{color:'#2563eb'}}>View</a></Link>
          </div>
        ))}
      </div>
    </div>
  );
}
