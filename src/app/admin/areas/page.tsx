"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Plus, Search, Pencil, Trash2, Power, MapPin, Recycle } from "lucide-react";
import toast from "react-hot-toast";
import { apiRequest } from "@/lib/api";
import type { ServiceArea, RecyclingCenter, PaginationInfo } from "@/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { TableSkeleton } from "@/components/ui/Skeleton";

export default function AdminAreasPage() {
  const [tab, setTab] = useState<"areas" | "centers">("areas");

  // Service Areas state
  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [loadingAreas, setLoadingAreas] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [areaModalOpen, setAreaModalOpen] = useState(false);
  const [editingArea, setEditingArea] = useState<ServiceArea | null>(null);
  const [areaName, setAreaName] = useState("");
  const [cityOrDistrict, setCityOrDistrict] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [savingArea, setSavingArea] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ServiceArea | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Recycling Centers state
  const [centers, setCenters] = useState<RecyclingCenter[]>([]);
  const [loadingCenters, setLoadingCenters] = useState(false);
  const [centerModalOpen, setCenterModalOpen] = useState(false);
  const [centerName, setCenterName] = useState("");
  const [centerDistrict, setCenterDistrict] = useState("");
  const [centerAddress, setCenterAddress] = useState("");
  const [savingCenter, setSavingCenter] = useState(false);

  const fetchAreas = useCallback(async () => {
    setLoadingAreas(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter !== "all") params.set("status", statusFilter);

      const res = await apiRequest<{
        areas: ServiceArea[];
        pagination: PaginationInfo;
      }>(`/api/admin/areas?${params.toString()}`);

      setAreas(res.areas || []);
      if (res.pagination) setPagination(res.pagination);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load service areas");
    } finally {
      setLoadingAreas(false);
    }
  }, [page, search, statusFilter]);

  const fetchCenters = useCallback(async () => {
    setLoadingCenters(true);
    try {
      const res = await apiRequest<{ centers: RecyclingCenter[] }>(
        "/api/admin/recycling-centers"
      );
      setCenters(res.centers || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load recycling centers");
    } finally {
      setLoadingCenters(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(fetchAreas, 200);
    return () => clearTimeout(timer);
  }, [fetchAreas]);

  useEffect(() => {
    if (tab === "centers") fetchCenters();
  }, [tab, fetchCenters]);

  const openCreateArea = () => {
    setEditingArea(null);
    setAreaName("");
    setCityOrDistrict("Dhaka");
    setDescription("");
    setIsActive(true);
    setAreaModalOpen(true);
  };

  const openEditArea = (area: ServiceArea) => {
    setEditingArea(area);
    setAreaName(area.name);
    setCityOrDistrict(area.cityOrDistrict);
    setDescription(area.description || "");
    setIsActive(area.isActive);
    setAreaModalOpen(true);
  };

  const handleSaveArea = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingArea(true);
    try {
      const payload = {
        name: areaName.trim(),
        cityOrDistrict: cityOrDistrict.trim(),
        description: description.trim(),
        isActive,
      };
      if (editingArea) {
        await apiRequest(`/api/admin/areas/${editingArea._id}`, {
          method: "PATCH",
          body: payload,
        });
        toast.success("Service area updated");
      } else {
        await apiRequest("/api/admin/areas", {
          method: "POST",
          body: payload,
        });
        toast.success("Service area created");
      }
      setAreaModalOpen(false);
      fetchAreas();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save service area");
    } finally {
      setSavingArea(false);
    }
  };

  const handleToggleArea = async (area: ServiceArea) => {
    try {
      await apiRequest(`/api/admin/areas/${area._id}`, {
        method: "PATCH",
        body: { isActive: !area.isActive },
      });
      toast.success(`${area.name} ${area.isActive ? "deactivated" : "activated"}`);
      fetchAreas();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update area status");
    }
  };

  const handleDeleteArea = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await apiRequest<{ message: string }>(
        `/api/admin/areas/${deleteTarget._id}`,
        { method: "DELETE" }
      );
      toast.success(res.message || "Service area removed");
      setDeleteTarget(null);
      fetchAreas();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete service area");
    } finally {
      setDeleting(false);
    }
  };

  const handleCreateCenter = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCenter(true);
    try {
      await apiRequest("/api/admin/recycling-centers", {
        method: "POST",
        body: {
          name: centerName.trim(),
          district: centerDistrict.trim(),
          address: centerAddress.trim(),
          isActive: true,
        },
      });
      toast.success("Recycling center added");
      setCenterModalOpen(false);
      setCenterName("");
      setCenterDistrict("");
      setCenterAddress("");
      fetchCenters();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add recycling center");
    } finally {
      setSavingCenter(false);
    }
  };

  const handleToggleCenter = async (center: RecyclingCenter) => {
    try {
      await apiRequest(`/api/admin/recycling-centers/${center._id}`, {
        method: "PATCH",
        body: { isActive: !center.isActive },
      });
      toast.success(`${center.name} ${center.isActive ? "deactivated" : "activated"}`);
      fetchCenters();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update center");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#5a655e]">
            Geographic Coverage
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#161b18] sm:text-3xl">
            Service Areas &amp; Recovery Hubs
          </h1>
          <p className="mt-1 text-sm text-[#5a655e]">
            Customers can only book pickups in active service areas managed here.
          </p>
        </div>

        {tab === "areas" ? (
          <Button onClick={openCreateArea}>
            <Plus className="h-4 w-4" />
            Add Service Area
          </Button>
        ) : (
          <Button onClick={() => setCenterModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Recycling Center
          </Button>
        )}
      </div>

      {/* Mode Tabs */}
      <div className="inline-flex rounded-full border border-[#d8ddd7] bg-white p-1">
        <button
          type="button"
          onClick={() => setTab("areas")}
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
            tab === "areas" ? "bg-[#063b27] text-white" : "text-[#5a655e] hover:text-[#161b18]"
          }`}
        >
          <MapPin className="h-3.5 w-3.5" />
          Collection Areas
        </button>
        <button
          type="button"
          onClick={() => setTab("centers")}
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
            tab === "centers" ? "bg-[#063b27] text-white" : "text-[#5a655e] hover:text-[#161b18]"
          }`}
        >
          <Recycle className="h-3.5 w-3.5" />
          Recycling Centers
        </button>
      </div>

      {tab === "areas" ? (
        <>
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
                  placeholder="Search by area name or district..."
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

          <Card className="overflow-hidden">
            {loadingAreas ? (
              <TableSkeleton rows={5} />
            ) : areas.length === 0 ? (
              <div className="p-10 text-center text-sm text-[#5a655e]">
                No service areas found.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead className="border-b border-[#e3e7e2] bg-[#f4f6f2] font-mono text-[11px] uppercase tracking-wider text-[#5a655e]">
                    <tr>
                      <th className="px-5 py-3.5">Area Name</th>
                      <th className="px-5 py-3.5">City / District</th>
                      <th className="px-5 py-3.5">Description</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#edf0ec]">
                    {areas.map((area) => (
                      <tr key={area._id} className="hover:bg-[#f7f8f5]">
                        <td className="px-5 py-4 font-bold text-[#161b18]">{area.name}</td>
                        <td className="px-5 py-4 font-mono text-xs text-[#063b27]">
                          {area.cityOrDistrict}
                        </td>
                        <td className="px-5 py-4 text-xs text-[#5a655e]">
                          {area.description || "—"}
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge status={area.isActive ? "ACTIVE" : "INACTIVE"} />
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openEditArea(area)}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleToggleArea(area)}
                              title={area.isActive ? "Deactivate" : "Activate"}
                            >
                              <Power className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-red-600 hover:bg-red-50 hover:text-red-700"
                              onClick={() => setDeleteTarget(area)}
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
        </>
      ) : (
        <Card className="overflow-hidden">
          {loadingCenters ? (
            <TableSkeleton rows={4} />
          ) : centers.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#5a655e]">
              No recycling centers configured yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead className="border-b border-[#e3e7e2] bg-[#f4f6f2] font-mono text-[11px] uppercase tracking-wider text-[#5a655e]">
                  <tr>
                    <th className="px-5 py-3.5">Facility Name</th>
                    <th className="px-5 py-3.5">District</th>
                    <th className="px-5 py-3.5">Address</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Toggle</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#edf0ec]">
                  {centers.map((center) => (
                    <tr key={center._id} className="hover:bg-[#f7f8f5]">
                      <td className="px-5 py-4 font-bold text-[#161b18]">{center.name}</td>
                      <td className="px-5 py-4 font-mono text-xs text-[#063b27]">
                        {center.district}
                      </td>
                      <td className="px-5 py-4 text-xs text-[#5a655e]">
                        {center.address || "—"}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={center.isActive ? "ACTIVE" : "INACTIVE"} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleToggleCenter(center)}
                        >
                          <Power className="h-3.5 w-3.5" />
                          {center.isActive ? "Deactivate" : "Activate"}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {/* Create/Edit Service Area Modal */}
      <Modal
        open={areaModalOpen}
        onClose={() => setAreaModalOpen(false)}
        title={editingArea ? `Edit ${editingArea.name}` : "Add Service Area"}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSaveArea} className="space-y-4">
          <div>
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
              Area Name
            </label>
            <input
              type="text"
              required
              value={areaName}
              onChange={(e) => setAreaName(e.target.value)}
              placeholder="e.g. Gulshan 2"
              className="mt-1 w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2 text-sm focus:border-[#063b27] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
              City or District
            </label>
            <input
              type="text"
              required
              value={cityOrDistrict}
              onChange={(e) => setCityOrDistrict(e.target.value)}
              placeholder="e.g. Dhaka"
              className="mt-1 w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2 text-sm focus:border-[#063b27] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
              Short Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Pickup coverage notes..."
              className="mt-1 w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2 text-sm focus:border-[#063b27] focus:outline-none"
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-[#161b18] cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 accent-[#063b27]"
            />
            <span>Active (customers can book pickups in this area)</span>
          </label>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setAreaModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={savingArea}>
              {editingArea ? "Save Changes" : "Add Area"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Add Recycling Center Modal */}
      <Modal
        open={centerModalOpen}
        onClose={() => setCenterModalOpen(false)}
        title="Add Recycling Center"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCreateCenter} className="space-y-4">
          <div>
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
              Facility Name
            </label>
            <input
              type="text"
              required
              value={centerName}
              onChange={(e) => setCenterName(e.target.value)}
              placeholder="e.g. Gazipur Eco Recovery Hub"
              className="mt-1 w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2 text-sm focus:border-[#063b27] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
              District
            </label>
            <input
              type="text"
              required
              value={centerDistrict}
              onChange={(e) => setCenterDistrict(e.target.value)}
              placeholder="e.g. Gazipur"
              className="mt-1 w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2 text-sm focus:border-[#063b27] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
              Address
            </label>
            <input
              type="text"
              value={centerAddress}
              onChange={(e) => setCenterAddress(e.target.value)}
              placeholder="Industrial zone address..."
              className="mt-1 w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2 text-sm focus:border-[#063b27] focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setCenterModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={savingCenter}>
              Add Center
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteArea}
        loading={deleting}
        title="Delete Service Area"
        message={`Delete "${deleteTarget?.name}, ${deleteTarget?.cityOrDistrict}"? If existing requests reference this area, it will be deactivated instead.`}
        confirmLabel="Proceed"
      />
    </div>
  );
}
