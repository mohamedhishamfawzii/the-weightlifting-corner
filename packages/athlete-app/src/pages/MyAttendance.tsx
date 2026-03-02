import { useState, useEffect } from 'react';
import { attendanceApi } from '../api/endpoints';

interface AttendanceRecord {
  _id: string;
  sessionId: {
    _id: string;
    title: string;
    date: string;
    startTime: string;
    endTime: string;
  };
  checkedInAt: string;
}

export default function MyAttendance() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    attendanceApi.my()
      .then((res) => setRecords(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-8 text-gray-500">Loading...</div>;

  if (records.length === 0) {
    return <div className="text-center py-8 text-gray-500">No attendance history yet.</div>;
  }

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Attendance History</h2>
      <div className="space-y-2">
        {records.map((record) => (
          <div key={record._id} className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900">{record.sessionId?.title || 'Session'}</h3>
                <p className="text-sm text-gray-500">
                  {record.sessionId ? new Date(record.sessionId.date).toLocaleDateString('en-US', {
                    weekday: 'short', month: 'short', day: 'numeric',
                  }) : ''}{' '}
                  {record.sessionId ? `${record.sessionId.startTime} - ${record.sessionId.endTime}` : ''}
                </p>
              </div>
              <div className="text-right">
                <span className="text-xs text-green-600 font-medium">Checked In</span>
                <p className="text-xs text-gray-400">
                  {new Date(record.checkedInAt).toLocaleTimeString()}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
