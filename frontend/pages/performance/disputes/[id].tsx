import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import axios from "axios";

export default function DisputeDetailsPage() {
  const router = useRouter();
  const { id } = router.query;

  const [dispute, setDispute] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;

    async function load() {
      try {
        const token = localStorage.getItem("token");

        const res = await axios.get(
          `http://localhost:3001/performance/disputes/${id}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        setDispute(res.data);
      } catch (e) {
        setError("Dispute not found");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [id]);

  if (loading) return <p className="p-8 text-white">Loading...</p>;
  if (error) return <p className="p-8 text-red-400">{error}</p>;

  return (
    <div className="p-8 text-white">
      <h1 className="text-2xl font-bold mb-4">Dispute Details</h1>

      <p><b>Status:</b> {dispute.status}</p>
      <p><b>Reason:</b> {dispute.reason}</p>
      <p><b>Appraisal ID:</b> {String(dispute.appraisalId)}</p>
      <p><b>Cycle ID:</b> {String(dispute.cycleId)}</p>

      <button
        onClick={() => router.push("/performance/disputes")}
        className="mt-6 bg-gray-600 px-4 py-2 rounded"
      >
        Back
      </button>
    </div>
  );
}
