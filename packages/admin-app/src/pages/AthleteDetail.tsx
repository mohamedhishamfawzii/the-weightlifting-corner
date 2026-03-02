import { useState, useEffect, FormEvent } from 'react';
import { useParams, Link } from 'react-router-dom';
import { athletesApi, subscriptionsApi } from '../api/endpoints';

interface Athlete {
  _id: string;
  name: string;
  phone: string;
  gender: string;
  isActive: boolean;
  createdAt: string;
}

interface Subscription {
  _id: string;
  type: string;
  status: string;
  startDate?: string;
  endDate?: string;
  totalSessions?: number;
  remainingSessions?: number;
  createdAt: string;
}

interface AttendanceRecord {
  _id: string;
  sessionId: { _id: string; title: string; date: string; startTime: string; endTime: string };
  checkedInAt: string;
}

export default function AthleteDetail() {
  const { id } = useParams<{ id: string }>();
  const [athlete, setAthlete] = useState<Athlete | null>(null);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Subscription form
  const [showSubForm, setShowSubForm] = useState(false);
  const [subType, setSubType] = useState<'monthly' | 'session_based'>('monthly');
  const [endDate, setEndDate] = useState('');
  const [totalSessions, setTotalSessions] = useState(10);
  const [subError, setSubError] = useState('');
  const [subLoading, setSubLoading] = useState(false);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      athletesApi.getById(id),
      subscriptionsApi.getByAthlete(id),
      athletesApi.attendance(id),
    ]).then(([athleteRes, subsRes, attendanceRes]) => {
      setAthlete(athleteRes.data.data);
      setSubscriptions(subsRes.data.data);
      setAttendance(attendanceRes.data.data);
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  async function handleCreateSubscription(e: FormEvent) {
    e.preventDefault();
    if (!id) return;
    setSubError('');
    setSubLoading(true);
    try {
      const data: { athleteId: string; type: string; endDate?: string; totalSessions?: number } = {
        athleteId: id,
        type: subType,
      };
      if (subType === 'monthly') {
        data.endDate = endDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      } else {
        data.totalSessions = totalSessions;
      }
      await subscriptionsApi.create(data);
      const subsRes = await subscriptionsApi.getByAthlete(id);
      setSubscriptions(subsRes.data.data);
      setShowSubForm(false);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to create subscription';
      setSubError(msg);
    } finally {
      setSubLoading(false);
    }
  }

  async function handleCancelSubscription(subId: string) {
    if (!id || !confirm('Cancel this subscription?')) return;
    try {
      await subscriptionsApi.update(subId, { status: 'cancelled' });
      const subsRes = await subscriptionsApi.getByAthlete(id);
      setSubscriptions(subsRes.data.data);
    } catch (err) {
      console.error('Cancel failed:', err);
    }
  }

  if (loading) return <div className="text-center py-8 text-gray-500">Loading...</div>;
  if (!athlete) return <div className="text-center py-8 text-red-500">Athlete not found</div>;

  const activeSub = subscriptions.find((s) => s.status === 'active');

  return (
    <div>
      <Link to="/athletes" className="text-emerald-600 hover:underline text-sm mb-4 inline-block">&larr; Back to athletes</Link>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-bold">{athlete.name}</h2>
        <div className="mt-2 text-sm text-gray-600 space-y-1">
          <p>Phone: {athlete.phone}</p>
          <p className="capitalize">Gender: {athlete.gender}</p>
          <p>Joined: {new Date(athlete.createdAt).toLocaleDateString()}</p>
        </div>
      </div>

      {/* Subscription Section */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Subscription</h3>
          <button
            onClick={() => setShowSubForm(!showSubForm)}
            className="text-sm bg-emerald-600 text-white px-3 py-1 rounded hover:bg-emerald-700"
          >
            {showSubForm ? 'Cancel' : 'Assign New'}
          </button>
        </div>

        {showSubForm && (
          <form onSubmit={handleCreateSubscription} className="border rounded-lg p-4 mb-4 space-y-3">
            {subError && <div className="bg-red-50 text-red-600 p-2 rounded text-sm">{subError}</div>}
            <div>
              <label className="block text-sm font-medium mb-1">Type</label>
              <select value={subType} onChange={(e) => setSubType(e.target.value as 'monthly' | 'session_based')} className="w-full border rounded-lg px-3 py-2">
                <option value="monthly">Monthly</option>
                <option value="session_based">Session-based</option>
              </select>
            </div>
            {subType === 'monthly' ? (
              <div>
                <label className="block text-sm font-medium mb-1">End Date</label>
                <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full border rounded-lg px-3 py-2" />
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium mb-1">Total Sessions</label>
                <input type="number" min="1" value={totalSessions} onChange={(e) => setTotalSessions(parseInt(e.target.value) || 1)} className="w-full border rounded-lg px-3 py-2" />
              </div>
            )}
            <button type="submit" disabled={subLoading} className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-emerald-700 disabled:opacity-50">
              {subLoading ? 'Creating...' : 'Create Subscription'}
            </button>
          </form>
        )}

        {activeSub ? (
          <div className="border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-green-100 text-green-700 text-xs font-medium px-2 py-1 rounded">Active</span>
              <span className="text-sm capitalize">{activeSub.type.replace('_', ' ')}</span>
            </div>
            {activeSub.type === 'monthly' && activeSub.endDate && (
              <p className="text-sm text-gray-600">Expires: {new Date(activeSub.endDate).toLocaleDateString()}</p>
            )}
            {activeSub.type === 'session_based' && (
              <p className="text-sm text-gray-600">Remaining: {activeSub.remainingSessions}/{activeSub.totalSessions}</p>
            )}
            <button onClick={() => handleCancelSubscription(activeSub._id)} className="mt-2 text-red-600 text-sm hover:underline">
              Cancel Subscription
            </button>
          </div>
        ) : (
          <p className="text-gray-500 text-sm">No active subscription.</p>
        )}

        {subscriptions.filter((s) => s.status !== 'active').length > 0 && (
          <div className="mt-4">
            <p className="text-sm font-medium text-gray-500 mb-2">History</p>
            {subscriptions.filter((s) => s.status !== 'active').map((sub) => (
              <div key={sub._id} className="text-sm text-gray-400 py-1">
                {sub.type.replace('_', ' ')} - {sub.status} ({new Date(sub.createdAt).toLocaleDateString()})
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Attendance Section */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">Attendance History ({attendance.length})</h3>
        {attendance.length === 0 ? (
          <p className="text-gray-500 text-sm">No attendance records.</p>
        ) : (
          <div className="space-y-2">
            {attendance.map((record) => (
              <div key={record._id} className="flex items-center justify-between text-sm border-b pb-2">
                <div>
                  <p className="font-medium">{record.sessionId?.title || 'Session'}</p>
                  <p className="text-gray-500">
                    {record.sessionId ? new Date(record.sessionId.date).toLocaleDateString() : ''}{' '}
                    {record.sessionId ? `${record.sessionId.startTime} - ${record.sessionId.endTime}` : ''}
                  </p>
                </div>
                <p className="text-gray-400">{new Date(record.checkedInAt).toLocaleTimeString()}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
