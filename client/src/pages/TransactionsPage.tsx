import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Wallet } from "lucide-react";
import { api } from "@/lib/api";
import { Pagination, WalletTransaction } from "@/types";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const TransactionsPage: React.FC = () => {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["wallet-transactions", page],
    queryFn: async () => {
      const res = await api.get<{
        transactions: WalletTransaction[];
        pagination: Pagination;
      }>(`/wallet/transactions?page=${page}&limit=15`);
      return res.data;
    },
  });

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6">
      <div>
        <h1 className="font-display text-4xl text-[#0E4D52] sm:text-5xl">
          Transaction History
        </h1>
        <p className="mt-1 text-sm text-[#0E4D52]/70">
          Every bonus, purchase, deduction, and refund in one place.
        </p>
      </div>

      <div className="glass-card-light rounded-[2.25rem] p-6 sm:p-8">
        <h2 className="mb-5 flex items-center gap-2 font-sans text-lg font-bold text-[#0E4D52]">
          <Wallet className="h-5 w-5 text-[#F5A623]" />
          Wallet Ledger
        </h2>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-7 w-7 animate-spin text-[#0E4D52]" />
          </div>
        ) : !data?.transactions.length ? (
          <p className="py-10 text-center text-sm text-[#0E4D52]/65">
            No wallet transactions yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#0E4D52]/10 text-xs uppercase text-[#0E4D52]/60">
                <tr>
                  <th className="pb-3 pr-4">Date</th>
                  <th className="pb-3 pr-4">Type</th>
                  <th className="pb-3 pr-4">Description</th>
                  <th className="pb-3 pr-4 text-right">Coins</th>
                  <th className="pb-3 pr-4 text-right">Balance After</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0E4D52]/10">
                {data.transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className="whitespace-nowrap py-3 pr-4 text-xs text-[#0E4D52]/65">
                      {formatDate(tx.createdAt)}
                    </td>
                    <td className="py-3 pr-4">
                      <Badge className="bg-[#0E4D52]/10 text-[#0E4D52]">
                        {tx.type.replace("_", " ")}
                      </Badge>
                    </td>
                    <td className="py-3 pr-4 text-[#0E4D52]">
                      {tx.description || "—"}
                    </td>
                    <td
                      className={`whitespace-nowrap py-3 pr-4 text-right font-bold ${
                        tx.coinAmount >= 0 ? "text-emerald-700" : "text-red-600"
                      }`}
                    >
                      {tx.coinAmount >= 0 ? `+${tx.coinAmount}` : tx.coinAmount}
                    </td>
                    <td className="py-3 pr-4 text-right font-semibold text-[#0E4D52]">
                      {tx.balanceAfter}
                    </td>
                    <td className="py-3">
                      <Badge
                        variant={
                          tx.status === "SUCCESS"
                            ? "success"
                            : tx.status === "FAILED"
                              ? "destructive"
                              : "warning"
                        }
                      >
                        {tx.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {data && data.pagination.totalPages > 1 && (
          <div className="mt-5 flex items-center justify-center gap-3">
            <Button
              variant="outline"
              size="sm"
              className="rounded-full"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <span className="text-xs text-[#0E4D52]/70">
              Page {data.pagination.page} of {data.pagination.totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              className="rounded-full"
              disabled={page >= data.pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
