import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Coins,
  CreditCard,
  Loader2,
  Map,
  Package,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import { api } from "@/lib/api";
import { TravelPackage, Trip, User } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Label, Textarea } from "@/components/ui/input";

type AdminTab = "analytics" | "packages" | "users" | "trips" | "payments";

export const AdminDashboardPage: React.FC = () => {
  const [tab, setTab] = useState<AdminTab>("analytics");
  const [showNewPkg, setShowNewPkg] = useState(false);
  const queryClient = useQueryClient();

  const [pkgForm, setPkgForm] = useState({
    title: "",
    destination: "",
    description: "",
    duration: "3 Days / 2 Nights",
    nights: 2,
    price: 9999,
    contactNumber: "+919876543210",
    imageUrl: "",
  });

  const { data: analyticsData, isLoading: loadingAnalytics } = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: async () => {
      const res = await api.get<{
        analytics: {
          totalUsers: number;
          totalTrips: number;
          totalRevenue: number;
          activePackages: number;
          totalCoinsPurchased: number;
          totalCoinsConsumed: number;
          monthlySeries: Array<{
            month: string;
            trips: number;
            revenue: number;
            users: number;
          }>;
        };
      }>("/admin/dashboard");
      return res.data.analytics;
    },
  });

  const { data: packages = [] } = useQuery({
    queryKey: ["admin-packages"],
    queryFn: async () => {
      const res = await api.get<{ packages: TravelPackage[] }>("/admin/packages");
      return res.data.packages;
    },
    enabled: tab === "packages",
  });

  const { data: users = [] } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const res = await api.get<{ users: User[] }>("/admin/users?limit=50");
      return res.data.users;
    },
    enabled: tab === "users",
  });

  const { data: trips = [] } = useQuery({
    queryKey: ["admin-trips"],
    queryFn: async () => {
      const res = await api.get<{ trips: Trip[] }>("/admin/trips?limit=50");
      return res.data.trips;
    },
    enabled: tab === "trips",
  });

  const { data: payments = [] } = useQuery({
    queryKey: ["admin-payments"],
    queryFn: async () => {
      const res = await api.get<{
        transactions: Array<{
          id: string;
          amount: number | null;
          coinAmount: number;
          type: string;
          status: string;
          createdAt: string;
          user: { name: string | null; email: string };
          coinPackage: { name: string } | null;
        }>;
      }>("/admin/payments?limit=50");
      return res.data.transactions;
    },
    enabled: tab === "payments",
  });

  const createPkgMutation = useMutation({
    mutationFn: async () => {
      await api.post("/admin/packages", {
        ...pkgForm,
        nights: Number(pkgForm.nights),
        price: Number(pkgForm.price),
        includedServices: [],
        excludedServices: [],
        isActive: true,
      });
    },
    onSuccess: () => {
      setShowNewPkg(false);
      setPkgForm({
        title: "",
        destination: "",
        description: "",
        duration: "3 Days / 2 Nights",
        nights: 2,
        price: 9999,
        contactNumber: "+919876543210",
        imageUrl: "",
      });
      queryClient.invalidateQueries({ queryKey: ["admin-packages"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
  });

  const togglePkgMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      await api.patch(`/admin/packages/${id}/status`, { isActive });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-packages"] }),
  });

  const deletePkgMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/admin/packages/${id}`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-packages"] }),
  });

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-accent">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Real-time database analytics, package management, users, trips, and payments.
          </p>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto border-b pb-2">
        {(
          [
            { id: "analytics", label: "Analytics" },
            { id: "packages", label: "Travel Packages" },
            { id: "users", label: "Users" },
            { id: "trips", label: "Trips" },
            { id: "payments", label: "Payments" },
          ] as Array<{ id: AdminTab; label: string }>
        ).map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition ${
              tab === item.id
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "analytics" && (
        <div className="space-y-6">
          {loadingAnalytics || !analyticsData ? (
            <div className="flex justify-center py-14">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Card><CardContent className="flex items-center gap-3 p-5"><Users className="h-8 w-8 text-primary" /><div><p className="text-xs text-muted-foreground">Total Users</p><p className="text-2xl font-bold">{analyticsData.totalUsers}</p></div></CardContent></Card>
                <Card><CardContent className="flex items-center gap-3 p-5"><Map className="h-8 w-8 text-blue-600" /><div><p className="text-xs text-muted-foreground">Generated Trips</p><p className="text-2xl font-bold">{analyticsData.totalTrips}</p></div></CardContent></Card>
                <Card><CardContent className="flex items-center gap-3 p-5"><CreditCard className="h-8 w-8 text-emerald-600" /><div><p className="text-xs text-muted-foreground">Total Revenue</p><p className="text-2xl font-bold">{formatCurrency(analyticsData.totalRevenue, "INR")}</p></div></CardContent></Card>
                <Card><CardContent className="flex items-center gap-3 p-5"><Package className="h-8 w-8 text-accent" /><div><p className="text-xs text-muted-foreground">Active Packages</p><p className="text-2xl font-bold">{analyticsData.activePackages}</p></div></CardContent></Card>
                <Card><CardContent className="flex items-center gap-3 p-5"><Coins className="h-8 w-8 text-amber-600" /><div><p className="text-xs text-muted-foreground">Coins Purchased</p><p className="text-2xl font-bold">{analyticsData.totalCoinsPurchased}</p></div></CardContent></Card>
                <Card><CardContent className="flex items-center gap-3 p-5"><Coins className="h-8 w-8 text-purple-600" /><div><p className="text-xs text-muted-foreground">Coins Consumed</p><p className="text-2xl font-bold">{analyticsData.totalCoinsConsumed}</p></div></CardContent></Card>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader><CardTitle>Monthly Trip Generation</CardTitle></CardHeader>
                  <CardContent className="h-[260px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analyticsData.monthlySeries}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Bar dataKey="trips" fill="#0f766e" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader><CardTitle>Monthly Revenue (INR)</CardTitle></CardHeader>
                  <CardContent className="h-[260px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analyticsData.monthlySeries}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip formatter={(v: number) => formatCurrency(v, "INR")} />
                        <Bar dataKey="revenue" fill="#ea580c" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </div>
      )}

      {tab === "packages" && (
        <div className="space-y-5">
          <div className="flex justify-end">
            <Button onClick={() => setShowNewPkg((s) => !s)}>
              <Plus className="h-4 w-4" />
              {showNewPkg ? "Cancel" : "Add Travel Package"}
            </Button>
          </div>

          {showNewPkg && (
            <Card>
              <CardHeader><CardTitle>Create Travel Package</CardTitle></CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1"><Label>Title</Label><Input value={pkgForm.title} onChange={(e) => setPkgForm({ ...pkgForm, title: e.target.value })} /></div>
                <div className="space-y-1"><Label>Destination</Label><Input value={pkgForm.destination} onChange={(e) => setPkgForm({ ...pkgForm, destination: e.target.value })} /></div>
                <div className="space-y-1"><Label>Duration</Label><Input value={pkgForm.duration} onChange={(e) => setPkgForm({ ...pkgForm, duration: e.target.value })} /></div>
                <div className="space-y-1"><Label>Nights</Label><Input type="number" value={pkgForm.nights} onChange={(e) => setPkgForm({ ...pkgForm, nights: Number(e.target.value) })} /></div>
                <div className="space-y-1"><Label>Price (INR)</Label><Input type="number" value={pkgForm.price} onChange={(e) => setPkgForm({ ...pkgForm, price: Number(e.target.value) })} /></div>
                <div className="space-y-1"><Label>Contact Number</Label><Input value={pkgForm.contactNumber} onChange={(e) => setPkgForm({ ...pkgForm, contactNumber: e.target.value })} /></div>
                <div className="space-y-1 sm:col-span-2"><Label>Cover Image URL</Label><Input value={pkgForm.imageUrl} onChange={(e) => setPkgForm({ ...pkgForm, imageUrl: e.target.value })} /></div>
                <div className="space-y-1 sm:col-span-2"><Label>Description</Label><Textarea value={pkgForm.description} onChange={(e) => setPkgForm({ ...pkgForm, description: e.target.value })} /></div>
                <div className="sm:col-span-2">
                  <Button onClick={() => createPkgMutation.mutate()} disabled={createPkgMutation.isPending}>
                    Save Package
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            {packages.map((pkg) => (
              <Card key={pkg.id}>
                <CardContent className="flex items-start justify-between gap-4 p-5">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold">{pkg.title}</h3>
                      <Badge variant={pkg.isActive ? "success" : "secondary"}>
                        {pkg.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {pkg.destination} • {pkg.duration} • {formatCurrency(pkg.price, pkg.currency)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        togglePkgMutation.mutate({ id: pkg.id, isActive: !pkg.isActive })
                      }
                    >
                      {pkg.isActive ? "Disable" : "Enable"}
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-destructive"
                      onClick={() => {
                        if (window.confirm(`Delete "${pkg.title}"?`)) {
                          deletePkgMutation.mutate(pkg.id);
                        }
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === "users" && (
        <Card>
          <CardContent className="overflow-x-auto p-5">
            <table className="w-full text-left text-sm">
              <thead className="border-b text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="pb-3 pr-4">User</th>
                  <th className="pb-3 pr-4">Role</th>
                  <th className="pb-3 pr-4">Coins</th>
                  <th className="pb-3 pr-4">Trips</th>
                  <th className="pb-3">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 pr-4">
                      <p className="font-medium">{u.name || "—"}</p>
                      <p className="text-xs text-muted-foreground">{u.email}</p>
                    </td>
                    <td className="py-3 pr-4"><Badge variant={u.role === "ADMIN" ? "accent" : "secondary"}>{u.role}</Badge></td>
                    <td className="py-3 pr-4 font-semibold">{u.coinBalance}</td>
                    <td className="py-3 pr-4">{u._count?.trips ?? 0}</td>
                    <td className="py-3 text-xs text-muted-foreground">{formatDate(u.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {tab === "trips" && (
        <Card>
          <CardContent className="overflow-x-auto p-5">
            <table className="w-full text-left text-sm">
              <thead className="border-b text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="pb-3 pr-4">Route</th>
                  <th className="pb-3 pr-4">User</th>
                  <th className="pb-3 pr-4">Duration</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {trips.map((t) => (
                  <tr key={t.id}>
                    <td className="py-3 pr-4 font-medium">{t.origin} → {t.destination}</td>
                    <td className="py-3 pr-4 text-xs text-muted-foreground">{t.user?.email}</td>
                    <td className="py-3 pr-4">{t.durationDays}d</td>
                    <td className="py-3 pr-4"><Badge variant={t.status === "COMPLETED" ? "success" : "warning"}>{t.status}</Badge></td>
                    <td className="py-3 text-xs text-muted-foreground">{formatDate(t.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {tab === "payments" && (
        <Card>
          <CardContent className="overflow-x-auto p-5">
            <table className="w-full text-left text-sm">
              <thead className="border-b text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="pb-3 pr-4">User</th>
                  <th className="pb-3 pr-4">Type</th>
                  <th className="pb-3 pr-4">Amount</th>
                  <th className="pb-3 pr-4">Coins</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 pr-4 text-xs">{p.user?.email}</td>
                    <td className="py-3 pr-4"><Badge variant="secondary">{p.type}</Badge></td>
                    <td className="py-3 pr-4">{p.amount ? formatCurrency(p.amount, "INR") : "—"}</td>
                    <td className="py-3 pr-4 font-semibold">{p.coinAmount}</td>
                    <td className="py-3 pr-4"><Badge variant={p.status === "SUCCESS" ? "success" : p.status === "FAILED" ? "destructive" : "warning"}>{p.status}</Badge></td>
                    <td className="py-3 text-xs text-muted-foreground">{formatDate(p.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
