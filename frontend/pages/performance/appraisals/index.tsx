import { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import styles from "../../../styles/CreateTemplate.module.css";

export default function AppraisalsIndexPage() {
  const [cycles, setCycles] = useState<any[]>([]);
  const [selectedCycleId, setSelectedCycleId] = useState<string>("");
  const [selectedCycle, setSelectedCycle] = useState<any>(null);
  const [appraisals, setAppraisals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const userRole =
    typeof window !== "undefined"
      ? localStorage.getItem("role")
      : null;

  /* ===============================
     LOAD CYCLES (FROM BACKEND)
  =============================== */
  useEffect(() => {
    loadCycles();
  }, []);

  async function loadCycles() {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:3001/performance/cycles",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = res.data;

      // ✅ SAFE NORMALIZATION
      const list = Array.isArray(data)
        ? data
        : data?.items ?? data?.data ?? [];

      setCycles(list);

      if (list.length > 0) {
        setSelectedCycleId(list[0]._id);
        setSelectedCycle(list[0]);
        await loadAppraisals(list[0]._id);
      }
    } catch (err: any) {
      console.error("LOAD CYCLES ERROR", err);
      setError("Failed to load cycles");
      setCycles([]);
    } finally {
      setLoading(false);
    }
  }

  /* ===============================
     LOAD APPRAISALS (FROM BACKEND)
  =============================== */
  async function loadAppraisals(cycleId: string) {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        `http://localhost:3001/performance/cycles/${cycleId}/appraisals`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = res.data;

      // ✅ SAFE NORMALIZATION
      const list = Array.isArray(data)
        ? data
        : data?.items ?? data?.data ?? [];

      setAppraisals(list);
    } catch (err) {
      console.error("LOAD APPRAISALS ERROR", err);
      setAppraisals([]);
    }
  }

  function onChangeCycle(id: string) {
    setSelectedCycleId(id);
    const c = cycles.find((x) => x._id === id);
    setSelectedCycle(c || null);
    loadAppraisals(id);
  }

  /* ===============================
     RENDER
  =============================== */
  return (
    <div className={styles.page}>
      <div className={styles.card} style={{ maxWidth: 1000 }}>
        <h1 className={styles.title}>Appraisals</h1>

        {/* SELECT CYCLE */}
        <div className={styles.field}>
          <label>Select Cycle</label>
          <select
            className={styles.input}
            value={selectedCycleId}
            onChange={(e) => onChangeCycle(e.target.value)}
            disabled={cycles.length === 0}
          >
            <option value="" disabled>
              {cycles.length === 0
                ? "No cycles available"
                : "Select a cycle"}
            </option>

            {cycles.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name} ({c.status})
              </option>
            ))}
          </select>

          {!loading && cycles.length === 0 && (
            <p style={{ color: "#cbd5e1", marginTop: 8 }}>
              No cycles found. Create a cycle first or login as HR / Manager.
            </p>
          )}
        </div>

        {loading && <p>Loading...</p>}
        {error && <p className={styles.error}>{error}</p>}

        {/* NO APPRAISALS */}
        {!loading && appraisals.length === 0 && selectedCycle && (
          <>
            <p>No appraisals in this cycle yet.</p>

            {(userRole?.includes("HR") ||
              userRole?.includes("MANAGER")) &&
              (selectedCycle.status === "PLANNED" ||
                selectedCycle.status === "ACTIVE") && (
                <Link
                  href={`/performance/appraisals/create?cycleId=${selectedCycle._id}`}
                >
                  <button className={styles.button}>
                    + Create Appraisal
                  </button>
                </Link>
              )}
          </>
        )}

        {/* APPRAISALS TABLE */}
        {!loading && appraisals.length > 0 && (
          <table width="100%" cellPadding={10}>
            <thead>
              <tr>
                <th align="left">Employee</th>
                <th align="left">Status</th>
                <th align="left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {appraisals.map((a) => (
                <tr key={a._id}>
                  <td>{a.employeeProfileId}</td>
                  <td>{a.status}</td>
                  <td>
                    <Link href={`/performance/appraisals/${a._id}`}>
                      <button className={styles.viewBtn}>
                        View
                      </button>
                    </Link>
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
