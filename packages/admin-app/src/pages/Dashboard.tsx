import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { sessionsApi, athletesApi } from '../api/endpoints';

export default function Dashboard() {
  const [sessionCount, setSessionCount] = useState(0);
  const [athleteCount, setAthleteCount] = useState(0);
  const [todaySessions, setTodaySessions] = useState<{ _id: string; title: string; startTime: string; endTime: string; currentCount: number; capacity: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      sessionsApi.upcoming(),
      athletesApi.list(),
    ]).then(([sessionsRes, athletesRes]) => {
      const sessions = sessionsRes.data.data;
      setSessionCount(sessions.length);
      setAthleteCount(athletesRes.data.data.length);

      const today = new Date().toISOString().split('T')[0];
      setTodaySessions(sessions.filter((s: { date: string }) =>
        new Date(s.date).toISOString().split('T')[0] === today
      ));
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-8 text-gray-500">Loading...</div>;

  return (
    <div>
      <h2 className="text-xl font-bold mb-6">Dashboard</h2>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-lg shadow p-5">
          <p className="text-3xl font-bold text-emerald-600">{todaySessions.length}</p>
          <p className="text-sm text-gray-500">Today's Sessions</p>
        </div>
        <div className="bg-white rounded-lg shadow p-5">
          <p className="text-3xl font-bold text-blue-600">{sessionCount}</p>
          <p className="text-sm text-gray-500">Upcoming Sessions (7 days)</p>
        </div>
        <div className="bg-white rounded-lg shadow p-5">
          <p className="text-3xl font-bold text-purple-600">{athleteCount}</p>
          <p className="text-sm text-gray-500">Registered Athletes</p>
        </div>
      </div>

      {todaySessions.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3">Today's Sessions</h3>
          <div className="space-y-2">
            {todaySessions.map((s) => (
              <div key={s._id} className="bg-white rounded-lg shadow p-4 flex items-center justify-between">
                <div>
                  <h4 className="font-medium">{s.title}</h4>
                  <p className="text-sm text-gray-500">{s.startTime} - {s.endTime}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm">{s.currentCount}/{s.capacity}</span>
                  <Link to={`/sessions/${s._id}/attendees`} className="text-emerald-600 text-sm hover:underline">
                    View
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 flex gap-3">
        <Link to="/scan" className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700">
          Scan QR Code
        </Link>
        <Link to="/sessions/create" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          Create Session
        </Link>
      </div>
    </div>
  );
}
