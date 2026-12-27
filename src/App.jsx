import React, { lazy, Suspense, useState, useContext, useEffect } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { AuthContext } from "./context/AuthContext";

import Login from "./pages/Login";
import PrivateRoute from "./components/PrivateRoute";

import UserHeader from "./components/UserHeader";

import Sidebar from "./components/Sidebar";
import "./styles/sidebar.css";
import "./App.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";

const SignUp = lazy(() => import("./pages/SignUp"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const MemberPages = lazy(() => import("./pages/MemberPages"));
const Home = lazy(() => import("./pages/Home"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const AddPicture = lazy(() => import("./pages/AddPicture"));
const ManagePictures = lazy(() => import("./pages/ManagePictures"));
const AddTravel = lazy(() => import("./pages/AddTravel"));
const ManageTravel = lazy(() => import("./pages/ManageTravel"));
const AddDocument = lazy(() => import("./pages/AddDocument"));
const ManageDocument = lazy(() => import("./pages/ManageDocuments"));
const ChangePassword = lazy(() => import("./pages/ChangePassword"));
const DeleteAccount = lazy(() => import("./pages/DeleteAccount"));
const EditProfile = lazy(() => import("./pages/EditProfile"));
const AddWealthItem = lazy(() => import("./pages/AddWealthItem"));
const WealthTimeline = lazy(() => import("./pages/WealthTimeline"));
const AddIncomeExpense = lazy(() => import("./pages/AddIncomeExpense"));
const ViewFinance = lazy(() => import("./pages/ViewFinance"));
const AddResidence = lazy(() => import("./pages/AddResidence"));
const ResidenceProgress = lazy(() => import("./pages/ResidenceProgress"));
const ResidenceJourney = lazy(() => import("./pages/ResidenceJourney"));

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
      <Suspense fallback={<div role="status" className="p-4">Loading…</div>}>
      <Routes>
        <Route path="/" element={user ? <Home key={user.uid} onLogout={handleLogout}/> : <Login />} />
        {["/space","/tree"].map(path => <Route key={path} path={path} element={<PrivateRoute><MemberPages key={user?.uid} tree={path==="/tree"} onLogout={handleLogout}/></PrivateRoute>} />)}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        <Route
  path="*"
  element={
    user ? (
      <div className="app-shell" key={user.uid}>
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
            <Suspense fallback={<div role="status">Loading…</div>}>
            <Routes>
              <Route path="/explore" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
              <Route path="/travel/add" element={<PrivateRoute><AddTravel /></PrivateRoute>} />
              <Route path="/travel/manage" element={<PrivateRoute><ManageTravel /></PrivateRoute>} />
              <Route path="/pictures/add" element={<PrivateRoute><AddPicture /></PrivateRoute>} />
              <Route path="/pictures/manage" element={<PrivateRoute><ManagePictures /></PrivateRoute>} />
              <Route path="/documents" element={<PrivateRoute><AddDocument /></PrivateRoute>} />
              <Route path="/manage-document" element={<PrivateRoute><ManageDocument /></PrivateRoute>} />
              <Route path="/account/password" element={<PrivateRoute><ChangePassword /></PrivateRoute>} />
              <Route path="/account/delete" element={<PrivateRoute><DeleteAccount /></PrivateRoute>} />
              <Route path="/account/edit" element={<PrivateRoute><EditProfile /></PrivateRoute>} />
              <Route path="/wealth/add" element={<PrivateRoute><AddWealthItem /></PrivateRoute>} />
              <Route path="/wealth/timeline" element={<PrivateRoute><WealthTimeline /></PrivateRoute>} />
              <Route path="/finance/add" element={<PrivateRoute><AddIncomeExpense /></PrivateRoute>} />
              <Route path="/finance/view" element={<PrivateRoute><ViewFinance /></PrivateRoute>} />
              <Route path="/residence/add" element={<PrivateRoute><AddResidence /></PrivateRoute>} />
              <Route path="/residence-progress" element={<ResidenceProgress />} />
              <Route path="/residence-journey" element={<ResidenceJourney />} />
            </Routes>
            </Suspense>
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

      </Suspense>
      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
}

export default App;
