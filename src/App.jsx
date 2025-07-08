import React, { useState, useContext, useEffect } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { AuthContext } from './context/AuthContext';
import Dashboard from './pages/Dashboard';
import AddPicture from './pages/AddPicture';
import ManagePictures from './pages/ManagePictures';
import AddTravel from './pages/AddTravel';
import ManageTravel from './pages/ManageTravel';
import AddDocument from './pages/AddDocument';
import ManageDocument from './pages/ManageDocuments';
import ChangePassword from './pages/ChangePassword';
import ChangeProfileName from './pages/ChangeProfileName';
import DeleteAccount from './pages/DeleteAccount';
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import ForgotPassword from './pages/ForgotPassword';
import PrivateRoute from './components/PrivateRoute';
import './App.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import EditProfile from './pages/EditProfile';
import UserHeader from "./components/UserHeader";
import ImportFatherTravel from './pages/ImportFatherTravel';
import CleanupFatherTravels from './pages/CleanupFatherTravels';
import ImportFamilyTravels from './pages/ImportFamilyTravels';
import 'react-toastify/dist/ReactToastify.css';
import { ToastContainer } from 'react-toastify';
import AddWealthItem from './pages/AddWealthItem';
import WealthTimeline from './pages/WealthTimeline';
import AddIncomeExpense from './pages/AddIncomeExpense';
import ViewFinance from './pages/ViewFinance';
import AddResidence from './pages/AddResidence';
import ResidenceProgress from "./pages/ResidenceProgress"; 
import ResidenceJourney from "./pages/ResidenceJourney";


function App() {
  const [collapsed, setCollapsed] = useState(false);
  const { user, setUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [setUser]);

  if (loading) {
    return <div className="text-center mt-5">Checking login status...</div>;
  }

  const handleLogout = () => {
    const auth = getAuth();
    auth.signOut().then(() => {
      setUser(null);
      navigate('/login');
    });
  };

  return (
    <div className="d-flex" style={{ minHeight: '100vh', overflowX: 'hidden' }}>
      <Routes>
        {/* Public Routes - no sidebar */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Private Routes - sidebar and header visible */}
        <Route
          path="*"
          element={
            user ? (
              <div className="d-flex w-100">
                <div className={`bg-dark text-white p-3 ${sidebarOpen ? 'd-block' : 'd-none'} d-md-block`} style={{ width: '250px' }}>
                  <div className="mb-4 text-center">
                    <Link to="/" className="d-block text-center mb-2">
                      <img
                        src="/images/bringing_together_logo_transparent.png"
                        alt="Bringing Together Logo"
                        style={{ maxWidth: '100px', height: 'auto' }}
                      />
                    </Link>
                  </div>
                  <ul className="nav flex-column">
                    <hr />
                    <li className="nav-item">
                      <button className="btn btn-toggle align-items-center text-white" data-bs-toggle="collapse" data-bs-target="#travel-collapse">
                        Travel
                      </button>
                      <div className="collapse" id="travel-collapse">
                        <ul className="btn-toggle-nav list-unstyled fw-normal pb-1 small ms-3">
                          <li><Link to="/travel/add" className="nav-link text-white">Add Travel</Link></li>
                          <li><Link to="/travel/manage" className="nav-link text-white">Manage Travel</Link></li>
                        </ul>
                      </div>
                    </li>
                    <li className="nav-item">
                      <button className="btn btn-toggle align-items-center text-white" data-bs-toggle="collapse" data-bs-target="#pictures-collapse">
                        Pictures
                      </button>
                      <div className="collapse" id="pictures-collapse">
                        <ul className="btn-toggle-nav list-unstyled fw-normal pb-1 small ms-3">
                          <li><Link to="/pictures/add" className="nav-link text-white">Add Pictures</Link></li>
                          <li><Link to="/pictures/manage" className="nav-link text-white">Manage Pictures</Link></li>
                        </ul>
                      </div>
                    </li>
                    <li className="nav-item">
                      <button className="btn btn-toggle align-items-center text-white" data-bs-toggle="collapse" data-bs-target="#documents-collapse">
                        Documents
                      </button>
                      <div className="collapse" id="documents-collapse">
                        <ul className="btn-toggle-nav list-unstyled fw-normal pb-1 small ms-3">
                          <li><Link to="/documents" className="nav-link text-white">Add Documents</Link></li>
                          <li><Link to="/manage-document" className="nav-link text-white">Manage Documents</Link></li>
                        </ul>
                      </div>
                    </li>
                    <li className="nav-item">
                      <button className="btn btn-toggle align-items-center text-white" data-bs-toggle="collapse" data-bs-target="#wealth-collapse">
                        Family Wealth
                      </button>
                      <div className="collapse" id="wealth-collapse">
                        <ul className="btn-toggle-nav list-unstyled fw-normal pb-1 small ms-3">
                          <li><Link to="/wealth/add" className="nav-link text-white">Add Asset</Link></li>
                          <li><Link to="/wealth/timeline" className="nav-link text-white">View Timeline</Link></li>
                        </ul>
                      </div>
                    </li>
                    <li className="nav-item">
                      <button className="btn btn-toggle align-items-center text-white" data-bs-toggle="collapse" data-bs-target="#finance-collapse">
                        Income Tracker
                      </button>
                      <div className="collapse" id="finance-collapse">
                        <ul className="btn-toggle-nav list-unstyled fw-normal pb-1 small ms-3">
                          <li><Link to="/finance/add" className="nav-link text-white">Add Income/Expense</Link></li>
                          <li><Link to="/finance/view" className="nav-link text-white">View Income/Expense</Link></li>
                        </ul>
                      </div>
                    </li>


                    <li className="nav-item">
                      <button className="btn btn-toggle align-items-center text-white" data-bs-toggle="collapse" data-bs-target="#Residence-collapse">
                        Residence History
                      </button>
                      <div className="collapse" id="Residence-collapse">
                        <ul className="btn-toggle-nav list-unstyled fw-normal pb-1 small ms-3">
                          <li><Link to="/residence/add" className="nav-link text-white">Add Residence History</Link></li>
                          <li><Link to="/residence-journey" className="nav-link text-white"> View Residence History</Link></li>
                        </ul>
                      </div>
                    </li>

                    <li className="nav-item">
                      <button className="btn btn-toggle align-items-center text-white" data-bs-toggle="collapse" data-bs-target="#account-collapse">
                        Account
                      </button>
                      <div className="collapse" id="account-collapse">
                        <ul className="btn-toggle-nav list-unstyled fw-normal pb-1 small ms-3">
                          <li><Link to="/account/edit" className="nav-link text-white">Change Profile</Link></li>
                          <li><Link to="/account/password" className="nav-link text-white">Change Password</Link></li>
                          <li><Link to="/account/delete" className="nav-link text-white">Delete Account</Link></li>
                        </ul>
                      </div>
                    </li>
                  </ul>

                  <div className="text-center mt-3">
                    <button onClick={handleLogout} className="btn btn-outline-light btn-sm w-100">Logout</button>
                  </div>
                </div>

                <div className="flex-grow-1 p-3" style={{ width: '100%' }}>
                  <button className="btn btn-outline-dark d-md-none m-2" onClick={() => setSidebarOpen(!sidebarOpen)}>☰</button>
                  <UserHeader />
                  <Routes>
                    <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
                    <Route path="/travel/add" element={<PrivateRoute><AddTravel /></PrivateRoute>} />
                    <Route path="/travel/manage" element={<PrivateRoute><ManageTravel /></PrivateRoute>} />
                    <Route path="/pictures/add" element={<PrivateRoute><AddPicture /></PrivateRoute>} />
                    <Route path="/pictures/manage" element={<PrivateRoute><ManagePictures /></PrivateRoute>} />
                    <Route path="/documents" element={<PrivateRoute><AddDocument /></PrivateRoute>} />
                    <Route path="/manage-document" element={<PrivateRoute><ManageDocument /></PrivateRoute>} />
                    <Route path="/account/password" element={<PrivateRoute><ChangePassword /></PrivateRoute>} />
                    <Route path="/account/profile-name" element={<PrivateRoute><ChangeProfileName /></PrivateRoute>} />
                    <Route path="/account/delete" element={<PrivateRoute><DeleteAccount /></PrivateRoute>} />
                    <Route path="/import-father" element={<PrivateRoute><ImportFatherTravel /></PrivateRoute>} />
                    <Route path="/import-family" element={<PrivateRoute><ImportFamilyTravels /></PrivateRoute>} />
                    <Route path="/wealth/add" element={<PrivateRoute><AddWealthItem /></PrivateRoute>} />
                    <Route path="/wealth/timeline" element={<PrivateRoute><WealthTimeline /></PrivateRoute>} />
                    <Route path="/cleanup-father" element={<PrivateRoute><CleanupFatherTravels /></PrivateRoute>} />
                    <Route path="/account/edit" element={<PrivateRoute><EditProfile /></PrivateRoute>} />
                    <Route path="/finance/add" element={<PrivateRoute><AddIncomeExpense /></PrivateRoute>} />
                    <Route path="/finance/view" element={<PrivateRoute><ViewFinance /></PrivateRoute>} />
                    <Route path="/residence/add" element={<PrivateRoute><AddResidence /></PrivateRoute>} />
                    <Route path="/residence-progress" element={<ResidenceProgress />} />
                    <Route path="/residence-journey" element={<ResidenceJourney />} />
                  </Routes>
                </div>
              </div>
            ) : (
              <Login />
            )
          }
        />
      </Routes>
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
    </div>
  );
}

export default App;
