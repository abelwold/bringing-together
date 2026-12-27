import {nextOccurrence} from "../recurrence.js";
import { records } from "../private";
import React, { useEffect, useState } from 'react';
import { getDocs } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { app } from '../firebase';


const auth = getAuth(app);

const DashboardReminders = () => {
  const [reminders, setReminders] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      const snapshot = await getDocs(records("incomeExpenses"));
      const all = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const upcoming = [];

      const now = new Date();
      const in30Days = new Date(now);
      in30Days.setDate(now.getDate() + 30);

      all.forEach(entry => {
        if (!entry.recurring || entry.recurring.type === 'none') return;
        if (entry.userId !== auth.currentUser.uid) return;

        const next=nextOccurrence(entry,now);
        if(!next)return;
        const endDate = entry.recurringEndDate ? new Date(entry.recurringEndDate) : null;

        if (next >= now && next <= in30Days && (!endDate || next <= endDate)) {
          upcoming.push({
            ...entry,
            nextDue: next.toISOString().split('T')[0]
          });
        }
      });

      setReminders(upcoming);
    };

    fetchData();
  }, []);

  return (
    <div className="card mb-4 shadow-sm">
      <div className="card-header bg-dark text-white">
        <strong>Upcoming Finance Reminders</strong>
      </div>
      <ul className="list-group list-group-flush">
        {reminders.length === 0 && (
          <li className="list-group-item text-muted">No reminders in the next 30 days.</li>
        )}
        {reminders.map((item) => (
          <li key={item.id} className="list-group-item d-flex justify-content-between align-items-center">
            <div>
              <strong>{item.type.toUpperCase()}</strong>: {item.category} <br />
              <small className="text-muted">{item.note}</small>
            </div>
            <span className={`badge bg-${item.type === 'income' ? 'success' : 'danger'} rounded-pill`}>
              {item.nextDue}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default DashboardReminders;
