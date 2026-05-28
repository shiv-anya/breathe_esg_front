import { Upload, ShieldCheck, TriangleAlert, CheckCircle2 } from "lucide-react";
import { useEffect, useState } from "react";

const audits = [
  {
    name: "SAP Fuel Audit",
    source: "SAP Export",
    pending: 14,
    flagged: 3,
    approved: 28,
  },
  {
    name: "Utility Electricity Audit",
    source: "Utility CSV",
    pending: 7,
    flagged: 1,
    approved: 16,
  },
  {
    name: "Corporate Travel Audit",
    source: "Concur API",
    pending: 10,
    flagged: 2,
    approved: 11,
  },
];

export default function App() {
  const [audits, setAudits] = useState([]);
  const [activities, setActivities] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [auditName, setAuditName] = useState("");
  const [sourceType, setSourceType] = useState("sap");
  const [selectedFile, setSelectedFile] = useState(null);

  const approvedCount = activities.filter(
    (item) => item.status === "approved"
  ).length;

  const pendingCount = activities.filter(
    (item) => item.status === "pending"
  ).length;

  const flaggedCount = activities.filter((item) => item.is_flagged).length;

  const approveActivity = async (id) => {
    await fetch(
      `https://breathe-esg-back-491o.onrender.com/api/approve/${id}/`,
      {
        method: "PATCH",
      }
    );

    setActivities((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: "approved", locked: true } : item
      )
    );
  };

  const rejectActivity = async (id) => {
    await fetch(
      `https://breathe-esg-back-491o.onrender.com/api/reject/${id}/`,
      {
        method: "PATCH",
      }
    );

    setActivities((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: "rejected" } : item
      )
    );
  };

  const uploadAudit = async () => {
    const formData = new FormData();

    formData.append("name", auditName);
    formData.append("source_type", sourceType);
    formData.append("file", selectedFile);

    await fetch("https://breathe-esg-back-491o.onrender.com/api/upload/", {
      method: "POST",
      body: formData,
    });
    const res = await fetch(
      "https://breathe-esg-back-491o.onrender.com/api/activities/",
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      }
    );
    const data = await res.json();
    setActivities(data);

    setShowModal(false);
    setAuditName("");
    setSelectedFile(null);
  };

  useEffect(() => {
    fetch("https://breathe-esg-back-491o.onrender.com/api/activities/")
      .then((res) => res.json())
      .then((data) => setActivities(data));
    fetch("https://breathe-esg-back-491o.onrender.com/api/audits/")
      .then((res) => res.json())
      .then((data) => setAudits(data));
  }, []);
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-4xl font-bold">Breathe ESG</h1>
            <p className="text-slate-400 mt-2">
              Enterprise ESG ingestion and audit review dashboard
            </p>
          </div>

          <button
            className="flex items-center gap-2 bg-white text-black px-5 py-3 rounded-2xl font-semibold hover:scale-105 transition"
            onClick={() => setShowModal(true)}
          >
            <Upload size={18} />
            New Audit
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-10">
          <StatCard
            icon={<ShieldCheck />}
            title="Approved"
            value={approvedCount}
          />
          <StatCard
            icon={<TriangleAlert />}
            title="Flagged"
            value={flaggedCount}
          />
          <StatCard
            icon={<CheckCircle2 />}
            title="Pending Review"
            value={pendingCount}
          />
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-10">
          {audits.map((audit) => {
            const auditActivities = activities.filter(
              (item) => item.audit === audit.id
            );

            const pending = auditActivities.filter(
              (item) => item.status === "pending"
            ).length;

            const flagged = auditActivities.filter(
              (item) => item.is_flagged
            ).length;

            const approved = auditActivities.filter(
              (item) => item.status === "approved"
            ).length;

            return (
              <div
                key={audit.id}
                className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl p-6 hover:border-white/20 transition"
              >
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-semibold">{audit.name}</h2>

                    <p className="text-slate-400 text-sm mt-1 uppercase">
                      {audit.source_type}
                    </p>
                  </div>

                  <div
                    className={`w-3 h-3 rounded-full ${
                      flagged > 0
                        ? "bg-red-400"
                        : pending > 0
                        ? "bg-yellow-400"
                        : "bg-emerald-400"
                    }`}
                  />
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Pending</span>
                    <span>{pending}</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-400">Flagged</span>
                    <span>{flagged}</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-400">Approved</span>
                    <span>{approved}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden backdrop-blur-xl">
          <div className="p-6 border-b border-white/10">
            <h2 className="text-2xl font-semibold">Analyst Review Queue</h2>
            <p className="text-slate-400 mt-1">
              Review, approve, or reject normalized ESG activity rows
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white/5 text-left">
                <tr>
                  <th className="p-5">Record ID</th>
                  <th className="p-5">Type</th>
                  <th className="p-5">Amount</th>
                  <th className="p-5">Scope</th>
                  <th className="p-5">Status</th>
                  <th className="p-5">Actions</th>
                </tr>
              </thead>

              <tbody>
                {activities.map((row) => (
                  <tr
                    key={row.id}
                    className={
                      row.is_flagged && !row.locked
                        ? "bg-red-500/10 border-b border-red-500/10"
                        : "border-b border-white/5"
                    }
                  >
                    <td className="p-5">{row.id}</td>
                    <td className="p-5">{row.category}</td>
                    <td className="p-5">{row.amount}</td>
                    <td className="p-5">{row.scope}</td>

                    <td className="p-5">
                      <span
                        className={`px-3 py-1 rounded-full text-xs ${
                          row.status === "Approved"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : row.status === "Flagged"
                            ? "bg-red-500/20 text-red-300"
                            : "bg-yellow-500/20 text-yellow-300"
                        }`}
                      >
                        {row.status}
                      </span>
                      {row.is_flagged && !row.locked && (
                        <span className="ml-2 px-2 py-1 text-xs rounded-lg bg-red-500/20 text-red-300">
                          Flagged
                        </span>
                      )}
                    </td>

                    <td className="p-5">
                      {row.locked ? (
                        <span className="px-3 py-2 rounded-xl bg-slate-700 text-slate-300 text-sm">
                          Locked
                        </span>
                      ) : row.is_flagged ? (
                        row.status === "rejected" ? (
                          <span className="px-3 py-2 rounded-xl bg-red-500/20 text-red-300 text-sm">
                            Rejected
                          </span>
                        ) : (
                          <button
                            onClick={() => rejectActivity(row.id)}
                            className="bg-red-500/20 hover:bg-red-500/30 text-red-300 px-4 py-2 rounded-xl text-sm"
                          >
                            Reject
                          </button>
                        )
                      ) : (
                        <div className="flex gap-3">
                          <button
                            onClick={() => approveActivity(row.id)}
                            className="bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 px-4 py-2 rounded-xl text-sm"
                          >
                            Approve
                          </button>

                          <button
                            onClick={() => rejectActivity(row.id)}
                            className="bg-red-500/20 hover:bg-red-500/30 text-red-300 px-4 py-2 rounded-xl text-sm"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-slate-900 border border-white/10 rounded-3xl p-8 w-full max-w-md">
            <h2 className="text-2xl font-semibold mb-6">Create New Audit</h2>

            <div className="space-y-4">
              <input
                type="text"
                placeholder="Audit Name"
                value={auditName}
                onChange={(e) => setAuditName(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 outline-none"
              />

              <select
                value={sourceType}
                onChange={(e) => setSourceType(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 outline-none"
              >
                <option value="sap">SAP</option>
                <option value="utility">Utility</option>
                <option value="travel">Travel</option>
              </select>

              <input
                type="file"
                onChange={(e) => setSelectedFile(e.target.files[0])}
                className="w-full text-sm"
              />

              <div className="flex gap-4 pt-4">
                <button
                  onClick={uploadAudit}
                  className="flex-1 bg-white text-black rounded-2xl py-3 font-semibold"
                >
                  Upload
                </button>

                <button
                  onClick={() => setShowModal(false)}
                  className="flex-1 bg-white/10 rounded-2xl py-3"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, title, value }) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-xl">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-slate-400">{title}</p>
          <h2 className="text-4xl font-bold mt-3">{value}</h2>
        </div>

        <div className="bg-white/10 p-4 rounded-2xl">{icon}</div>
      </div>
    </div>
  );
}
