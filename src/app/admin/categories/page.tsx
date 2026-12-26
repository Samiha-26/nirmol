"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Plus, Search, Pencil, Trash2, Power } from "lucide-react";
import toast from "react-hot-toast";
import { apiRequest } from "@/lib/api";
import type { WasteCategory, PaginationInfo } from "@/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { TableSkeleton } from "@/components/ui/Skeleton";

interface CategoryFormState {
  name: string;
  description: string;
  examples: string;
  preparationRule: string;
  image: string;
  pricePerKg: string;
  isActive: boolean;
}

const EMPTY_FORM: CategoryFormState = {
  name: "",
  description: "",
  examples: "",
  preparationRule: "",
  image: "",
  pricePerKg: "15",
  isActive: true,
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<WasteCategory[]>([]);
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

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<WasteCategory | null>(null);
  const [form, setForm] = useState<CategoryFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<WasteCategory | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter !== "all") params.set("status", statusFilter);

      const res = await apiRequest<{
        categories: WasteCategory[];
        pagination: PaginationInfo;
      }>(`/api/admin/categories?${params.toString()}`);

      setCategories(res.categories || []);
      if (res.pagination) setPagination(res.pagination);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load waste categories");
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(fetchCategories, 200);
    return () => clearTimeout(timer);
  }, [fetchCategories]);

  const openCreateModal = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (cat: WasteCategory) => {
    setEditing(cat);
    setForm({
      name: cat.name,
      description: cat.description,
      examples: (cat.examples || []).join(", "),
      preparationRule: cat.preparationRule || "",
      image: cat.image,
      pricePerKg: String(cat.pricePerKg),
      isActive: cat.isActive,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.image.trim()) {
      toast.error("Please upload a category image or provide an image URL");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        examples: form.examples
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        preparationRule: form.preparationRule.trim(),
        image: form.image.trim(),
        pricePerKg: parseFloat(form.pricePerKg),
        isActive: form.isActive,
      };

      if (editing) {
        await apiRequest(`/api/admin/categories/${editing._id}`, {
          method: "PATCH",
          body: payload,
        });
        toast.success("Waste category updated");
      } else {
        await apiRequest("/api/admin/categories", {
          method: "POST",
          body: payload,
        });
        toast.success("Waste category created");
      }

      setModalOpen(false);
      fetchCategories();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save category");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (cat: WasteCategory) => {
    try {
      await apiRequest(`/api/admin/categories/${cat._id}`, {
        method: "PATCH",
        body: { isActive: !cat.isActive },
      });
      toast.success(`${cat.name} ${cat.isActive ? "deactivated" : "activated"}`);
      fetchCategories();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update status");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await apiRequest<{ message: string }>(
        `/api/admin/categories/${deleteTarget._id}`,
        { method: "DELETE" }
      );
      toast.success(res.message || "Category removed");
      setDeleteTarget(null);
      fetchCategories();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete category");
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
            Catalog &amp; Pricing
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#161b18] sm:text-3xl">
            Manage Waste Categories
          </h1>
          <p className="mt-1 text-sm text-[#5a655e]">
            Active categories appear automatically on the public website and customer pickup form.
          </p>
        </div>
        <Button onClick={openCreateModal}>
          <Plus className="h-4 w-4" />
          Add Category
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
              placeholder="Search waste categories..."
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

      {/* Categories Table */}
      <Card className="overflow-hidden">
        {loading ? (
          <TableSkeleton rows={4} />
        ) : categories.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#5a655e]">
            No waste categories found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] text-left text-sm">
              <thead className="border-b border-[#e3e7e2] bg-[#f4f6f2] font-mono text-[11px] uppercase tracking-wider text-[#5a655e]">
                <tr>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Unit Price</th>
                  <th className="px-5 py-3.5">Preparation Rule</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf0ec]">
                {categories.map((cat) => (
                  <tr key={cat._id} className="hover:bg-[#f7f8f5]">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={cat.image}
                          alt={cat.name}
                          className="h-11 w-14 shrink-0 rounded-lg border border-[#e3e7e2] object-cover"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-[#161b18]">{cat.name}</p>
                          <p className="line-clamp-1 max-w-xs text-xs text-[#5a655e]">
                            {cat.description}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs font-bold text-[#063b27] tabular-nums">
                      ৳{cat.pricePerKg.toFixed(2)} / kg
                    </td>
                    <td className="px-5 py-4 text-xs text-[#5a655e]">
                      {cat.preparationRule || "—"}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={cat.isActive ? "ACTIVE" : "INACTIVE"} />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openEditModal(cat)}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleToggleActive(cat)}
                          title={cat.isActive ? "Deactivate" : "Activate"}
                        >
                          <Power className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-red-600 hover:bg-red-50 hover:text-red-700"
                          onClick={() => setDeleteTarget(cat)}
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

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : "Add Waste Category"}
        description="Configure per-kg pricing, examples, and image for this waste stream."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
                Category Name
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Organic Compostables"
                className="mt-1 w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2 text-sm focus:border-[#063b27] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
                Price per KG (BDT)
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                required
                value={form.pricePerKg}
                onChange={(e) => setForm((f) => ({ ...f, pricePerKg: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2 font-mono text-sm focus:border-[#063b27] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
              Description
            </label>
            <textarea
              rows={2}
              required
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Short description shown on the public categories page..."
              className="mt-1 w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2 text-sm focus:border-[#063b27] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
              Examples (Comma-separated)
            </label>
            <input
              type="text"
              value={form.examples}
              onChange={(e) => setForm((f) => ({ ...f, examples: e.target.value }))}
              placeholder="PET bottles, oil jerrycans, detergent tubs"
              className="mt-1 w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2 text-sm focus:border-[#063b27] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
              Preparation Rule
            </label>
            <input
              type="text"
              value={form.preparationRule}
              onChange={(e) => setForm((f) => ({ ...f, preparationRule: e.target.value }))}
              placeholder="e.g. Rinsed, caps removed, dry"
              className="mt-1 w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2 text-sm focus:border-[#063b27] focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
              Category Image (Required)
            </label>
            <ImageUpload
              folder="categories"
              label="Upload category image to Cloudinary"
              value={form.image}
              onChange={(url) => setForm((f) => ({ ...f, image: url }))}
            />
            <input
              type="url"
              value={form.image}
              onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
              placeholder="Or paste an image URL (https://...)"
              className="w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2 text-xs text-[#5a655e] focus:border-[#063b27] focus:outline-none"
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-[#161b18] cursor-pointer">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
              className="h-4 w-4 accent-[#063b27]"
            />
            <span>Active (visible on public website and customer pickup form)</span>
          </label>

          <div className="flex justify-end gap-2.5 border-t border-[#edf0ec] pt-4">
            <Button type="button" variant="outline" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={saving}>
              {editing ? "Save Changes" : "Create Category"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Waste Category"
        message={`Delete "${deleteTarget?.name}"? If this category is already referenced in existing collection requests, it will be safely deactivated instead of permanently deleted.`}
        confirmLabel="Proceed"
      />
    </div>
  );
}
