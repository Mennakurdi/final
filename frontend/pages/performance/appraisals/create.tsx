import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import styles from "../../../styles/CreateTemplate.module.css";
import api from "../../../api/axios"; // ✅ direct backend call

export default function CreateAppraisalPage() {
  const router = useRouter();
  const { cycleId } = router.query;

  const [templates, setTemplates] = useState<any[]>([]);
  const [loadingTemplates, setLoadingTemplates] = useState(true);
  const [cycle, setCycle] = useState<any>(null);
  const [loadingCycle, setLoadingCycle] = useState(true);

  const [form, setForm] = useState({
    cycleId: "",
    templateId: "",
    employeeProfileId: "",
    ratings: [] as any[],
  });

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  /* ===============================
     LOAD CYCLE & TEMPLATES
  =============================== */
  useEffect(() => {
    if (cycleId) {
      setForm((f) => ({ ...f, cycleId: cycleId as string }));
      loadCycle();
      loadTemplates();
    }
  }, [cycleId]);

  async function loadCycle() {
    try {
      setLoadingCycle(true);
      const res = await api.get(`/performance/cycles/${cycleId}`);
      setCycle(res.data);
      
      // Check if cycle is ACTIVE
      if (res.data.status !== "ACTIVE") {
        setError(`Cannot create appraisal: Cycle is ${res.data.status}. Only ACTIVE cycles allow appraisal creation.`);
      }
    } catch (e: any) {
      console.error("Failed to load cycle:", e);
      setError(e?.response?.data?.message || "Failed to load cycle");
    } finally {
      setLoadingCycle(false);
    }
  }

  async function loadTemplates() {
    try {
      setLoadingTemplates(true);

      const res = await api.get("/performance/templates");

      // ✅ SAFE NORMALIZATION (THIS FIXES YOUR ERROR)
      const list = Array.isArray(res.data)
        ? res.data
        : res.data?.items ??
          res.data?.data ??
          [];

      setTemplates(list);
    } catch (e) {
      console.error(e);
      setTemplates([]);
    } finally {
      setLoadingTemplates(false);
    }
  }

  /* ===============================
     FORM HANDLERS
  =============================== */
  function handleChange(e: any) {
    const { name, value } = e.target;

    if (name === "templateId") {
      const selected = templates.find((t) => t._id === value);

      const ratings =
        selected?.criteria?.map((c: any) => ({
          key: c.key,
          title: c.title,
          ratingValue: selected.ratingScale?.min ?? 0,
        })) ?? [];

      setForm((f) => ({
        ...f,
        templateId: value,
        ratings,
      }));
      return;
    }

    setForm((f) => ({ ...f, [name]: value }));
  }

  function handleRatingChange(index: number, value: number) {
    setForm((f) => {
      const ratings = [...f.ratings];
      ratings[index] = { ...ratings[index], ratingValue: Number(value) };
      return { ...f, ratings };
    });
  }

  /* ===============================
     SUBMIT
  =============================== */
  async function submit(e: any) {
    e.preventDefault();
    setError(null);

    // Check cycle is ACTIVE
    if (!cycle || cycle.status !== "ACTIVE") {
      setError("Cannot create appraisal: Cycle must be ACTIVE");
      return;
    }

    if (!form.templateId || !form.employeeProfileId) {
      setError("Template and Employee ID are required");
      return;
    }

    if (form.ratings.length === 0) {
      setError("Template has no criteria");
      return;
    }

    // Check all ratings are filled
    const allRatingsFilled = form.ratings.every((r) => r.ratingValue !== null && r.ratingValue !== undefined);
    if (!allRatingsFilled) {
      setError("Please fill all rating criteria");
      return;
    }

    try {
      setSubmitting(true);

      // Status will be DRAFT by default (backend handles this)
      await api.post("/performance/appraisals", form);

      alert("✅ Appraisal created successfully (Status: DRAFT)");
      router.replace("/performance/appraisals");
    } catch (e: any) {
      console.error(e);
      setError(e?.response?.data?.message || "Failed to create appraisal");
    } finally {
      setSubmitting(false);
    }
  }

  // Calculate progress
  const progress = form.ratings.length > 0
    ? (form.ratings.filter((r) => r.ratingValue !== null && r.ratingValue !== undefined).length / form.ratings.length) * 100
    : 0;
  
  const canSubmit = cycle?.status === "ACTIVE" 
    && form.templateId 
    && form.employeeProfileId 
    && form.ratings.length > 0
    && form.ratings.every((r) => r.ratingValue !== null && r.ratingValue !== undefined);

  /* ===============================
     RENDER
  =============================== */
  if (loadingCycle) {
    return (
      <div className={styles.page}>
        <div className={styles.card}>
          <div className="text-center py-8">Loading cycle details...</div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.title}>Create Appraisal</h1>

        {/* Cycle Status Warning */}
        {cycle && cycle.status !== "ACTIVE" && (
          <div style={{ 
            padding: "12px", 
            marginBottom: "20px", 
            backgroundColor: "#ef4444/20", 
            border: "1px solid #ef4444/50",
            borderRadius: "8px",
            color: "#fca5a5"
          }}>
            <strong>⚠️ Cycle Status: {cycle.status}</strong>
            <p style={{ marginTop: "4px", fontSize: "14px" }}>
              Appraisals can only be created for ACTIVE cycles. This cycle is currently {cycle.status}.
            </p>
          </div>
        )}

        {/* Progress Indicator */}
        {form.ratings.length > 0 && (
          <div style={{ marginBottom: "20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
              <span style={{ fontSize: "14px", color: "#94a3b8" }}>Progress</span>
              <span style={{ fontSize: "14px", color: "#94a3b8" }}>
                {form.ratings.filter((r) => r.ratingValue !== null && r.ratingValue !== undefined).length} / {form.ratings.length} criteria filled
              </span>
            </div>
            <div style={{ 
              width: "100%", 
              height: "8px", 
              backgroundColor: "rgba(255,255,255,0.1)", 
              borderRadius: "4px",
              overflow: "hidden"
            }}>
              <div style={{ 
                width: `${progress}%`, 
                height: "100%", 
                backgroundColor: progress === 100 ? "#10b981" : "#3b82f6",
                transition: "width 0.3s ease"
              }} />
            </div>
          </div>
        )}

        <form onSubmit={submit}>
          {/* TEMPLATE */}
          <div className={styles.field}>
            <label>Template</label>
            <select
              className={styles.input}
              name="templateId"
              onChange={handleChange}
              disabled={loadingTemplates}
            >
              <option value="">
                {loadingTemplates ? "Loading..." : "Select template"}
              </option>

              {templates.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          {/* EMPLOYEE */}
          <div className={styles.field}>
            <label>Employee Profile ID</label>
            <input
              className={styles.input}
              name="employeeProfileId"
              onChange={handleChange}
              placeholder="EMP-00045"
            />
          </div>

          {/* RATINGS */}
          <div className={styles.field}>
            <label>Ratings</label>

            {form.ratings.length === 0 && (
              <p style={{ color: "#94a3b8" }}>
                No criteria in template — cannot create appraisal
              </p>
            )}

            {form.ratings.map((r, i) => (
              <div key={r.key} style={{ marginBottom: 10 }}>
                <b>{r.title}</b>
                <input
                  type="number"
                  value={r.ratingValue}
                  onChange={(e) =>
                    handleRatingChange(i, Number(e.target.value))
                  }
                />
              </div>
            ))}
          </div>

          {error && <div className={styles.error}>{error}</div>}

          <button
            className={styles.button}
            disabled={submitting || !canSubmit}
            title={!canSubmit ? "Please fill all required fields and ensure cycle is ACTIVE" : ""}
          >
            {submitting ? "Creating..." : "Create Appraisal (Status: DRAFT)"}
          </button>
          
          {!canSubmit && form.ratings.length > 0 && (
            <p style={{ marginTop: "8px", fontSize: "12px", color: "#94a3b8", textAlign: "center" }}>
              Complete all criteria to enable submission
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
