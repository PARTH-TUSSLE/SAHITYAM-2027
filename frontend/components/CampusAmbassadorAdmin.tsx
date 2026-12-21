"use client";

import React, { useEffect, useState } from "react";
import apiClient from "@/lib/api";

interface Ambassador {
  id: string;
  userId?: string | null;
  name: string;
  email: string;
  mobileNumber: string;
  college: string;
  referralCode: string;
  points: number;
  merchandiseStatus: "PENDING" | "ELIGIBLE" | "DISPATCHED" | "DELIVERED";
  merchandiseNotes?: string | null;
  isActive: boolean;
  totalReferrals: number;
  verifiedReferrals: number;
  createdAt: string;
}

interface CollegeCandidate {
  userId: string;
  name: string;
  email: string;
  mobileNumber: string;
}

interface RegisteredUser {
  id: string;
  name: string;
  username: string;
  email: string;
  mobileNumber?: string;
  role: string;
}

interface CollegeSummary {
  college: string;
  registrationCount: number;
  ambassadors: Array<{
    id: string;
    name: string;
    referralCode: string;
    points: number;
    isActive: boolean;
  }>;
  candidates: CollegeCandidate[];
}

export default function CampusAmbassadorAdmin() {
  const [ambassadors, setAmbassadors] = useState<Ambassador[]>([]);
  const [colleges, setColleges] = useState<CollegeSummary[]>([]);
  const [registeredUsers, setRegisteredUsers] = useState<RegisteredUser[]>([]);
  const [userSearch, setUserSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [ambassadorToDelete, setAmbassadorToDelete] =
    useState<Ambassador | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!successMsg) return;
    const timer = setTimeout(() => setSuccessMsg(null), 4000);
    return () => clearTimeout(timer);
  }, [successMsg]);

  // Form state for appointing / creating an ambassador
  const [formData, setFormData] = useState({
    userId: "",
    name: "",
    email: "",
    mobileNumber: "",
    college: "",
    referralCode: "",
  });

  // Track inline merchandise edits per ambassador
  const [merchEdits, setMerchEdits] = useState<
    Record<
      string,
      {
        merchandiseStatus: Ambassador["merchandiseStatus"];
        merchandiseNotes: string;
      }
    >
  >({});

  const fetchData = async () => {
    try {
      setLoading(true);
      const [ambRes, colRes, usersRes] = await Promise.all([
        apiClient.get("/ambassadors/admin/all"),
        apiClient.get("/ambassadors/admin/colleges"),
        apiClient.get("/admin/users"),
      ]);
      const ambList: Ambassador[] = Array.isArray(ambRes.data)
        ? ambRes.data
        : [];
      setAmbassadors(ambList);
      setColleges(Array.isArray(colRes.data) ? colRes.data : []);
      setRegisteredUsers(Array.isArray(usersRes.data) ? usersRes.data : []);

      const initialEdits: Record<
        string,
        {
          merchandiseStatus: Ambassador["merchandiseStatus"];
          merchandiseNotes: string;
        }
      > = {};
      ambList.forEach((a) => {
        initialEdits[a.id] = {
          merchandiseStatus: a.merchandiseStatus,
          merchandiseNotes: a.merchandiseNotes || "",
        };
      });
      setMerchEdits(initialEdits);
    } catch (err: any) {
      setError(
        err.response?.data?.error || "Failed to load campus ambassador data"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSelectCandidate = (
    collegeName: string,
    candidate: CollegeCandidate
  ) => {
    setFormData({
      userId: candidate.userId,
      name: candidate.name,
      email: candidate.email,
      mobileNumber: candidate.mobileNumber,
      college: collegeName,
      referralCode: "",
    });
    setError(null);
    setSuccessMsg(null);
  };

  const handleCreateAmbassador = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.userId) {
      setError("Please select a registered user to appoint as Campus Ambassador.");
      return;
    }
    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      await apiClient.post("/ambassadors/admin", {
        userId: formData.userId,
        college: formData.college,
        referralCode: formData.referralCode || undefined,
      });

      setSuccessMsg(
        `Campus Ambassador appointed for ${formData.college} successfully!`
      );
      setFormData({
        userId: "",
        name: "",
        email: "",
        mobileNumber: "",
        college: "",
        referralCode: "",
      });
      await fetchData();
    } catch (err: any) {
      setError(
        err.response?.data?.error || "Failed to appoint campus ambassador"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveMerchandise = async (ambId: string) => {
    const edit = merchEdits[ambId];
    if (!edit) return;
    try {
      setError(null);
      await apiClient.patch(`/ambassadors/admin/${ambId}`, {
        merchandiseStatus: edit.merchandiseStatus,
        merchandiseNotes: edit.merchandiseNotes,
      });
      setSuccessMsg("Merchandise status updated!");
      await fetchData();
    } catch (err: any) {
      setError(
        err.response?.data?.error || "Failed to update merchandise status"
      );
    }
  };

  const handleToggleActive = async (amb: Ambassador) => {
    try {
      setError(null);
      await apiClient.patch(`/ambassadors/admin/${amb.id}`, {
        isActive: !amb.isActive,
      });
      await fetchData();
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to update status");
    }
  };

  const handleDelete = (amb: Ambassador) => {
    setAmbassadorToDelete(amb);
  };

  const confirmDelete = async () => {
    if (!ambassadorToDelete) return;
    try {
      setDeleting(true);
      setError(null);
      await apiClient.delete(`/ambassadors/admin/${ambassadorToDelete.id}`);
      setSuccessMsg(
        `Removed ${ambassadorToDelete.name} (${ambassadorToDelete.referralCode}) from Campus Ambassadors.`
      );
      setAmbassadorToDelete(null);
      await fetchData();
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to remove ambassador");
    } finally {
      setDeleting(false);
    }
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setSuccessMsg(`Copied referral code: ${code}`);
  };

  if (loading) {
    return (
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-white/50 text-center text-gray-600">
        Loading Campus Ambassadors...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium flex items-center justify-between gap-3">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="p-1 rounded-lg hover:bg-red-100 text-red-600 transition-colors shrink-0"
            aria-label="Dismiss error"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}
      {successMsg && (
        <div className="p-4 rounded-xl bg-green-50 border border-green-200 text-green-700 text-sm font-medium flex items-center justify-between gap-3">
          <span>{successMsg}</span>
          <button
            type="button"
            onClick={() => setSuccessMsg(null)}
            className="p-1 rounded-lg hover:bg-green-100 text-green-600 transition-colors shrink-0"
            aria-label="Dismiss message"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      {/* Colleges from Registrations + Quick Select */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/50 overflow-hidden">
        <div className="p-5 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">
            Colleges with Registrations
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Select a registered student from any college below to appoint them
            as that college&apos;s Campus Ambassador.
          </p>
        </div>

        {colleges.length === 0 ? (
          <div className="p-6 text-center text-sm text-gray-500">
            No college registrations yet. You can appoint any registered user below.
          </div>
        ) : (
          <div className="divide-y divide-gray-200 max-h-96 overflow-y-auto">
            {colleges.map((col) => (
              <div key={col.college} className="p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-gray-900">{col.college}</h3>
                    <p className="text-xs text-gray-600">
                      {col.registrationCount} registration(s) •{" "}
                      {col.ambassadors.length} ambassador(s)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        college: col.college,
                      }))
                    }
                    className="px-3 py-1.5 rounded-lg bg-aubergine/10 text-aubergine text-xs font-bold hover:bg-aubergine/20 transition-colors"
                  >
                    + Appoint for this College
                  </button>
                </div>

                {col.candidates.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {col.candidates.map((cand) => {
                      const alreadyAmb = ambassadors.some(
                        (a) => a.email.toLowerCase() === cand.email.toLowerCase()
                      );
                      return (
                        <button
                          key={cand.email}
                          type="button"
                          disabled={alreadyAmb}
                          onClick={() =>
                            handleSelectCandidate(col.college, cand)
                          }
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                            alreadyAmb
                              ? "bg-green-50 text-green-700 border-green-200 cursor-default"
                              : "bg-gray-50 hover:bg-buttercream-soft text-gray-800 border-gray-200 hover:border-aubergine/30"
                          }`}
                        >
                          {cand.name} ({cand.email})
                          {alreadyAmb ? " ✓ Ambassador" : " → Select"}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Appoint Campus Ambassador Form (Registered Users Only) */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/50 p-5 sm:p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-1">
          Appoint Campus Ambassador
        </h2>
        <p className="text-sm text-gray-600 mb-4">
          Only registered users can be appointed as Campus Ambassadors. Select a
          registered student below or from &quot;Colleges with Registrations&quot; above.
        </p>

        <form onSubmit={handleCreateAmbassador} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Search Registered User
              </label>
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Filter by name, email, or username..."
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-medium focus:border-aubergine/40 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Select Registered User *
              </label>
              <select
                required
                value={formData.userId}
                onChange={(e) => {
                  const selected = registeredUsers.find(
                    (u) => u.id === e.target.value
                  );
                  if (selected) {
                    setFormData((prev) => ({
                      ...prev,
                      userId: selected.id,
                      name: selected.name,
                      email: selected.email,
                      mobileNumber: selected.mobileNumber || "",
                    }));
                  } else {
                    setFormData((prev) => ({
                      ...prev,
                      userId: "",
                      name: "",
                      email: "",
                      mobileNumber: "",
                    }));
                  }
                }}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-medium focus:border-aubergine/40 outline-none"
              >
                <option value="">-- Choose a registered user --</option>
                {registeredUsers
                  .filter((u) => {
                    const alreadyAmb = ambassadors.some(
                      (a) =>
                        a.userId === u.id ||
                        a.email.toLowerCase() === u.email.toLowerCase()
                    );
                    if (alreadyAmb) return false;
                    if (!userSearch.trim()) return true;
                    const q = userSearch.toLowerCase();
                    return (
                      u.name.toLowerCase().includes(q) ||
                      u.email.toLowerCase().includes(q) ||
                      u.username.toLowerCase().includes(q)
                    );
                  })
                  .map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.email})
                      {u.mobileNumber ? ` • ${u.mobileNumber}` : ""}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          {formData.userId && (
            <div className="p-3 rounded-xl bg-buttercream-soft border border-aubergine/20 text-xs text-aubergine flex flex-wrap gap-4">
              <span>
                <strong>Selected:</strong> {formData.name}
              </span>
              <span>
                <strong>Email:</strong> {formData.email}
              </span>
              {formData.mobileNumber && (
                <span>
                  <strong>Mobile:</strong> {formData.mobileNumber}
                </span>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="text"
              required
              value={formData.college}
              onChange={(e) =>
                setFormData({ ...formData, college: e.target.value })
              }
              placeholder="College / University Name *"
              className="px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-medium focus:border-aubergine/40 outline-none"
            />
            <input
              type="text"
              value={formData.referralCode}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  referralCode: e.target.value.toUpperCase(),
                })
              }
              placeholder="Custom Referral Code (Optional)"
              className="px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-medium uppercase focus:border-aubergine/40 outline-none"
            />
            <button
              type="submit"
              disabled={submitting || !formData.userId}
              className="px-5 py-2.5 rounded-xl bg-mint hover:bg-mint-hover text-aubergine font-bold text-sm shadow-md hover:shadow-lg transition-all disabled:opacity-50"
            >
              {submitting ? "Appointing..." : "Appoint Ambassador"}
            </button>
          </div>
        </form>
      </div>

      {/* Campus Ambassadors List & Merchandise Dispatch */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/50 overflow-hidden">
        <div className="p-5 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Campus Ambassadors ({ambassadors.length})
            </h2>
            <p className="text-sm text-gray-600">
              Track referrals, points, and Sahityam Merchandise dispatch.
            </p>
          </div>
        </div>

        {ambassadors.length === 0 ? (
          <div className="p-8 text-center text-gray-500 text-sm">
            No campus ambassadors appointed yet.
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {ambassadors.map((amb) => {
              const edit = merchEdits[amb.id] || {
                merchandiseStatus: amb.merchandiseStatus,
                merchandiseNotes: amb.merchandiseNotes || "",
              };
              return (
                <div key={amb.id} className="p-4 sm:p-6 space-y-4">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-bold text-gray-900">
                          {amb.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => copyCode(amb.referralCode)}
                          className="px-2.5 py-0.5 rounded-full bg-aubergine/10 text-aubergine text-xs font-black tracking-wider hover:bg-aubergine/20"
                          title="Click to copy referral code"
                        >
                          {amb.referralCode} 📋
                        </button>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                            amb.isActive
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-200 text-gray-600"
                          }`}
                        >
                          {amb.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-aubergine">
                        🎓 {amb.college}
                      </p>
                      <p className="text-xs text-gray-600">
                        {amb.email} • {amb.mobileNumber}
                      </p>
                    </div>

                    {/* Points & Referrals Stats */}
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="px-4 py-2 rounded-xl bg-buttercream-soft border border-aubergine/15 text-center">
                        <div className="text-lg font-black text-aubergine">
                          {amb.points}
                        </div>
                        <div className="text-[11px] font-semibold text-gray-600">
                          Points
                        </div>
                      </div>
                      <div className="px-4 py-2 rounded-xl bg-blue-50 border border-blue-100 text-center">
                        <div className="text-lg font-black text-blue-700">
                          {amb.verifiedReferrals}/{amb.totalReferrals}
                        </div>
                        <div className="text-[11px] font-semibold text-gray-600">
                          Verified / Total
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleActive(amb)}
                        className="px-3 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-100"
                      >
                        {amb.isActive ? "Deactivate" : "Activate"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(amb)}
                        className="px-3 py-2 rounded-xl border border-red-200 text-xs font-bold text-red-600 hover:bg-red-50"
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  {/* Merchandise Dispatch Controls */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-gray-50 p-3 rounded-xl border border-gray-200/70">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-gray-700 whitespace-nowrap">
                        Merchandise:
                      </span>
                      <select
                        value={edit.merchandiseStatus}
                        onChange={(e) =>
                          setMerchEdits({
                            ...merchEdits,
                            [amb.id]: {
                              ...edit,
                              merchandiseStatus: e.target
                                .value as Ambassador["merchandiseStatus"],
                            },
                          })
                        }
                        className="px-3 py-1.5 rounded-lg border border-gray-300 bg-white text-xs font-bold text-gray-800 outline-none"
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="ELIGIBLE">ELIGIBLE</option>
                        <option value="DISPATCHED">DISPATCHED</option>
                        <option value="DELIVERED">DELIVERED</option>
                      </select>
                    </div>
                    <input
                      type="text"
                      value={edit.merchandiseNotes}
                      onChange={(e) =>
                        setMerchEdits({
                          ...merchEdits,
                          [amb.id]: {
                            ...edit,
                            merchandiseNotes: e.target.value,
                          },
                        })
                      }
                      placeholder="Merchandise notes (e.g., T-shirt size M, tracking ID)"
                      className="flex-1 px-3 py-1.5 rounded-lg border border-gray-300 bg-white text-xs font-medium outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveMerchandise(amb.id)}
                      className="px-4 py-1.5 rounded-lg bg-mint text-aubergine hover:bg-mint-hover text-xs font-bold transition-colors"
                    >
                      Save Merch
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {ambassadorToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => !deleting && setAmbassadorToDelete(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-gray-100 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                    />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">
                    Remove Campus Ambassador
                  </h3>
                  <p className="text-xs text-gray-500">
                    This action cannot be undone.
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={deleting}
                onClick={() => setAmbassadorToDelete(null)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                aria-label="Close modal"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 text-sm text-gray-700 space-y-1">
              <p>
                Are you sure you want to remove{" "}
                <strong className="text-gray-900">{ambassadorToDelete.name}</strong>?
              </p>
              <p className="text-xs text-gray-600">
                College: {ambassadorToDelete.college} • Code:{" "}
                <span className="font-bold text-aubergine">
                  {ambassadorToDelete.referralCode}
                </span>
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setAmbassadorToDelete(null)}
                className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-100 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold shadow-sm transition-colors disabled:opacity-50"
              >
                {deleting ? "Removing..." : "Remove Ambassador"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}