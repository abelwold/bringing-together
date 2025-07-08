import React, { useState, useContext } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import UserHeader from './UserHeader';
import PrivateRoute from './PrivateRoute';
import { AuthContext } from '../context/AuthContext';
import { getAuth } from 'firebase/auth';
import Dashboard from '../pages/Dashboard';
import AddTravel from '../pages/AddTravel';
import ManageTravel from '../pages/ManageTravel';
import AddPicture from '../pages/AddPicture';
import ManagePictures from '../pages/ManagePictures';
import AddDocument from '../pages/AddDocument';
import ManageDocument from '../pages/ManageDocuments';
import ChangePassword from '../pages/ChangePassword';
import ChangeProfileName from '../pages/ChangeProfileName';
import DeleteAccount from '../pages/DeleteAccount';
import EditProfile from '../pages/EditProfile';
import ImportFatherTravel from '../pages/ImportFatherTravel';
import ImportFamilyTravels from '../pages/ImportFamilyTravels';
import CleanupFatherTravels from '../pages/CleanupFatherTravels';
import AddWealthItem from '../pages/AddWealthItem';
import WealthTimeline from '../pages/WealthTimeline';
import AddIncomeExpense from '../pages/AddIncomeExpense';
import ViewFinance from '../pages/ViewFinance';

const UserLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { setUser } = useContext(AuthContext);
  const handleLogout = () => {
    const auth = getAuth();
    auth.signOut().then(() => setUser(null));
  };
  return (
    <div className='d-flex w-100'>
      <div className={`bg-dark text-white p-3 ${sidebarOpen ? 'd-block' : 'd-none'} d-md-block`} style={{ width: '250px' }}>
        <div className='mb-4 text-center'>
          <Link to='/' className='d-block text-center mb-2'>
            <img src='/images/bringing_together_logo_transparent.png' alt='Bringing Together Logo' style={{ maxWidth: '100px', height: 'auto' }} />
          </Link>
        </div>
        <ul className='nav flex-column'>
          {/* Sidebar menu omitted for brevity */}
        </ul>
        <div className='text-center mt-3'>
          <button onClick={handleLogout} className='btn btn-outline-light btn-sm w-100'>Logout</button>
        </div>
      </div>
      <div className='flex-grow-1 p-3' style={{ width: '100%' }}>
        <button className='btn btn-outline-dark d-md-none m-2' onClick={() => setSidebarOpen(!sidebarOpen)}>☰</button>
        <UserHeader />
        <Routes>
          <Route path='/' element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path='/travel/add' element={<PrivateRoute><AddTravel /></PrivateRoute>} />
          <Route path='/travel/manage' element={<PrivateRoute><ManageTravel /></PrivateRoute>} />
          <Route path='/pictures/add' element={<PrivateRoute><AddPicture /></PrivateRoute>} />
          <Route path='/pictures/manage' element={<PrivateRoute><ManagePictures /></PrivateRoute>} />
          <Route path='/documents' element={<PrivateRoute><AddDocument /></PrivateRoute>} />
          <Route path='/manage-document' element={<PrivateRoute><ManageDocument /></PrivateRoute>} />
          <Route path='/account/password' element={<PrivateRoute><ChangePassword /></PrivateRoute>} />
          <Route path='/account/profile-name' element={<PrivateRoute><ChangeProfileName /></PrivateRoute>} />
          <Route path='/account/delete' element={<PrivateRoute><DeleteAccount /></PrivateRoute>} />
          <Route path='/import-father' element={<PrivateRoute><ImportFatherTravel /></PrivateRoute>} />
          <Route path='/import-family' element={<PrivateRoute><ImportFamilyTravels /></PrivateRoute>} />
          <Route path='/wealth/add' element={<PrivateRoute><AddWealthItem /></PrivateRoute>} />
          <Route path='/wealth/timeline' element={<PrivateRoute><WealthTimeline /></PrivateRoute>} />
          <Route path='/cleanup-father' element={<PrivateRoute><CleanupFatherTravels /></PrivateRoute>} />
          <Route path='/account/edit' element={<PrivateRoute><EditProfile /></PrivateRoute>} />
          <Route path='/finance/add' element={<PrivateRoute><AddIncomeExpense /></PrivateRoute>} />
          <Route path='/finance/view' element={<PrivateRoute><ViewFinance /></PrivateRoute>} />
        </Routes>
      </div>
    </div>
  );
};
export default UserLayout;
