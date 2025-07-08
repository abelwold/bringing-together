// src/pages/Dashboard.jsx

import React, { useState, useEffect} from 'react';
import WorldMapChart from '../WorldMapChart';
import { getFirestore, collection, getDocs } from 'firebase/firestore';
import { app } from '../firebase';
import ResidenceHistory from "./ResidenceHistory";
import DashboardReminders from './DashboardReminders';
import { query, orderBy, limit } from "firebase/firestore";




function Dashboard() {
  const [selectedPerson, setSelectedPerson] = useState('All');
  const [chartType, setChartType] = useState('map');
  const [travelCount, setTravelCount] = useState(0);
  const [travelTypeStats, setTravelTypeStats] = useState({});
  const [recentActivity, setRecentActivity] = useState([]);
  const [mapChartData, setMapChartData] = useState([]);
  const [pictureCount, setPictureCount] = useState(0);
  const [recentPicture, setRecentPicture] = useState(null);
  const [upcomingTravel, setUpcomingTravel] = useState(null);





useEffect(() => {
  const fetchUpcomingTravel = async () => {
    const db = getFirestore(app);
    const travelsRef = collection(db, "travels");
    const snapshot = await getDocs(travelsRef);

    const today = new Date();
    const futureTravels = snapshot.docs
      .map(doc => doc.data())
      .filter(travel => {
        const travelDate = new Date(travel.date);
        return travelDate > today;
      })
      .sort((a, b) => new Date(a.date) - new Date(b.date)); // sort by soonest first

    if (futureTravels.length > 0) {
      setUpcomingTravel(futureTravels[0]);
    } else {
      setUpcomingTravel(null);
    }
  };

  fetchUpcomingTravel();
}, []);

const getDaysLeft = (dateString) => {
  const now = new Date();
  const target = new Date(dateString);
  const diffTime = target - now;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 0;
};






useEffect(() => {
  const fetchPictureStats = async () => {
    const db = getFirestore(app);
    const snapshot = await getDocs(collection(db, "pictures"));
    setPictureCount(snapshot.size);
  };
  fetchPictureStats();
}, []);



useEffect(() => {
  const fetchRecentPicture = async () => {
    const db = getFirestore(app);
    const picturesRef = collection(db, "pictures");

    const q = query(picturesRef, orderBy("createdAt", "desc"), limit(1));
    const snapshot = await getDocs(q);

    console.log("Picture snapshot size:", snapshot.size);

    if (!snapshot.empty) {
      const docData = snapshot.docs[0].data();
      console.log("Fetched picture doc:", docData);
      setRecentPicture(docData);
    } else {
      console.log("No documents found in pictures collection");
      setRecentPicture(null);
    }
  };

  fetchRecentPicture();
}, []);


useEffect(() => {
  const fetchTravelCount = async () => {
    console.log("Fetching travel count for:", selectedPerson);
    
    const db = getFirestore(app);
    const querySnapshot = await getDocs(collection(db, "travels"));

 let filtered;
const validTravelers = ['Father', 'Mother', 'Winta', 'Abel', 'Hiyab'];

if (selectedPerson === "All") {
  filtered = querySnapshot.docs.filter(doc => {
    const dbTraveler = doc.data()?.traveler?.trim();
    return validTravelers.includes(dbTraveler);
  });
} else {
  filtered = querySnapshot.docs.filter(doc => {
    const dbTraveler = doc.data()?.traveler?.trim();
    return dbTraveler?.toLowerCase() === selectedPerson.toLowerCase();
  });
}

    console.log("Filtered count:", filtered.length);
    setTravelCount(filtered.length);
  };

  fetchTravelCount();
}, [selectedPerson]);

useEffect(() => {
  const fetchTravelTypes = async () => {
    const db = getFirestore(app);
    const querySnapshot = await getDocs(collection(db, "travels"));

    const typeCounts = {};

    querySnapshot.docs.forEach(doc => {
      const type = doc.data()?.type?.trim();
      if (type) {
        typeCounts[type] = (typeCounts[type] || 0) + 1;
      }
    });

    setTravelTypeStats(typeCounts);
  };

  fetchTravelTypes();
}, []);

useEffect(() => {
  const fetchRecentActivity = async () => {
    const db = getFirestore(app);

    const travelSnapshot = await getDocs(collection(db, "travels"));
    const pictureSnapshot = await getDocs(collection(db, "pictures")); // Optional, if exists

    const activities = [];

    travelSnapshot.docs.forEach(doc => {
      const data = doc.data();
      if (data.traveler && data.destination) {
        activities.push({
          text: `${data.traveler} added a ${data.type?.toLowerCase() || ''} travel to ${data.destination} ✈️`,
          time: data.createdAt?.toDate?.() || new Date()
        });
      }
    });

    pictureSnapshot.docs.forEach(doc => {
      const data = doc.data();
      if (data.uploader) {
        activities.push({
          text: `${data.uploader} uploaded a picture 📸`,
          time: data.createdAt?.toDate?.() || new Date()
        });
      }
    });

    activities.sort((a, b) => b.time - a.time);
    setRecentActivity(activities.slice(0, 5));
  };

  fetchRecentActivity();
}, []);

useEffect(() => {
  const fetchMapChartData = async () => {
    const db = getFirestore(app);
    const querySnapshot = await getDocs(collection(db, "travels"));

    const validTravelers = ['Father', 'Mother', 'Winta', 'Abel', 'Hiyab'];

    const filtered = querySnapshot.docs.filter(doc => {
      const traveler = doc.data()?.traveler?.trim();
      return selectedPerson === 'All'
        ? validTravelers.includes(traveler)
        : traveler?.toLowerCase() === selectedPerson.toLowerCase();
    });

    const countryCounts = {};

    filtered.forEach(doc => {
      const code = doc.data()?.countryCode;
      const visits = parseInt(doc.data()?.visits) || 1;
      if (code) {
        countryCounts[code] = (countryCounts[code] || 0) + visits;
      }
    });

    const chartData = Object.entries(countryCounts).map(([country, value]) => ({
      country,
      value
    }));

    setMapChartData(chartData);
  };

  fetchMapChartData();
}, [selectedPerson]);


  return (
    
    
    <div className="container-fluid p-4" style={{ maxWidth: '1400px' }}>
      {/* Top Summary Cards */}
      <h3>Dashboard</h3>

    <DashboardReminders />

      <div className="row row-cols-1 row-cols-md-4 g-3 mb-3">
        <div className="col">
          <div className="card shadow-sm border bg-warning-subtle text-center h-100">
            <div className="card-body">
              <h6 className="mb-1">Travels</h6>
              <p className="mb-1 fw-bold">Total {travelCount}</p>
          <select
  className="form-select form-select-sm mt-2"
  value={selectedPerson}
  onChange={(e) => setSelectedPerson(e.target.value)}
>
  <option value="All">All</option>
  <option>Father</option>
  <option>Mother</option>
  <option>Winta</option>
  <option>Abel</option>
  <option>Hiyab</option>
</select>
            </div>
          </div>
        </div>

    <div className="col">
  <div className="card shadow-sm border bg-success-subtle text-center h-100">
    <div className="card-body">
      <h6 className="mb-1">Pictures</h6>
      <p className="fw-bold">{pictureCount}</p>
      
    </div>
  </div>
</div>


        <div className="col">
          <div className="card shadow-sm border bg-danger-subtle text-center h-100">
            <div className="card-body">
              <h6 className="mb-1">Videos</h6>
              <p className="fw-bold">Coming Soon...</p>
             
            </div>
          </div>
        </div>

      <div className="col">
  <div className="card shadow-sm border bg-primary-subtle text-center h-100">
    <div className="card-body">
      <h6 className="mb-2">Upcoming Travel</h6>
      {upcomingTravel ? (
        <>
          <p className="fw-bold mb-1">{upcomingTravel.destination}</p>
          <small className="text-muted d-block mb-2">
            by {upcomingTravel.traveler} on{" "}
            {new Date(upcomingTravel.date).toLocaleDateString()}
          </small>

          {/* Countdown Bar */}
          <div className="text-start small text-muted mb-1">
            {getDaysLeft(upcomingTravel.date)} day(s) left
          </div>
          <div className="progress mb-1" style={{ height: '8px' }}>
            <div
              className="progress-bar bg-info"
              role="progressbar"
              style={{
                width: `${
                  Math.max(
                    0,
                    100 -
                      (getDaysLeft(upcomingTravel.date) /
                        30) *
                        100
                  )
                }%`
              }}
              aria-valuenow={getDaysLeft(upcomingTravel.date)}
              aria-valuemin="0"
              aria-valuemax="30"
            />
          </div>
          <small className="text-muted">
            Countdown to {upcomingTravel.destination}
          </small>
        </>
      ) : (
        <p className="text-muted mb-0">No upcoming travel</p>
      )}
    </div>
  </div>
</div>


      </div>

      {/* Second Row */}
      <div className="row row-cols-1 row-cols-md-4 g-3 mb-3">
    <div className="col">
  <div className="card shadow-sm border bg-info-subtle text-center h-100">
    <div className="card-body">
      <h6 className="mb-2">Recently Uploaded Picture</h6>
      {recentPicture ? (
  <>
    <img
      src={recentPicture.url}
      className="img-fluid rounded"
      alt={recentPicture.title || "Recent Upload"}
      style={{ maxHeight: "140px", objectFit: "cover" }}
    />
    <small className="text-muted d-block mt-2">
      Uploaded by: {recentPicture.takenBy || "Unknown"}
    </small>
  </>
) : (
  <p className="text-muted">No picture found</p>
)}

    </div>
  </div>
</div>



        <div className="col">
          <div className="card shadow-sm border bg-secondary-subtle h-100">
            <div className="card-body">
              <h6 className="mb-2">Recent Activity</h6>
            <ul className="list-unstyled small">
  {recentActivity.map((activity, index) => (
    <li key={index}>
      <strong>{activity.text}</strong>
      <br />
      <small className="text-muted">{activity.time.toLocaleString()}</small>
    </li>
  ))}
</ul>


            </div>
          </div>
        </div>

     <div className="col">
  <div className="card shadow-sm border bg-light text-center h-100">
    <div className="card-body">
      <h6 className="mb-2">Travel Types</h6>

     {chartType === 'pie' && (
  <img
    src={`https://quickchart.io/chart?c=${encodeURIComponent(JSON.stringify({
      type: 'pie',
      data: {
        labels: mapChartData.map(item => item.country),
        datasets: [{ data: mapChartData.map(item => item.value) }]
      }
    }))}`}
    alt="Pie Chart"
    className="img-fluid"
  />
)}

      {/* Legend */}
      <ul className="list-unstyled small text-start mx-auto" style={{ maxWidth: '100px' }}>
        {Object.entries(travelTypeStats).map(([type, count]) => {
          const total = Object.values(travelTypeStats).reduce((a, b) => a + b, 0);
          const percent = ((count / total) * 100).toFixed(1);
          return (
            <li key={type}>
              <span className="badge bg-secondary me-1">&nbsp;</span>
              {type} {percent}%
            </li>
          );
        })}
      </ul>
    </div>
  </div>
</div>


        <div className="col">
          <div className="card shadow-sm border bg-light text-center h-100">
            <div className="card-body">
              <h6 className="mb-2">Storage Usage</h6>
              <div className="progress mb-1">
                <div className="progress-bar" role="progressbar" style={{ width: '75%' }} aria-valuenow="75" aria-valuemin="0" aria-valuemax="100"></div>
              </div>
              <small className="text-muted">75% of 200 GB used</small>
            </div>
          </div>
        </div>
      </div>

      {/* Map Section */}
      <div className="row g-3 mb-3">
        <div className="col">
          <div className="card shadow-sm border bg-light">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h6 className="mb-0">World Map</h6>
                <div>
                  <button className="btn btn-outline-secondary btn-sm me-2" onClick={() => setChartType('map')}>🌍 Map</button>
                  <button className="btn btn-outline-secondary btn-sm me-2" onClick={() => setChartType('bar')}>📊 Bar</button>
                  <button className="btn btn-outline-secondary btn-sm" onClick={() => setChartType('pie')}>🥧 Pie</button>
                </div>
              </div>
             <WorldMapChart
  selectedPerson={selectedPerson}
  chartType={chartType}
/>
<div className="bg-white shadow-md rounded p-4">
          <ResidenceHistory />
        </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Summary */}
   
    </div>
  );
}

export default Dashboard;
