import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import api from "../../../api/axios";
import styles from "../../../styles/CreateTemplate.module.css";

export default function CyclesIndexPage() {
  const router = useRouter();

  const [cycles, setCycles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const userRole =
    typeof window !== "undefined" ? localStorage.getItem("role") : null;

  useEffect(() => {
    loadCycles();
  }, []);

  async function loadCycles() {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get("/performance/cycles");
      setCycles(res.data || []);
    } catch (e: any) {
      setError(e?.response?.data?.message || "Failed to load cycles");
    } finally {
      setLoading(false);
    }
  }

  async function activateCycle(id: string) {
    if (!confirm("Activate this cycle?")) return;

    try {
      await api.patch(`/performance/cycles/${id}/activate`);
      alert("✅ Cycle activated");
      loadCycles();
    } catch (e: any) {
      alert(e?.response?.data?.message || "Activation failed");
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.card} style={{ maxWidth: 1100 }}>
        <h1 className={styles.title}>Performance Cycles</h1>

        {loading && <p>Loading...</p>}
        {error && <p className={styles.error}>{error}</p>}

        {!loading && cycles.length === 0 && <p>No cycles found.</p>}

        {!loading && cycles.length > 0 && (
          <table width="100%" cellPadding={10}>
            <thead>
              <tr>
                <th align="left">Name</th>
                <th align="left">Status</th>
                <th align="left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {cycles.map((c) => (
                <tr key={c._id}>
                  <td>{c.name}</td>
                  <td>{c.status}</td>
                  <td>
                    <button
                      onClick={() =>
                        router.push(`/performance/cycles/${c._id}`)
                      }
                    >
                      View
                    </button>

                    {/* ✅ ACTIVATE (HR ONLY, PLANNED ONLY) */}
                    {c.status === "PLANNED" &&
                      userRole?.includes("HR") && (
                        <button
                          style={{ marginLeft: 10 }}
                          onClick={() => activateCycle(c._id)}
                        >
                          Activate
                        </button>
                      )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
