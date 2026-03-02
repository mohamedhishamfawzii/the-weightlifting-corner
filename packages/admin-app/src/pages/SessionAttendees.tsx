import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { sessionsApi } from '../api/endpoints';

interface Attendee {
  _id: string;
  athleteId: { _id: string; name: string; phone: string; gender: string };
  checkedInAt: string;
}

interface Session {
  _id: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
}

export default function SessionAttendees() {
  const { id } = useParams<{ id: string }>();
  const [session, setSession] = useState<Session | null>(null);
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      sessionsApi.getById(id),
      sessionsApi.attendees(id),
    ]).then(([sessionRes, attendeesRes]) => {
      setSession(sessionRes.data.data);
      setAttendees(attendeesRes.data.data);
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="text-center py-8 text-gray-500">Loading...</div>;

  return (
    <div>
      <Link to="/sessions" className="text-emerald-600 hover:underline text-sm mb-4 inline-block">&larr; Back to sessions</Link>

      {session && (
        <div className="mb-4">
          <h2 className="text-xl font-bold">{session.title}</h2>
          <p className="text-sm text-gray-500">
            {new Date(session.date).toLocaleDateString()} &middot; {session.startTime} - {session.endTime}
          </p>
        </div>
      )}

      <h3 className="text-lg font-semibold mb-3">Attendees ({attendees.length})</h3>

      {attendees.length === 0 ? (
        <p className="text-gray-500">No attendees yet.</p>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Name</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Phone</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Gender</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Checked In At</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {attendees.map((a) => (
                <tr key={a._id}>
                  <td className="px-4 py-3">
                    <Link to={`/athletes/${a.athleteId._id}`} className="text-emerald-600 hover:underline">
                      {a.athleteId.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{a.athleteId.phone}</td>
                  <td className="px-4 py-3 text-gray-600 capitalize">{a.athleteId.gender}</td>
                  <td className="px-4 py-3 text-gray-600">{new Date(a.checkedInAt).toLocaleTimeString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
