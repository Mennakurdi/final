import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import axios from "axios";
import styles from "../../../styles/CreateTemplate.module.css";

export default function AppraisalDetailsPage() {
  const router = useRouter();
  const { id } = router.query;

  const [appraisal, setAppraisal] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /* ===============================
     LOAD APPRAISAL (BACKEND)
  =============================== */
  useEffect(() => {
    if (id) load();
  }, [id]);

  async function load() {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem("token");

      const res = await axios.get(
        `http://localhost:3001/performance/appraisals/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setAppraisal(res.data);
    } catch (e: any) {
      console.error("LOAD APPRAISAL ERROR", e);
      setError(e?.response?.data?.message || "Failed to load appraisal");
    } finally {
      setLoading(false);
    }
  }

  /* ===============================
     MANAGER SUBMIT
     PATCH /performance/appraisals/:id/status
  =============================== */
  async function submitByManager() {
    if (!confirm("Submit appraisal?")) return;

    try {
      setWorking(true);
      const token = localStorage.getItem("token");

      await axios.patch(
        `http://localhost:3001/performance/appraisals/${id}/status`,
        { status: "MANAGER_SUBMITTED" },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      await load();
    } catch (e: any) {
      alert(e?.response?.data?.message || "Submit failed");
    } finally {
      setWorking(false);
    }
  }

  /* ===============================
     HR PUBLISH
     PATCH /performance/appraisals/:id/publish
  =============================== */
  async function publishByHR() {
    if (!confirm("Publish appraisal?")) return;

    try {
      setWorking(true);
      const token = localStorage.getItem("token");

      await axios.patch(
        `http://localhost:3001/performance/appraisals/${id}/publish`,
        { status: "HR_PUBLISHED" },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      await load();
    } catch (e: any) {
      alert(e?.response?.data?.message || "Publish failed");
    } finally {
      setWorking(false);
    }
  }

  /* ===============================
     RENDER
  =============================== */
  if (loading)
    return (
      <div className={styles.page}>
        <p>Loading...</p>
      </div>
    );

  if (!appraisal)
    return (
      <div className={styles.page}>
        <p>Not found</p>
      </div>
    );

  return (
    <div className={styles.page}>
      <div className={styles.card} style={{ maxWidth: 900 }}>
        <h1 className={styles.title}>Appraisal Details</h1>

        {error && <p className={styles.error}>{error}</p>}

        <div className={styles.field}>
          <b>Status:</b> {appraisal.status}
        </div>
        <div className={styles.field}>
          <b>Employee:</b> {appraisal.employeeProfileId}
        </div>
        <div className={styles.field}>
          <b>Template:</b> {appraisal.templateId}
        </div>
        <div className={styles.field}>
          <b>Cycle:</b> {appraisal.cycleId}
        </div>

        <div className={styles.actions} style={{ marginTop: 16 }}>
          {/* MANAGER ACTION */}
          {appraisal.status === "DRAFT" && (
            <button
              className={styles.viewBtn}
              onClick={submitByManager}
              disabled={working}
            >
              {working ? "Working..." : "Submit (Manager)"}
            </button>
          )}

          {/* HR ACTION */}
          {appraisal.status === "MANAGER_SUBMITTED" && (
            <button
              className={styles.viewBtn}
              onClick={publishByHR}
              disabled={working}
            >
              {working ? "Working..." : "Publish (HR)"}
            </button>
          )}

          <button
            className={styles.deleteBtn}
            onClick={() => router.push("/performance/appraisals")}
          >
            Back
          </button>
        </div>
      </div>
    </div>
  );
}
