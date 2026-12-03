
import { useEffect, useState } from "react";
import axios from "axios";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:9000"
).replace(/\/+$/, "");

function HistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const token = localStorage.getItem("token");

        const { data } = await axios.get(
          `${API_URL}/api/history`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setHistory(data.history || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load history"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  if (loading) {
    return <div className="p-8 text-center">Loading history...</div>;
  }

  if (error) {
    return <div className="p-8 text-center text-red-600">{error}</div>;
  }

  return (
    <main className="min-h-screen bg-[#f4f7f6] px-4 py-8">
      <div className="mx-auto max-w-4xl">

        <h1 className="text-3xl font-bold text-slate-900">
          Scan History
        </h1>

        <p className="mt-2 text-slate-500">
          Your previously scanned documents.
        </p>

        {history.length === 0 ? (
          <div className="mt-8 rounded-2xl bg-white p-10 text-center">
            <h2 className="text-lg font-semibold">
              No scan history found
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Your scanned documents will appear here.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-4">
            {history.map((item) => (
              <div
                key={item._id}
                className="rounded-2xl bg-white p-5 shadow-sm"
              >
                <h2 className="font-semibold text-slate-800">
                  {item.document}
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  {new Date(item.createdAt).toLocaleString()}
                </p>

                <p className="mt-3 text-sm text-slate-600">
                  Language: {item.language}
                </p>

                <p className="mt-3 line-clamp-3 whitespace-pre-wrap text-sm text-slate-500">
                  {item.extractedText}
                </p>
              </div>
            ))}
          </div>
        )}

      </div>
    </main>
  );
}

export default HistoryPage;
