import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import api from "../../../api/axios";

export default function CycleDetailsPage() {
  const router = useRouter();
  const { id } = router.query;

  const [cycle, setCycle] = useState<any>(null);
  const [appraisals, setAppraisals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) load();
  }, [id]);

  async function load() {
    try {
      setLoading(true);
      const c = await api.get(`/performance/cycles/${id}`);
      const a = await api.get(`/performance/cycles/${id}/appraisals`);
      setCycle(c.data);
      setAppraisals(Array.isArray(a.data) ? a.data : []);
    } catch (error) {
      console.error("Failed to load cycle data:", error);
    } finally {
      setLoading(false);
    }
  }

  async function publishResults() {
    if (!confirm("Publish results and close cycle?")) return;
    await api.patch(`/performance/cycles/${id}/publish-results`);
    load();
  }

  async function archive() {
    if (!confirm("Archive this cycle?")) return;
    await api.patch(`/performance/cycles/${id}/archive`);
    load();
  }

  function getStatusBadge(status: string) {
    const statusUpper = (status || "").toUpperCase();
    if (statusUpper === "DRAFT") {
      return "bg-gray-500/20 text-gray-400 border-gray-500/30";
    } else if (statusUpper === "SUBMITTED") {
      return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
    } else if (statusUpper === "APPROVED") {
      return "bg-green-500/20 text-green-400 border-green-500/30";
    } else if (statusUpper === "REJECTED") {
      return "bg-red-500/20 text-red-400 border-red-500/30";
    }
    return "bg-white/10 text-white/70 border-white/20";
  }

  function getCycleStatusBadge(status: string) {
    const statusUpper = (status || "").toUpperCase();
    if (statusUpper === "ACTIVE") {
      return "bg-green-500/20 text-green-400 border-green-500/30";
    } else if (statusUpper === "CLOSED") {
      return "bg-gray-500/20 text-gray-400 border-gray-500/30";
    } else if (statusUpper === "ARCHIVED") {
      return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
    }
    return "bg-white/10 text-white/70 border-white/20";
  }

  function getEmployeeDisplay(employeeProfileId: any): { name: string; id: string | null } {
    if (!employeeProfileId) return { name: "—", id: null };
    
    if (typeof employeeProfileId === "object") {
      const fullName = `${employeeProfileId.firstName || ""} ${employeeProfileId.lastName || ""}`.trim();
      const name = fullName || employeeProfileId.employeeNumber || "—";
      return { name, id: employeeProfileId._id || employeeProfileId.employeeNumber || null };
    }
    
    // If it's just an ID string, return it as the ID (not as name)
    return { name: "—", id: employeeProfileId };
  }

  if (loading || !cycle) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 flex items-center justify-center">
        <div className="text-white/60">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 px-6 py-8 text-white">
      <div className="max-w-4xl mx-auto">
        {/* Main Card */}
        <div className="glass-card p-6">
          {/* Header Section */}
          <div className="mb-4 pb-4 border-b border-white/10">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-xl font-bold text-white">{cycle.name || "Unnamed Cycle"}</h1>
              <span className={`px-2 py-1 text-xs font-medium rounded border ${getCycleStatusBadge(cycle.status)}`}>
                {cycle.status || "—"}
              </span>
            </div>
            <p className="text-xs text-white/50">Read-only view of appraisals for this cycle</p>
          </div>

          {/* Appraisals Table */}
          {appraisals.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-4xl mb-3 text-white/30">📋</div>
              <div className="text-sm text-white/60 mb-1">No appraisals found for this cycle.</div>
              <div className="text-xs text-white/40">Appraisals will appear here once they are created.</div>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto -mx-2">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="text-left py-2 px-3 text-xs font-semibold text-white/70 uppercase tracking-wide">Employee</th>
                      <th className="text-left py-2 px-3 text-xs font-semibold text-white/70 uppercase tracking-wide">Appraisal Status</th>
                      <th className="text-right py-2 px-3 text-xs font-semibold text-white/70 uppercase tracking-wide">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appraisals.map((a) => {
                      const employee = getEmployeeDisplay(a.employeeProfileId);
                      return (
                        <tr key={a._id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                          <td className="py-2 px-3">
                            {employee.name !== "—" ? (
                              <div className="text-sm text-white font-medium">{employee.name}</div>
                            ) : (
                              <div className="text-sm text-white/50 font-mono">Employee ID: {employee.id || "—"}</div>
                            )}
                          </td>
                          <td className="py-2 px-3">
                            <span className={`px-2 py-1 rounded text-xs font-medium border ${getStatusBadge(a.status)}`}>
                              {a.status || "—"}
                            </span>
                          </td>
                          <td className="py-2 px-3 text-right">
                            <button
                              onClick={() => router.push(`/performance/appraisals/${a._id}`)}
                              className="px-3 py-1.5 text-xs text-white font-medium rounded-lg bg-cyan-600 hover:bg-cyan-500 transition-colors inline-flex items-center gap-1"
                            >
                              View <span>→</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* Action Buttons */}
          <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
            <button
              onClick={() => router.push("/performance/cycles")}
              className="px-4 py-2 text-sm text-white/70 hover:text-white font-medium rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition-colors inline-flex items-center gap-2"
            >
              ← Back to Cycles
            </button>
            <div className="flex gap-2">
              {cycle.status === "ACTIVE" && (
                <button
                  onClick={publishResults}
                  className="px-4 py-2 text-sm text-white font-medium rounded-lg bg-green-600/80 hover:bg-green-600 transition-colors"
                >
                  Publish Results
                </button>
              )}
              {cycle.status === "CLOSED" && (
                <button
                  onClick={archive}
                  className="px-4 py-2 text-sm text-white font-medium rounded-lg bg-yellow-600/80 hover:bg-yellow-600 transition-colors"
                >
                  Archive Cycle
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
