import React, { useState, useContext, useEffect } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { AuthContext } from "./context/AuthContext";

import Login from "./pages/Login";
import SignUp from "./pages/SignUp";
import ForgotPassword from "./pages/ForgotPassword";
import PrivateRoute from "./components/PrivateRoute";

import Dashboard from "./pages/Dashboard";
import AddPicture from "./pages/AddPicture";
import ManagePictures from "./pages/ManagePictures";
import AddTravel from "./pages/AddTravel";
import ManageTravel from "./pages/ManageTravel";
import AddDocument from "./pages/AddDocument";
import ManageDocument from "./pages/ManageDocuments";
import ChangePassword from "./pages/ChangePassword";
import DeleteAccount from "./pages/DeleteAccount";
import EditProfile from "./pages/EditProfile";
import UserHeader from "./components/UserHeader";
import ImportFatherTravel from "./pages/ImportFatherTravel";
import CleanupFatherTravels from "./pages/CleanupFatherTravels";
import ImportFamilyTravels from "./pages/ImportFamilyTravels";
import AddWealthItem from "./pages/AddWealthItem";
import WealthTimeline from "./pages/WealthTimeline";
import AddIncomeExpense from "./pages/AddIncomeExpense";
import ViewFinance from "./pages/ViewFinance";
import AddResidence from "./pages/AddResidence";
import ResidenceProgress from "./pages/ResidenceProgress";
import ResidenceJourney from "./pages/ResidenceJourney";

import Sidebar from "./components/Sidebar";
import "./styles/sidebar.css";
import "./App.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";

function App() {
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

  const handleLogout = () => {
    const auth = getAuth();
    auth.signOut().then(() => {
      setUser(null);
      navigate("/login");
    });
  };

  if (loading) {
    return <div className="text-center mt-5">Checking login status...</div>;
  }

  return (
    <div className="d-flex" style={{ minHeight: "100vh", overflowX: "hidden" }}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        <Route
  path="*"
  element={
    user ? (
      <div className="app-shell">
        <Sidebar
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onLogout={handleLogout}
        />

        <main className="app-content">
          <div className="page-wrap">
          <button
            className="btn btn-outline-dark d-md-none m-2"
            onClick={() => setSidebarOpen(true)}
          >
            ☰
          </button>

          <div className="px-3">
            <UserHeader />
          </div>

          <div className="p-3">
            <Routes>
              <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
              <Route path="/travel/add" element={<PrivateRoute><AddTravel /></PrivateRoute>} />
              <Route path="/travel/manage" element={<PrivateRoute><ManageTravel /></PrivateRoute>} />
              <Route path="/pictures/add" element={<PrivateRoute><AddPicture /></PrivateRoute>} />
              <Route path="/pictures/manage" element={<PrivateRoute><ManagePictures /></PrivateRoute>} />
              <Route path="/documents" element={<PrivateRoute><AddDocument /></PrivateRoute>} />
              <Route path="/manage-document" element={<PrivateRoute><ManageDocument /></PrivateRoute>} />
              <Route path="/account/password" element={<PrivateRoute><ChangePassword /></PrivateRoute>} />
              <Route path="/account/delete" element={<PrivateRoute><DeleteAccount /></PrivateRoute>} />
              <Route path="/account/edit" element={<PrivateRoute><EditProfile /></PrivateRoute>} />
              <Route path="/import-father" element={<PrivateRoute><ImportFatherTravel /></PrivateRoute>} />
              <Route path="/import-family" element={<PrivateRoute><ImportFamilyTravels /></PrivateRoute>} />
              <Route path="/cleanup-father" element={<PrivateRoute><CleanupFatherTravels /></PrivateRoute>} />
              <Route path="/wealth/add" element={<PrivateRoute><AddWealthItem /></PrivateRoute>} />
              <Route path="/wealth/timeline" element={<PrivateRoute><WealthTimeline /></PrivateRoute>} />
              <Route path="/finance/add" element={<PrivateRoute><AddIncomeExpense /></PrivateRoute>} />
              <Route path="/finance/view" element={<PrivateRoute><ViewFinance /></PrivateRoute>} />
              <Route path="/residence/add" element={<PrivateRoute><AddResidence /></PrivateRoute>} />
              <Route path="/residence-progress" element={<ResidenceProgress />} />
              <Route path="/residence-journey" element={<ResidenceJourney />} />
            </Routes>
          </div>
          </div>
        </main>
      </div>
    ) : (
      <Login />
    )
  }
/>

      </Routes>

      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
}

export default App;
