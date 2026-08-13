import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function Dashboard(){
  const [years] = useState([2011, 2015, 2020, 2025]);
  const [year, setYear] = useState(2020);
  const [parties, setParties] = useState([]);
  const [constituencies, setConstituencies] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const apiBase = process.env.REACT_APP_API_URL || window.location.origin.replace(/:3000$/, ':5000');

  useEffect(() => {
    async function init(){
      setLoading(true);
      const token = localStorage.getItem('token');
      const headers = token ? { Authorization: 'Bearer ' + token } : {};
      try{
        const [partyRes, candidateRes, resultsRes, meRes] = await Promise.all([
          axios.get(`${apiBase}/api/parties`, { headers }),
          axios.get(`${apiBase}/api/candidates`, { headers }),
          axios.get(`${apiBase}/api/results?year=${year}`, { headers }),
          axios.get(`${apiBase}/api/me`, { headers }).catch(() => null)
        ]);
        setParties(partyRes.data || []);
        // derive constituencies from candidates or results
        const consSet = new Set();
        (candidateRes.data || []).forEach(c => c.constituency && consSet.add(c.constituency));
        (resultsRes.data || []).forEach(r => r.constituency && consSet.add(r.constituency));
        setConstituencies(Array.from(consSet));
        setResults(resultsRes.data || []);
        setUser(meRes?.data || null);
      }catch(err){
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [apiBase, year]);

  async function applyFilters(selectedConstituency, selectedParty){
    setLoading(true);
    const token = localStorage.getItem('token');
    const headers = token ? { Authorization: 'Bearer ' + token } : {};
    let url = `${apiBase}/api/results?year=${year}`;
    if (selectedConstituency) url += `&constituency=${encodeURIComponent(selectedConstituency)}`;
    if (selectedParty) url += `&party=${encodeURIComponent(selectedParty)}`;
    try{
      const res = await axios.get(url, { headers });
      setResults(res.data || []);
    }catch(err){
      console.error(err);
    } finally { setLoading(false); }
  }

  return (
    <div style={{ padding: 20 }}>
      <h2>Dashboard</h2>
      <div style={{ marginBottom: 12 }}>
        <label style={{ marginRight: 8 }}>Year</label>
        <select value={year} onChange={e => setYear(Number(e.target.value))}>
          {years.map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      <div style={{ marginBottom: 12 }}>
        <strong>Quick filters</strong>
        <div style={{ marginTop: 8 }}>
          <label style={{ marginRight: 8 }}>Constituency</label>
          <select onChange={e => applyFilters(e.target.value, null)}>
            <option value="">(all)</option>
            {constituencies.map(c => <option key={c} value={c}>{c}</option>)}
          </select>

          <label style={{ marginLeft: 12, marginRight: 8 }}>Party</label>
          <select onChange={e => applyFilters(null, e.target.value)}>
            <option value="">(all)</option>
            {parties.map(p => <option key={p.code} value={p.code}>{p.code} - {p.name}</option>)}
          </select>
        </div>
      </div>

      {loading ? <div>Loading...</div> : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ textAlign: 'left', borderBottom: '1px solid #ddd' }}>Constituency</th>
              <th style={{ textAlign: 'left', borderBottom: '1px solid #ddd' }}>Year</th>
              <th style={{ textAlign: 'left', borderBottom: '1px solid #ddd' }}>Winner</th>
              <th style={{ textAlign: 'left', borderBottom: '1px solid #ddd' }}>Party</th>
              <th style={{ textAlign: 'right', borderBottom: '1px solid #ddd' }}>Votes</th>
            </tr>
          </thead>
          <tbody>
            {results.map(r => (
              <tr key={r.constituency + '-' + r.year}>
                <td style={{ padding: '6px 8px' }}>{r.constituency}</td>
                <td style={{ padding: '6px 8px' }}>{r.year}</td>
                <td style={{ padding: '6px 8px' }}>{r.winner}</td>
                <td style={{ padding: '6px 8px' }}>{r.party}</td>
                <td style={{ padding: '6px 8px', textAlign: 'right' }}>{r.votes?.toLocaleString?.() || r.votes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div style={{ marginTop: 12, color: '#6b7280' }}>
        {user ? `Signed in as ${user.displayName} (${user.role})` : 'Not signed in'}
      </div>
    </div>
  );
}
