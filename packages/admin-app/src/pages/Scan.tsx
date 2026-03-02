import { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { qrApi } from '../api/endpoints';

export default function Scan() {
  const [result, setResult] = useState<{ success: boolean; message: string; athlete?: { name: string; phone: string } } | null>(null);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState('');
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const processingRef = useRef(false);

  async function handleScan(decodedText: string) {
    if (processingRef.current) return;
    processingRef.current = true;

    try {
      if (scannerRef.current?.isScanning) {
        await scannerRef.current.stop();
      }
      setScanning(false);

      const res = await qrApi.validate(decodedText);
      setResult({ success: true, message: 'Check-in successful!', athlete: res.data.data.athlete });
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Validation failed';
      setResult({ success: false, message: msg });
    } finally {
      processingRef.current = false;
    }
  }

  async function startScanning() {
    setResult(null);
    setError('');
    setScanning(true);

    try {
      const scanner = new Html5Qrcode('qr-reader');
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        handleScan,
        () => {}
      );
    } catch (err) {
      console.error('Camera error:', err);
      setError('Could not access camera. Please grant camera permissions or enter the code manually.');
      setScanning(false);
    }
  }

  function stopScanning() {
    if (scannerRef.current?.isScanning) {
      scannerRef.current.stop().catch(console.error);
    }
    setScanning(false);
  }

  useEffect(() => {
    return () => {
      if (scannerRef.current?.isScanning) {
        scannerRef.current.stop().catch(console.error);
      }
    };
  }, []);

  // Manual token input
  const [manualToken, setManualToken] = useState('');

  async function handleManualSubmit() {
    if (!manualToken.trim()) return;
    processingRef.current = true;
    try {
      const res = await qrApi.validate(manualToken.trim());
      setResult({ success: true, message: 'Check-in successful!', athlete: res.data.data.athlete });
      setManualToken('');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Validation failed';
      setResult({ success: false, message: msg });
    } finally {
      processingRef.current = false;
    }
  }

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Scan QR Code</h2>

      {result && (
        <div className={`mb-4 p-4 rounded-lg ${result.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
          <p className={`font-medium ${result.success ? 'text-green-700' : 'text-red-700'}`}>
            {result.message}
          </p>
          {result.athlete && (
            <p className="text-green-600 mt-1">
              Athlete: {result.athlete.name} ({result.athlete.phone})
            </p>
          )}
          <button
            onClick={() => { setResult(null); startScanning(); }}
            className="mt-3 bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-emerald-700"
          >
            Scan Another
          </button>
        </div>
      )}

      <div className="bg-white rounded-lg shadow p-6">
        <div id="qr-reader" className="mb-4" style={{ width: '100%', maxWidth: '400px', margin: '0 auto' }} />

        {!scanning && !result && (
          <div className="text-center">
            <button
              onClick={startScanning}
              className="bg-emerald-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-emerald-700"
            >
              Start Camera Scanner
            </button>
          </div>
        )}

        {scanning && (
          <div className="text-center">
            <p className="text-gray-500 mb-2">Point camera at the athlete's QR code...</p>
            <button onClick={stopScanning} className="text-red-600 text-sm hover:underline">
              Stop Scanning
            </button>
          </div>
        )}

        {error && <p className="text-red-600 text-sm mt-2 text-center">{error}</p>}

        <div className="mt-6 pt-6 border-t">
          <p className="text-sm text-gray-500 mb-2">Or enter token manually:</p>
          <div className="flex gap-2">
            <input
              type="text"
              value={manualToken}
              onChange={(e) => setManualToken(e.target.value)}
              placeholder="Paste QR token here"
              className="flex-1 border rounded-lg px-3 py-2 text-sm"
            />
            <button
              onClick={handleManualSubmit}
              className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-emerald-700"
            >
              Validate
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
