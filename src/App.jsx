import React, { lazy, Suspense, useState, useContext, useEffect } from "react";
import { Routes, Route, Navigate, Link, useNavigate } from "react-router-dom";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { AuthContext } from "./context/AuthContext";

import Login from "./pages/Login";
import PrivateRoute from "./components/PrivateRoute";

import Home, {MemberShell} from "./pages/Home";
import "./App.css";
import "./styles/auth.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";

const SignUp = lazy(() => import("./pages/SignUp"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const MemberPages = lazy(() => import("./pages/MemberPages"));
const TravelInsights = lazy(() => import("./pages/TravelInsights"));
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
const ResidenceJourney = lazy(() => import("./pages/ResidenceJourney"));

const records = [
  ["/explore","Travel insights",TravelInsights],
  ["/travel/add","Add trip",AddTravel],
  ["/travel/manage","Travel",ManageTravel],
  ["/pictures/add","Add photo",AddPicture],
  ["/pictures/manage","My album",ManagePictures],
  ["/documents","Add document",AddDocument],
  ["/manage-document","Documents",ManageDocument],
  ["/account/password","Change password",ChangePassword],
  ["/account/delete","Delete account",DeleteAccount],
  ["/account/edit","Edit profile",EditProfile],
  ["/wealth/add","Add asset",AddWealthItem],
  ["/wealth/timeline","My wealth",WealthTimeline],
  ["/finance/add","Add transaction",AddIncomeExpense],
  ["/finance/view","Income & expenses",ViewFinance],
  ["/residence/add","Add residence",AddResidence],
  ["/residence-journey","My homes",ResidenceJourney],
];
const related = [["/travel/add","/travel/manage"],["/pictures/add","/pictures/manage"],["/documents","/manage-document"],["/wealth/add","/wealth/timeline"],["/finance/add","/finance/view"],["/residence/add","/residence-journey"]];

function RecordPage({path,title,Page,user,onLogout}){
  const pair=related.find(paths=>paths.includes(path));
  const links=records.filter(([url])=>pair?.includes(url) || (path==="/explore" && url==="/travel/manage"));
  return <MemberShell name={user.displayName || user.email || "Member"} title={title} onLogout={onLogout}>
    <div className="record-links">
      <Link to="/">Overview</Link><Link to="/space">Private space</Link>
      {links.map(([to,label])=><Link key={to} to={to} aria-current={path===to?"page":undefined}>{label}</Link>)}
    </div>
    <div className="bt-record"><Suspense fallback={<p role="status">Loading…</p>}>{React.createElement(Page)}</Suspense></div>
  </MemberShell>;
}

function App() {
  const { user, setUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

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

        {records.map(([path,title,Page])=><Route key={path} path={path} element={
          <PrivateRoute><RecordPage key={path+user?.uid} {...{path,title,Page,user}} onLogout={handleLogout}/></PrivateRoute>
        }/>)}
        <Route path="/residence-progress" element={<Navigate replace to="/residence-journey"/>}/>
        <Route path="*" element={<Navigate replace to="/"/>}/>
      </Routes>

      </Suspense>
      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
}

export default App;
