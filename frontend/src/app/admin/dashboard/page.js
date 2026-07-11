"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import api from "@/lib/axios";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [stats, setStats] = useState({
    totalStores: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
  });
  const [stores, setStores] = useState([]);
  const [orders, setOrders] = useState([]);
  const [storeFilter, setStoreFilter] = useState("all");

  async function loadData() {
    const [statsRes, storesRes, ordersRes] = await Promise.all([
      api.get("/admin/stats"),
      api.get("/admin/stores"),
      api.get("/admin/orders"),
    ]);
    setStats(statsRes.data);
    setStores(storesRes.data.stores);
    setOrders(ordersRes.data.orders);
  }

  useEffect(() => {
    const checkAccess = async () => {
      try {
        await api.get("/admin/me");
        await loadData();
        setChecking(false);
      } catch {
        router.push("/admin/login");
      }
    };
    checkAccess();
  }, [router]);

  const handleLogout = async () => {
    await api.post("/admin/logout");
    router.push("/admin/login");
  };

  const filteredOrders = useMemo(() => {
    if (storeFilter === "all") return orders;
    return orders.filter((order) => order.storeId?._id === storeFilter);
  }, [orders, storeFilter]);

  if (checking) {
    return (
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-4 py-24 text-muted-foreground">
        <Loader2 className="size-5 animate-spin" />
        <p className="text-sm">Loading...</p>
      </div>
    );
  }

  const statCards = [
    { label: "Total Stores", value: stats.totalStores },
    { label: "Total Products", value: stats.totalProducts },
    { label: "Total Orders", value: stats.totalOrders },
    { label: "Total Revenue", value: `$${stats.totalRevenue.toFixed(2)}` },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground mt-1">Overview of all stores on StoreSphere</p>
        </div>
        <Button variant="outline" onClick={handleLogout} className="sm:self-start">
          Logout
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {statCards.map((stat) => (
          <Card key={stat.label}>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mb-10">
        <h2 className="text-xl font-semibold mb-4">Stores</h2>
        {stores.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-16 border rounded-lg text-muted-foreground">
            No stores yet
          </div>
        ) : (
          <div className="border rounded-lg overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Store Name</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Products</TableHead>
                  <TableHead>Orders</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stores.map((store) => (
                  <TableRow key={store._id}>
                    <TableCell className="font-medium">{store.name}</TableCell>
                    <TableCell>
                      {store.owner?.name} ({store.owner?.email})
                    </TableCell>
                    <TableCell>{store.productsCount}</TableCell>
                    <TableCell>{store.ordersCount}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      <div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
          <h2 className="text-xl font-semibold">Orders</h2>
          <Select value={storeFilter} onValueChange={setStoreFilter}>
            <SelectTrigger className="sm:w-56">
              <SelectValue placeholder="All stores">
                {(value) =>
                  value === "all" || !value
                    ? "All stores"
                    : stores.find((store) => store._id === value)?.name ?? "All stores"
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All stores</SelectItem>
              {stores.map((store) => (
                <SelectItem key={store._id} value={store._id}>
                  {store.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {filteredOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-16 border rounded-lg text-muted-foreground">
            No orders yet
          </div>
        ) : (
          <div className="border rounded-lg overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Store</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order) => (
                  <TableRow key={order._id}>
                    <TableCell className="font-medium">{order.storeId?.name}</TableCell>
                    <TableCell>{order.customerName}</TableCell>
                    <TableCell>${order.total.toFixed(2)}</TableCell>
                    <TableCell>{new Date(order.createdAt).toLocaleString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
}
