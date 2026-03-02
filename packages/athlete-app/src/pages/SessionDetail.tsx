import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { sessionsApi } from '../api/endpoints';

interface Session {
  _id: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  capacity: number;
  currentCount: number;
  notes?: string;
}

export default function SessionDetail() {
  const { id } = useParams<{ id: string }>();
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    sessionsApi.getById(id)
      .then((res) => setSession(res.data.data))
      .catch(() => setError('Session not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="text-center py-8 text-gray-500">Loading...</div>;
  if (error || !session) return <div className="text-center py-8 text-red-500">{error || 'Session not found'}</div>;

  const dateStr = new Date(session.date).toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  return (
    <div>
      <Link to="/" className="text-indigo-600 hover:underline text-sm mb-4 inline-block">&larr; Back to sessions</Link>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold mb-2">{session.title}</h2>
        <div className="space-y-2 text-gray-600">
          <p><span className="font-medium">Date:</span> {dateStr}</p>
          <p><span className="font-medium">Time:</span> {session.startTime} - {session.endTime}</p>
          <p>
            <span className="font-medium">Capacity:</span>{' '}
            <span className={session.currentCount >= session.capacity ? 'text-red-600' : 'text-green-600'}>
              {session.currentCount}/{session.capacity}
            </span>
          </p>
          {session.notes && <p><span className="font-medium">Notes:</span> {session.notes}</p>}
        </div>

        <Link
          to={`/session/${session._id}/qr`}
          className="mt-6 inline-block bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700"
        >
          Generate QR Code for Check-in
        </Link>
      </div>
    </div>
  );
}
