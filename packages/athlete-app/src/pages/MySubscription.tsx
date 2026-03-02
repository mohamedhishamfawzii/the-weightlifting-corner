import { useState, useEffect } from 'react';
import { subscriptionsApi } from '../api/endpoints';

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

export default function MySubscription() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    subscriptionsApi.my()
      .then((res) => setSubscriptions(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-8 text-gray-500">Loading...</div>;

  const active = subscriptions.find((s) => s.status === 'active');

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">My Subscription</h2>

      {active ? (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center gap-2 mb-3">
            <span className="bg-green-100 text-green-700 text-xs font-medium px-2 py-1 rounded">Active</span>
            <span className="text-sm text-gray-500 capitalize">{active.type.replace('_', ' ')}</span>
          </div>

          {active.type === 'monthly' && (
            <div className="space-y-1 text-gray-600">
              {active.startDate && <p>Start: {new Date(active.startDate).toLocaleDateString()}</p>}
              {active.endDate && <p>End: {new Date(active.endDate).toLocaleDateString()}</p>}
            </div>
          )}

          {active.type === 'session_based' && (
            <div className="space-y-1 text-gray-600">
              <p>Remaining: <span className="font-bold text-indigo-600">{active.remainingSessions}</span> / {active.totalSessions} sessions</p>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
          <p className="text-yellow-700">No active subscription. Contact the gym admin to get one.</p>
        </div>
      )}

      {subscriptions.filter((s) => s.status !== 'active').length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold mb-3">Past Subscriptions</h3>
          <div className="space-y-2">
            {subscriptions.filter((s) => s.status !== 'active').map((sub) => (
              <div key={sub._id} className="bg-white rounded-lg shadow p-4 opacity-60">
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-medium px-2 py-1 rounded ${
                    sub.status === 'expired' ? 'bg-gray-100 text-gray-600' : 'bg-red-100 text-red-600'
                  }`}>
                    {sub.status}
                  </span>
                  <span className="text-sm text-gray-500 capitalize">{sub.type.replace('_', ' ')}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
