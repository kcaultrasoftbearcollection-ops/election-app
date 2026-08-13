import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { MapContainer, TileLayer, GeoJSON } from 'react-leaflet';

const personaCopy = {
  civilian: {
    title: 'Civilian voter view',
    intro: 'Explore your constituency and understand who is contesting in the area.',
    emptyState: 'Select a constituency to see the local candidate and party details.',
    summaryLabel: 'What this means for you',
    summaryText: 'This view highlights the candidate and party connected to the selected constituency so you can quickly understand the local race.'
  },
  government: {
    title: 'Government operations view',
    intro: 'Review boundary data and electoral details for oversight, reporting, and cross-constituency checks.',
    emptyState: 'Select a constituency to inspect the available boundary and results data.',
    summaryLabel: 'Operational focus',
    summaryText: 'This view emphasises the boundary code and the related dataset detail so officials can compare information across constituencies.'
  }
};

export default function MapPage(){
  const [geo, setGeo] = useState(null);
  const [selectedFeature, setSelectedFeature] = useState(null);
  const [parties, setParties] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [results, setResults] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState(localStorage.getItem('userRole') || 'civilian');
  const mapRef = useRef(null);

  const apiBase = process.env.REACT_APP_API_URL || window.location.origin.replace(/:3000$/, ':5000');
  const roleCopy = personaCopy[userRole] || personaCopy.civilian;
  const isGovernmentUser = userRole === 'government';
  const [year, setYear] = useState(2020);

  useEffect(() => {
    async function fetchData(){
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Missing auth token. Please log in first.');
        setLoading(false);
        return;
      }
      try{
        const headers = { Authorization: 'Bearer ' + token };
        const [boundaryRes, partyRes, candidateRes, resultRes, meRes] = await Promise.all([
          axios.get(`${apiBase}/api/boundaries${year ? '?year=' + year : ''}`, { headers }),
          axios.get(`${apiBase}/api/parties`, { headers }),
          axios.get(`${apiBase}/api/candidates`, { headers }),
          axios.get(`${apiBase}/api/results`, { headers }),
          axios.get(`${apiBase}/api/me`, { headers }).catch(() => null)
        ]);

        setGeo(boundaryRes.data);
        setParties(partyRes.data);
        setCandidates(candidateRes.data);
        setResults(resultRes.data);
        if (meRes && meRes.data && meRes.data.role) {
          setUserRole(meRes.data.role);
          if (meRes.data.constituency && meRes.data.constituency.name) {
            // store constituency name in local storage for quick access
            localStorage.setItem('userConstituency', meRes.data.constituency.name);
          }
        }
      }catch(err){
        console.error(err);
        setError('Failed to load election data.');
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [apiBase, year]);

  useEffect(() => {
    if (!geo || !mapRef.current) return;
    try {
      const { current: map } = mapRef;
      const bounds = geo.features.reduce((acc, feature) => {
        if (!feature.geometry || feature.geometry.type !== 'Polygon') return acc;
        const coords = feature.geometry.coordinates[0].map(([lng, lat]) => [lat, lng]);
        if (coords.length) {
          return acc ? acc.concat(coords) : coords;
        }
        return acc;
      }, null);
      if (bounds && bounds.length > 0) {
        map.fitBounds(bounds, { padding: [20, 20] });
      }
    } catch (err) {
      console.warn('Could not fit bounds', err);
    }
  }, [geo]);

  function onEachFeature(feature, layer){
    if (!feature.properties) return;
    const { name, code } = feature.properties;
    const popupContent = `<div><strong>${name || 'Unknown'}</strong><br/>Code: ${code || 'N/A'}</div>`;
    layer.bindPopup(popupContent);
    layer.on({
      click: () => {
        setSelectedFeature(feature.properties);
      }
    });
  }

  function styleFeature(feature){
    const highlighted = selectedFeature && feature.properties && feature.properties.code === selectedFeature.code;
    return {
      color: highlighted ? '#d53e2f' : '#004d99',
      weight: highlighted ? 3 : 2,
      fillColor: highlighted ? '#fc8d59' : '#3388ff',
      fillOpacity: 0.3
    };
  }

  const selectedCandidates = selectedFeature ? candidates.filter(c => c.constituency === selectedFeature.name) : [];
  const selectedResult = selectedFeature ? results.find(r => r.constituency === selectedFeature.name) : null;
  const selectedParty = selectedResult ? parties.find(p => p.code === selectedResult.party) : null;
  const roleLabel = isGovernmentUser ? 'Government user' : 'Civilian voter';
  const summaryText = selectedFeature
    ? (isGovernmentUser
      ? `Boundary ${selectedFeature.code || 'N/A'} can be checked against the available dataset for reporting, oversight, and comparison.`
      : `${selectedFeature.name || 'This constituency'} is now highlighted. Review the candidates and party information below to understand the local race.`)
    : roleCopy.emptyState;

  return (
    <div style={{ height: '100vh', position: 'relative', background: '#eef4fb' }}>
      <div style={{ position: 'absolute', zIndex: 1000, left: 10, top: 10, background: 'rgba(255,255,255,0.97)', padding: 14, borderRadius: 12, minWidth: 300, maxWidth: 380, boxShadow: '0 8px 24px rgba(15, 23, 42, 0.12)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <h3 style={{ margin: 0 }}>{roleCopy.title}</h3>
          <span style={{ background: isGovernmentUser ? '#dbeafe' : '#dcfce7', color: isGovernmentUser ? '#1d4ed8' : '#166534', padding: '4px 8px', borderRadius: 999, fontSize: '0.8rem', fontWeight: 700 }}>{roleLabel}</span>
        </div>

        <div style={{ marginBottom: 10 }}>
          <label style={{ marginRight: 8 }}>Boundaries year</label>
          <select value={year} onChange={e => setYear(Number(e.target.value))}>
            <option value={2011}>2011</option>
            <option value={2015}>2015</option>
            <option value={2020}>2020</option>
            <option value={2025}>2025</option>
          </select>
        </div>

        <p style={{ margin: '0 0 10px 0', color: '#475569', fontSize: '0.95rem' }}>{roleCopy.intro}</p>
        {loading ? (
          <div style={{ color: '#334155' }}>Loading election data...</div>
        ) : error ? (
          <div style={{ color: '#b91c1c' }}>{error}</div>
        ) : (
          <>
            <div style={{ background: '#f8fafc', borderRadius: 8, padding: 10, marginBottom: 10 }}>
              <strong>{roleCopy.summaryLabel}</strong>
              <div style={{ marginTop: 4, color: '#334155', fontSize: '0.92rem' }}>{summaryText}</div>
            </div>
            {selectedFeature ? (
              <div>
                <div><strong>Constituency:</strong> {selectedFeature.name || 'Unknown'}</div>
                <div><strong>Code:</strong> {selectedFeature.code || 'N/A'}</div>
                {selectedResult && (
                  <>
                    <div style={{ marginTop: 8 }}><strong>Winner:</strong> {selectedResult.winner}</div>
                    <div><strong>Party:</strong> {selectedParty?.name || selectedResult.party}</div>
                    <div><strong>Votes:</strong> {selectedResult.votes.toLocaleString()}</div>
                  </>
                )}
                {selectedCandidates.length > 0 && (
                  <div style={{ marginTop: 8 }}>
                    <strong>{isGovernmentUser ? 'Candidates on record' : 'Candidates to know about'}</strong>
                    <ul style={{ margin: '4px 0 0 16px', padding: 0, listStyleType: 'disc' }}>
                      {selectedCandidates.map(c => (
                        <li key={c.id}>{c.name} ({parties.find(p => p.id === c.party_id)?.code || 'N/A'})</li>
                      ))}
                    </ul>
                  </div>
                )}
                {isGovernmentUser && (
                  <div style={{ marginTop: 8, background: '#eff6ff', borderRadius: 8, padding: 8 }}>
                    <strong>Government notes</strong>
                    <div style={{ fontSize: '0.9rem', color: '#334155', marginTop: 4 }}>Use this panel to compare boundary data with the parties, candidates, and results currently available in the system.</div>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ color: '#64748b' }}>Click a constituency polygon to see details here.</div>
            )}
          </>
        )}
      </div>

      <MapContainer center={[1.3521,103.8198]} zoom={11} style={{ height: '100%', width: '100%' }} whenCreated={mapInstance => { mapRef.current = mapInstance; }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="http://osm.org/copyright">OpenStreetMap</a> contributors'
        />
        {geo && <GeoJSON data={geo} onEachFeature={onEachFeature} style={styleFeature} />}
      </MapContainer>
    </div>
  );
}

