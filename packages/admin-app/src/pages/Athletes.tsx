import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { athletesApi } from '../api/endpoints';

interface Athlete {
  _id: string;
  name: string;
  phone: string;
  gender: string;
  isActive: boolean;
  createdAt: string;
}

export default function Athletes() {
  const [athletes, setAthletes] = useState<Athlete[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    athletesApi.list()
      .then((res) => setAthletes(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = athletes.filter((a) =>
    a.name.toLowerCase().includes(search.toLowerCase()) ||
    a.phone.includes(search)
  );

  if (loading) return <div className="text-center py-8 text-gray-500">Loading...</div>;

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Athletes</h2>

      <input
        type="text"
        placeholder="Search by name or phone..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full border rounded-lg px-3 py-2 mb-4"
      />

      {filtered.length === 0 ? (
        <p className="text-center py-8 text-gray-500">No athletes found.</p>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Name</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Phone</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Gender</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Joined</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filtered.map((athlete) => (
                <tr key={athlete._id}>
                  <td className="px-4 py-3 font-medium">{athlete.name}</td>
                  <td className="px-4 py-3 text-gray-600">{athlete.phone}</td>
                  <td className="px-4 py-3 text-gray-600 capitalize">{athlete.gender}</td>
                  <td className="px-4 py-3 text-gray-600">{new Date(athlete.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <Link to={`/athletes/${athlete._id}`} className="text-emerald-600 hover:underline">View</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
