"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Plus, Search, Eye, Pencil, Trash2, Power } from "lucide-react";
import toast from "react-hot-toast";
import { apiRequest } from "@/lib/api";
import type { OperatorUser, CollectionRequest, PaginationInfo } from "@/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { TableSkeleton } from "@/components/ui/Skeleton";

interface OperatorDetailsResponse {
  operator: OperatorUser;
  stats: {
    assignedCount: number;
    completedCount: number;
    totalCollectedWeight: number;
  };
  assignedRequests: CollectionRequest[];
}

export default function AdminOperatorsPage() {
  const [operators, setOperators] = useState<OperatorUser[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  // Create / Edit modal
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<OperatorUser | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [image, setImage] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  // Details modal
  const [details, setDetails] = useState<OperatorDetailsResponse | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState<OperatorUser | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchOperators = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter !== "all") params.set("status", statusFilter);

      const res = await apiRequest<{
        operators: OperatorUser[];
        pagination: PaginationInfo;
      }>(`/api/admin/operators?${params.toString()}`);

      setOperators(res.operators || []);
      if (res.pagination) setPagination(res.pagination);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load operators");
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(fetchOperators, 200);
    return () => clearTimeout(timer);
  }, [fetchOperators]);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setEmail("");
    setPhone("");
    setPassword("");
    setImage("");
    setIsActive(true);
    setFormOpen(true);
  };

  const openEdit = (op: OperatorUser) => {
    setEditing(op);
    setName(op.name);
    setEmail(op.email);
    setPhone(op.phone || "");
    setPassword("");
    setImage(op.image || "");
    setIsActive(op.isActive);
    setFormOpen(true);
  };

  const openDetails = async (opId: string) => {
    setLoadingDetails(true);
    try {
      const res = await apiRequest<OperatorDetailsResponse>(`/api/admin/operators/${opId}`);
      setDetails(res);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load operator details");
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await apiRequest(`/api/admin/operators/${editing.id}`, {
          method: "PATCH",
          body: {
            name: name.trim(),
            phone: phone.trim(),
            image: image.trim(),
            isActive,
          },
        });
        toast.success("Operator updated");
      } else {
        await apiRequest("/api/admin/operators", {
          method: "POST",
          body: {
            name: name.trim(),
            email: email.trim().toLowerCase(),
            phone: phone.trim(),
            password,
            image: image.trim(),
          },
        });
        toast.success("Operator account created");
      }
      setFormOpen(false);
      fetchOperators();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save operator");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (op: OperatorUser) => {
    try {
      await apiRequest(`/api/admin/operators/${op.id}`, {
        method: "PATCH",
        body: { isActive: !op.isActive },
      });
      toast.success(`${op.name} ${op.isActive ? "deactivated" : "activated"}`);
      fetchOperators();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Status update failed");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await apiRequest<{ message: string }>(
        `/api/admin/operators/${deleteTarget.id}`,
        { method: "DELETE" }
      );
      toast.success(res.message || "Operator removed");
      setDeleteTarget(null);
      fetchOperators();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete operator");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#5a655e]">
            Field Workforce
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#161b18] sm:text-3xl">
            Manage Operators
          </h1>
          <p className="mt-1 text-sm text-[#5a655e]">
            Only Admins can create Operator accounts. Monitor workload and collection totals here.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Create Operator
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5a655e]" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search operators by name, email, or phone..."
              className="w-full rounded-full border border-[#d8ddd7] bg-[#f7f8f5] py-2 pl-10 pr-4 text-sm text-[#161b18] focus:border-[#063b27] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="inline-flex rounded-full border border-[#d8ddd7] bg-[#f4f6f2] p-0.5">
            {["all", "active", "inactive"].map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  setStatusFilter(opt);
                  setPage(1);
                }}
                className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase transition cursor-pointer ${
                  statusFilter === opt
                    ? "bg-[#063b27] text-white"
                    : "text-[#5a655e] hover:text-[#161b18]"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Operators Table */}
      <Card className="overflow-hidden">
        {loading ? (
          <TableSkeleton rows={4} />
        ) : operators.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#5a655e]">
            No operator accounts found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-[#e3e7e2] bg-[#f4f6f2] font-mono text-[11px] uppercase tracking-wider text-[#5a655e]">
                <tr>
                  <th className="px-5 py-3.5">Operator</th>
                  <th className="px-5 py-3.5">Phone</th>
                  <th className="px-5 py-3.5">Assigned / Completed</th>
                  <th className="px-5 py-3.5">Collected Weight</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf0ec]">
                {operators.map((op) => (
                  <tr key={op.id} className="hover:bg-[#f7f8f5]">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {op.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={op.image}
                            alt={op.name}
                            className="h-9 w-9 rounded-full object-cover"
                          />
                        ) : (
                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e6f2ec] text-xs font-bold text-[#063b27]">
                            {op.name.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                        <div>
                          <p className="font-bold text-[#161b18]">{op.name}</p>
                          <p className="text-xs text-[#5a655e]">{op.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-[#5a655e]">
                      {op.phone || "—"}
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-[#161b18] tabular-nums">
                      {op.stats?.assignedCount || 0} / {op.stats?.completedCount || 0}
                    </td>
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-[#063b27] tabular-nums">
                      {op.stats?.totalCollectedWeight || 0} kg
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={op.isActive ? "ACTIVE" : "INACTIVE"} />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          loading={loadingDetails}
                          onClick={() => openDetails(op.id)}
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => openEdit(op)}>
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleToggleActive(op)}
                          title={op.isActive ? "Deactivate" : "Activate"}
                        >
                          <Power className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-red-600 hover:bg-red-50 hover:text-red-700"
                          onClick={() => setDeleteTarget(op)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination pagination={pagination} onPageChange={setPage} />
      </Card>

      {/* Create / Edit Operator Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? `Edit ${editing.name}` : "Create Operator Account"}
        description={
          editing
            ? "Update operator contact details or active status."
            : "Create a new field operator with a temporary login password."
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Rafiqul Islam"
              className="mt-1 w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2 text-sm focus:border-[#063b27] focus:outline-none"
            />
          </div>

          {!editing && (
            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="operator2@nirmol.com.bd"
                className="mt-1 w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2 text-sm focus:border-[#063b27] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
              Phone Number
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+880 1711-000201"
              className="mt-1 w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2 text-sm focus:border-[#063b27] focus:outline-none"
            />
          </div>

          {!editing && (
            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
                Temporary Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="mt-1 w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2 text-sm focus:border-[#063b27] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
              Profile Photo (Optional)
            </label>
            <ImageUpload
              folder="profiles"
              compact
              label="Upload operator photo"
              value={image}
              onChange={setImage}
            />
          </div>

          {editing && (
            <label className="flex items-center gap-2 text-sm text-[#161b18] cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 accent-[#063b27]"
              />
              <span>Active account (can log in and receive pickup assignments)</span>
            </label>
          )}

          <div className="flex justify-end gap-2.5 border-t border-[#edf0ec] pt-4">
            <Button type="button" variant="outline" size="sm" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={saving}>
              {editing ? "Save Changes" : "Create Operator"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Operator Details & Stats Modal */}
      <Modal
        open={Boolean(details)}
        onClose={() => setDetails(null)}
        title={details?.operator.name || "Operator Details"}
        description={details?.operator.email}
        maxWidth="max-w-2xl"
      >
        {details && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3 rounded-xl bg-[#f7f8f5] p-4 text-center">
              <div>
                <p className="font-mono text-[10px] uppercase text-[#5a655e]">Assigned</p>
                <p className="mt-1 text-xl font-bold text-[#161b18]">
                  {details.stats.assignedCount}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase text-[#5a655e]">Completed</p>
                <p className="mt-1 text-xl font-bold text-[#0e6b3f]">
                  {details.stats.completedCount}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase text-[#5a655e]">Collected</p>
                <p className="mt-1 text-xl font-bold text-[#063b27]">
                  {details.stats.totalCollectedWeight} kg
                </p>
              </div>
            </div>

            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
                Recent Assigned Requests
              </p>
              {details.assignedRequests.length === 0 ? (
                <p className="mt-2 text-xs text-[#5a655e]">No assigned requests yet.</p>
              ) : (
                <div className="mt-2 max-h-60 divide-y divide-[#edf0ec] overflow-y-auto rounded-xl border border-[#e3e7e2]">
                  {details.assignedRequests.map((req) => (
                    <div
                      key={req._id}
                      className="flex items-center justify-between px-4 py-2.5 text-xs"
                    >
                      <div>
                        <span className="font-mono font-bold text-[#063b27]">
                          {req.requestNumber}
                        </span>
                        <span className="ml-2 text-[#5a655e]">
                          {req.customerName} · {req.areaName}
                        </span>
                      </div>
                      <StatusBadge status={req.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Operator Account"
        message={`Remove operator "${deleteTarget?.name}"? If they have existing collection records, their account will be deactivated instead of permanently deleted.`}
        confirmLabel="Proceed"
      />
    </div>
  );
}
