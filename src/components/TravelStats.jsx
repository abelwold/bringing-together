import { records } from "../private";
// src/components/TravelStats.jsx

import React, { useState, useEffect } from 'react';
import { WorldMap } from 'react-svg-worldmap';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend } from 'recharts';
import { getFirestore, query, where, getDocs } from 'firebase/firestore';

const COLORS = ['#007bff', '#e83e8c', '#fd7e14', '#20c997', '#6f42c1', '#ffc107'];

function TravelStats({ selectedPerson }) {
  const [countryStats, setCountryStats] = useState([]);
  const [view, setView] = useState('map');

  useEffect(() => {
    const fetchTravelData = async () => {
      try {
        const db = getFirestore();
        const q = query(records("travels"), where('traveler', '==', selectedPerson));
        const snapshot = await getDocs(q);

        const formatted = snapshot.docs.map(doc => {
          const data = doc.data();
          return {
            country: data.countryCode,
            visits: data.visits || 1,
          };
        });

        setCountryStats(formatted);
      } catch (err) {
        console.error('Error fetching travel data:', err);
      }
    };

    fetchTravelData();
  }, [selectedPerson]);

  const mapData = countryStats.map(item => ({ country: item.country, value: item.visits }));

  return (
    <div className="card p-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5 className="mb-0">Travel Stats - {selectedPerson}</h5>
        <select className="form-select w-auto" value={view} onChange={(e) => setView(e.target.value)}>
          <option value="map">🌍 Map</option>
          <option value="bar">📊 Bar Chart</option>
          <option value="pie">🥧 Pie Chart</option>
        </select>
      </div>

      {view === 'map' && (
        <WorldMap color="#007bff" valueSuffix=" visits" size="responsive" data={mapData} />
      )}

      {view === 'bar' && (
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={countryStats}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="country" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="visits" fill="#007bff" />
          </BarChart>
        </ResponsiveContainer>
      )}

      {view === 'pie' && (
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie data={countryStats} dataKey="visits" nameKey="country" outerRadius={80} fill="#8884d8" label>
              {countryStats.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      )}

      <p className="text-muted mt-3">
        <strong>{selectedPerson}</strong> has visited <strong>{mapData.length}</strong> {mapData.length === 1 ? 'country' : 'countries'}.
      </p>
    </div>
  );
}

export default TravelStats;
