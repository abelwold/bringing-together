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
    

  <div className="container-fluid py-4" style={{ maxWidth: "1400px" }}>
    {/* Header */}
    <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
      <div>
        <h3 className="mb-1 fw-semibold">Dashboard</h3>
        <div className="text-muted small">
          Family overview and recent updates
        </div>
      </div>

      <div className="d-flex flex-wrap align-items-center gap-2">
        <div className="bg-white border rounded px-3 py-2 d-flex align-items-center gap-2 shadow-sm">
          <div className="text-muted small">Person</div>
          <select
            className="form-select form-select-sm border-0 p-0"
            style={{ width: 140 }}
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

        <div className="btn-group shadow-sm">
          <button
            className={`btn btn-sm ${chartType === "map" ? "btn-dark" : "btn-outline-dark"}`}
            onClick={() => setChartType("map")}
          >
            Map
          </button>
          <button
            className={`btn btn-sm ${chartType === "bar" ? "btn-dark" : "btn-outline-dark"}`}
            onClick={() => setChartType("bar")}
          >
            Bar
          </button>
          <button
            className={`btn btn-sm ${chartType === "pie" ? "btn-dark" : "btn-outline-dark"}`}
            onClick={() => setChartType("pie")}
          >
            Pie
          </button>
        </div>
      </div>
    </div>

    <DashboardReminders />

    {/* Stats row */}
    <div className="row g-3 mb-3">
      <div className="col-12 col-md-6 col-lg-3">
        <div className="card border-0 shadow-sm h-100">
          <div className="card-body">
            <div className="d-flex align-items-start justify-content-between">
              <div>
                <div className="text-muted small">Travels</div>
                <div className="fs-4 fw-semibold">{travelCount}</div>
                <div className="text-muted small">Total records</div>
              </div>
              <div className="rounded-circle bg-dark text-white d-flex align-items-center justify-content-center"
                   style={{ width: 40, height: 40 }}>
                ✈️
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="col-12 col-md-6 col-lg-3">
        <div className="card border-0 shadow-sm h-100">
          <div className="card-body">
            <div className="d-flex align-items-start justify-content-between">
              <div>
                <div className="text-muted small">Pictures</div>
                <div className="fs-4 fw-semibold">{pictureCount}</div>
                <div className="text-muted small">Uploaded</div>
              </div>
              <div className="rounded-circle bg-dark text-white d-flex align-items-center justify-content-center"
                   style={{ width: 40, height: 40 }}>
                📸
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="col-12 col-md-6 col-lg-3">
        <div className="card border-0 shadow-sm h-100">
          <div className="card-body">
            <div className="d-flex align-items-start justify-content-between">
              <div>
                <div className="text-muted small">Videos</div>
                <div className="fs-6 fw-semibold">Coming soon</div>
                <div className="text-muted small">Module planned</div>
              </div>
              <div className="rounded-circle bg-dark text-white d-flex align-items-center justify-content-center"
                   style={{ width: 40, height: 40 }}>
                🎬
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="col-12 col-md-6 col-lg-3">
        <div className="card border-0 shadow-sm h-100">
          <div className="card-body">
            <div className="d-flex align-items-start justify-content-between">
              <div className="w-100">
                <div className="text-muted small mb-1">Upcoming travel</div>

                {upcomingTravel ? (
                  <>
                    <div className="fw-semibold">{upcomingTravel.destination}</div>
                    <div className="text-muted small mb-2">
                      {upcomingTravel.traveler} on {new Date(upcomingTravel.date).toLocaleDateString()}
                    </div>

                    <div className="d-flex align-items-center justify-content-between small text-muted mb-1">
                      <span>{getDaysLeft(upcomingTravel.date)} day(s) left</span>
                      <span>Next</span>
                    </div>

                    <div className="progress" style={{ height: 8 }}>
                      <div
                        className="progress-bar"
                        role="progressbar"
                        style={{
                          width: `${Math.max(0, 100 - (getDaysLeft(upcomingTravel.date) / 30) * 100)}%`,
                        }}
                      />
                    </div>
                  </>
                ) : (
                  <div className="text-muted small">No upcoming travel</div>
                )}
              </div>

              <div className="rounded-circle bg-dark text-white d-flex align-items-center justify-content-center ms-2"
                   style={{ width: 40, height: 40 }}>
                ⏳
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    {/* Content grid */}
    <div className="row g-3 mb-3">
      <div className="col-12 col-lg-8">
        <div className="card border-0 shadow-sm h-100">
          <div className="card-body">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <div>
                <div className="fw-semibold">World map</div>
                <div className="text-muted small">Visits by country</div>
              </div>
            </div>

            <div className="bg-white rounded border p-2">
              <WorldMapChart selectedPerson={selectedPerson} chartType={chartType} />
            </div>
          </div>
        </div>
      </div>

      <div className="col-12 col-lg-4">
        <div className="card border-0 shadow-sm h-100">
          <div className="card-body">
            <div className="fw-semibold mb-1">Recent activity</div>
            <div className="text-muted small mb-3">Latest actions across modules</div>

            {recentActivity.length ? (
              <div className="list-group list-group-flush">
                {recentActivity.map((activity, index) => (
                  <div key={index} className="list-group-item px-0">
                    <div className="small fw-semibold">{activity.text}</div>
                    <div className="text-muted small">{activity.time.toLocaleString()}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-muted small">No recent activity yet</div>
            )}
          </div>
        </div>
      </div>
    </div>

    {/* Second content row */}
    <div className="row g-3">
      <div className="col-12 col-lg-4">
        <div className="card border-0 shadow-sm h-100">
          <div className="card-body">
            <div className="fw-semibold mb-1">Latest picture</div>
            <div className="text-muted small mb-3">Most recently uploaded</div>

            {recentPicture ? (
              <>
                <img
                  src={recentPicture.url}
                  className="img-fluid rounded border"
                  alt={recentPicture.title || "Recent upload"}
                  style={{ height: 180, width: "100%", objectFit: "cover" }}
                />
                <div className="text-muted small mt-2">
                  Uploaded by {recentPicture.takenBy || "Unknown"}
                </div>
              </>
            ) : (
              <div className="text-muted small">No picture found</div>
            )}
          </div>
        </div>
      </div>

      <div className="col-12 col-lg-8">
        <div className="card border-0 shadow-sm h-100">
          <div className="card-body">
            <div className="fw-semibold mb-1">Residence history</div>
            <div className="text-muted small mb-3">Timeline and movement story</div>

            <div className="bg-white rounded border p-3">
              <ResidenceHistory />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

  
}

export default Dashboard;
