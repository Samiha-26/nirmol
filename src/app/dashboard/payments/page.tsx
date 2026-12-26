"use client";

import React, { useEffect, useState, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { CreditCard, Eye, CheckCircle2, AlertCircle, Loader2, Printer } from "lucide-react";
import toast from "react-hot-toast";
import { apiRequest } from "@/lib/api";
import type { PaymentRecord, PaginationInfo } from "@/types";
import { formatBDT, formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { TableSkeleton } from "@/components/ui/Skeleton";

function PaymentsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [verifyBanner, setVerifyBanner] = useState<{
    type: "success" | "warning";
    text: string;
  } | null>(null);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);

  const [selectedPayment, setSelectedPayment] = useState<PaymentRecord | null>(null);

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });
      if (statusFilter !== "ALL") params.set("status", statusFilter);

      const res = await apiRequest<{
        payments: PaymentRecord[];
        pagination: PaginationInfo;
      }>(`/api/payments?${params.toString()}`);

      setPayments(res.payments || []);
      if (res.pagination) setPagination(res.pagination);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load payment history");
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  // Handle Stripe Checkout return (strictly server-side verified)
  useEffect(() => {
    const statusParam = searchParams.get("status");
    const sessionId = searchParams.get("session_id");
    if (!statusParam || !sessionId) return;

    let active = true;
    const handleReturn = async () => {
      setVerifying(true);
      try {
        if (statusParam === "success") {
          const res = await apiRequest<{ verified: boolean; message: string }>(
            "/api/payments/verify-session",
            {
              method: "POST",
              body: { sessionId },
            }
          );
          if (active && res.verified) {
            setVerifyBanner({
              type: "success",
              text: "Payment verified server-side with Stripe! Your collection request is now marked PAID.",
            });
            toast.success("Stripe payment verified!");
          }
        } else if (statusParam === "cancelled") {
          await apiRequest("/api/payments/cancel-session", {
            method: "POST",
            body: { sessionId },
          });
          if (active) {
            setVerifyBanner({
              type: "warning",
              text: "Stripe checkout was cancelled. You can retry payment anytime from My Requests.",
            });
          }
        }
      } catch (err) {
        if (active) {
          setVerifyBanner({
            type: "warning",
            text:
              err instanceof Error
                ? err.message
                : "Could not verify payment session. Please retry if unpaid.",
          });
        }
      } finally {
        if (active) {
          setVerifying(false);
          router.replace("/dashboard/payments");
          fetchPayments();
        }
      }
    };

    handleReturn();
    return () => {
      active = false;
    };
  }, [searchParams, router, fetchPayments]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#5a655e]">
            Stripe Billing
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#161b18] sm:text-3xl">
            Payment History
          </h1>
        </div>

        <div className="inline-flex flex-wrap gap-0.5 rounded-2xl border border-[#d8ddd7] bg-white p-1 sm:rounded-full">
          {["ALL", "PAID", "PENDING", "FAILED", "CANCELLED"].map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => {
                setStatusFilter(opt);
                setPage(1);
              }}
              className={`rounded-full px-3 py-1.5 font-mono text-[11px] font-semibold transition cursor-pointer ${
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

      {/* Stripe Verification Status */}
      {verifying && (
        <Card className="flex items-center gap-3 border-[#b9d9c8] bg-[#e6f2ec] p-4 text-sm text-[#063b27]">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Verifying your payment directly with Stripe...</span>
        </Card>
      )}

      {verifyBanner && (
        <div
          className={`flex items-start gap-3 rounded-2xl border p-4 text-sm ${
            verifyBanner.type === "success"
              ? "border-[#b9d9c8] bg-[#dcefe4] text-[#063b27]"
              : "border-amber-200 bg-amber-50 text-amber-900"
          }`}
        >
          {verifyBanner.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <p>{verifyBanner.text}</p>
        </div>
      )}

      {/* Payment Table */}
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#edf0ec] px-5 py-4">
          <div className="flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-[#063b27]" />
            <h2 className="font-bold text-[#161b18]">Stripe Transactions</h2>
          </div>
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5a655e]">
            Stripe Checkout Only
          </span>
        </div>

        {loading ? (
          <TableSkeleton rows={5} />
        ) : payments.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#5a655e]">
            No payment transactions found yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="border-b border-[#e3e7e2] bg-[#f4f6f2] font-mono text-[11px] uppercase tracking-wider text-[#5a655e]">
                <tr>
                  <th className="px-5 py-3.5">Request</th>
                  <th className="px-5 py-3.5">Transaction ID</th>
                  <th className="px-5 py-3.5">Amount</th>
                  <th className="px-5 py-3.5">Method</th>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf0ec]">
                {payments.map((payment) => (
                  <tr key={payment._id} className="hover:bg-[#f7f8f5]">
                    <td className="px-5 py-4 font-mono text-xs font-bold text-[#063b27]">
                      {payment.requestNumber}
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-[#5a655e]">
                      {payment.transactionId || payment.stripeSessionId || "—"}
                    </td>
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-[#161b18] tabular-nums">
                      {formatBDT(payment.amount)}
                    </td>
                    <td className="px-5 py-4 text-xs text-[#161b18]">{payment.method}</td>
                    <td className="px-5 py-4 font-mono text-xs text-[#5a655e]">
                      {formatDate(payment.paidAt || payment.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={payment.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedPayment(payment)}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination pagination={pagination} onPageChange={setPage} />
      </Card>

      {/* Transaction Details Modal */}
      <Modal
        open={Boolean(selectedPayment)}
        onClose={() => setSelectedPayment(null)}
        title="Payment Transaction Details"
        description={
          selectedPayment ? `Receipt for ${selectedPayment.requestNumber}` : undefined
        }
      >
        {selectedPayment && (
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#f7f8f5] p-4">
              <div>
                <p className="font-mono text-[10px] uppercase text-[#5a655e]">Request Number</p>
                <p className="mt-0.5 font-mono font-bold text-[#063b27]">
                  {selectedPayment.requestNumber}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase text-[#5a655e]">Status</p>
                <div className="mt-1">
                  <StatusBadge status={selectedPayment.status} />
                </div>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase text-[#5a655e]">Amount</p>
                <p className="mt-0.5 font-mono text-base font-bold text-[#161b18]">
                  {formatBDT(selectedPayment.amount)}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase text-[#5a655e]">Payment Method</p>
                <p className="mt-0.5 text-xs font-medium text-[#161b18]">
                  {selectedPayment.method}
                </p>
              </div>
              <div className="col-span-2">
                <p className="font-mono text-[10px] uppercase text-[#5a655e]">Transaction ID</p>
                <p className="mt-0.5 break-all font-mono text-xs text-[#161b18]">
                  {selectedPayment.transactionId || selectedPayment.stripeSessionId || "Pending"}
                </p>
              </div>
              <div className="col-span-2">
                <p className="font-mono text-[10px] uppercase text-[#5a655e]">Timestamp</p>
                <p className="mt-0.5 font-mono text-xs text-[#5a655e]">
                  {formatDate(selectedPayment.paidAt || selectedPayment.createdAt)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.print()}
              >
                <Printer className="h-3.5 w-3.5" />
                Print Receipt
              </Button>
              {typeof selectedPayment.requestId === "string" && (
                <Link href={`/dashboard/requests/${selectedPayment.requestId}`}>
                  <Button variant="secondary" size="sm">
                    View Request
                  </Button>
                </Link>
              )}
              <Button variant="outline" size="sm" onClick={() => setSelectedPayment(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default function CustomerPaymentsPage() {
  return (
    <Suspense fallback={<TableSkeleton rows={5} />}>
      <PaymentsContent />
    </Suspense>
  );
}
