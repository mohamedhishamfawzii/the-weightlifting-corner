import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { qrApi } from '../api/endpoints';

export default function QrCode() {
  const { id } = useParams<{ id: string }>();
  const [token, setToken] = useState('');
  const [expiresAt, setExpiresAt] = useState<Date | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const generateQr = useCallback(async () => {
    if (!id) return;
    setError('');
    setLoading(true);
    try {
      const res = await qrApi.generate(id);
      const data = res.data.data;
      setToken(data.token);
      setExpiresAt(new Date(data.expiresAt));
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to generate QR code';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    generateQr();
  }, [generateQr]);

  useEffect(() => {
    if (!expiresAt) return;
    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000));
      setTimeLeft(remaining);
      if (remaining <= 0) {
        clearInterval(interval);
        setToken('');
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [expiresAt]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div>
      <Link to={`/session/${id}`} className="text-indigo-600 hover:underline text-sm mb-4 inline-block">&larr; Back to session</Link>

      <div className="bg-white rounded-lg shadow p-6 text-center">
        <h2 className="text-xl font-bold mb-4">Check-in QR Code</h2>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded mb-4">{error}</div>
        )}

        {loading && <p className="text-gray-500">Generating QR code...</p>}

        {token && timeLeft > 0 && (
          <div>
            <div className="inline-block p-4 bg-white border-2 border-gray-200 rounded-xl">
              <QRCodeSVG value={token} size={256} />
            </div>
            <div className="mt-4">
              <p className="text-lg font-mono font-bold">
                {minutes}:{seconds.toString().padStart(2, '0')}
              </p>
              <p className="text-sm text-gray-500">Show this to the admin to check in</p>
            </div>
          </div>
        )}

        {!loading && !token && !error && (
          <div>
            <p className="text-gray-500 mb-4">QR code expired</p>
            <button
              onClick={generateQr}
              className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700"
            >
              Generate New QR Code
            </button>
          </div>
        )}

        {!loading && token && timeLeft <= 0 && (
          <div>
            <p className="text-red-500 mb-4">QR code expired</p>
            <button
              onClick={generateQr}
              className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700"
            >
              Generate New QR Code
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
