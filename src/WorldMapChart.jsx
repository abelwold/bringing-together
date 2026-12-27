import { records } from "./private";
// Updated WorldMapChart.jsx to expand map to full card width and height
import React, { useEffect, useState } from 'react';
import { WorldMap } from 'react-svg-worldmap';
import { getFirestore, getDocs } from 'firebase/firestore';

function WorldMapChart({ selectedPerson, chartType = 'map' }) {
  const [mapData, setMapData] = useState([]);

  useEffect(() => {
    const fetchTravelCountries = async () => {
      try {
        const db = getFirestore();
        const querySnapshot = await getDocs(records("travels"));

        const validTravelers = ['Father', 'Mother', 'Winta', 'Abel', 'Hiyab'];

        const countryCounts = {};

        querySnapshot.docs.forEach(doc => {
          const data = doc.data();
          const traveler = data?.traveler?.trim();
          const country = data?.countryCode;
          const visits = parseInt(data?.visits) || 1;

          if (
            (selectedPerson === 'All' || traveler?.toLowerCase() === selectedPerson.toLowerCase()) &&
            country
          ) {
            countryCounts[country] = (countryCounts[country] || 0) + visits;
          }
        });

        const formatted = Object.entries(countryCounts).map(([country, value]) => ({
          country,
          value
        }));

        setMapData(formatted);
      } catch (err) {
        console.error('Error fetching map data:', err);
      }
    };

    fetchTravelCountries();
  }, [selectedPerson]);

  const totalVisits = mapData.reduce((sum, item) => sum + (parseInt(item.value) || 0), 0);

  if (chartType === 'bar') {
    const top5 = [...mapData].sort((a, b) => b.value - a.value).slice(0, 5);
    return (
      <img
        src={`https://quickchart.io/chart?c=${encodeURIComponent(
          JSON.stringify({
            type: 'bar',
            data: {
              labels: top5.map(item => item.country),
              datasets: [
                {
                  label: 'Visits',
                  data: top5.map(item => item.value),
                  backgroundColor: [
                    '#007bff',
                    '#28a745',
                    '#ffc107',
                    '#dc3545',
                    '#17a2b8'
                  ],
                  borderRadius: 6,
                  borderSkipped: false,
                },
              ],
            },
            options: {
              indexAxis: 'y',
              plugins: {
                legend: { display: false },
                title: {
                  display: true,
                  text: `Top 5 Countries Visited by ${selectedPerson}`,
                  font: { size: 16 },
                },
                tooltip: {
                  enabled: true,
                  callbacks: {
                    label: function (context) {
                      return `${context.label}: ${context.raw} visits`;
                    },
                  },
                },
              },
              scales: {
                x: {
                  beginAtZero: true,
                  grid: { color: '#e0e0e0' },
                  ticks: { font: { size: 12 } },
                },
                y: {
                  ticks: { font: { size: 12 } },
                },
              },
              responsive: true,
              animation: {
                duration: 1000,
                easing: 'easeOutQuart',
              },
            },
          })
        )}`}
        alt="Top 5 Bar Chart"
        className="img-fluid"
      />
    );
  }

  if (chartType === 'pie') {
    return (
      <img
        src={`https://quickchart.io/chart?c=${encodeURIComponent(
          JSON.stringify({
            type: 'pie',
            data: {
              labels: mapData.map(item => item.country),
              datasets: [
                {
                  data: mapData.map(item => item.value),
                },
              ],
            },
            options: {
              plugins: {
                tooltip: {
                  callbacks: {
                    label: function (context) {
                      return `${context.label}: ${context.raw} visits`;
                    },
                  },
                },
              },
            },
          })
        )}`}
        alt="Pie Chart"
        className="img-fluid"
      />
    );
  }

  // Default: World Map full size
  return (
    <div className="card p-4" style={{ minHeight: '550px' }}>

      <h6 className="fw-bold">World Map - {selectedPerson}</h6>

<div className="card w-100" style={{ overflow: 'hidden' }}>
  <div
    style={{
      position: 'relative',
      width: '100%',
      paddingBottom: '56.25%', // 16:9 ratio (you can try 50% for a squarer map)
    }}
  >
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        height: '100%',
        width: '100%',
      }}
    >
      <WorldMap
        color="#007bff"
        valueSuffix=" visits"
        size="responsive"
        data={mapData}
        style={{
          height: '100%',
          width: '100%',
          borderRadius: '10px', boxShadow: '0 0 10px rgba(0,0,0,0.05)'
        }}

      />
    </div>
  </div>
</div>





    <p className="mb-0 small">
        <strong>{selectedPerson}</strong> has made <strong>{totalVisits}</strong> total visits across{' '}
        {mapData.length} {mapData.length === 1 ? 'country' : 'countries'}.
      </p>

    </div>
  );
}

export default WorldMapChart;
