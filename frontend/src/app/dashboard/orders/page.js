"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import api from "@/lib/axios";

export default function OwnerOrdersPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  async function fetchOrders() {
    setLoading(true);
    setLoadError("");
    try {
      const { data } = await api.get("/orders");
      setOrders(data.orders);
    } catch {
      setLoadError("Couldn't load orders. Please refresh the page.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const checkAccess = async () => {
      try {
        await api.get("/auth/me");
        const { data: storeData } = await api.get("/stores/mine");
        if (!storeData.store) {
          router.push("/create-store");
          return;
        }
        setChecking(false);
        fetchOrders();
      } catch {
        router.push("/login");
      }
    };
    checkAccess();
  }, [router]);

  const formatItems = (items) =>
    items.map((item) => `${item.name} x${item.quantity}`).join(", ");

  if (checking) {
    return (
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-4 py-24 text-muted-foreground">
        <Loader2 className="size-5 animate-spin" />
        <p className="text-sm">Loading...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Orders</h1>
        <p className="text-muted-foreground mt-1">Orders placed on your store</p>
      </div>

      {loadError && (
        <p className="mb-4 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {loadError}
        </p>
      )}

      {loading ? (
        <div className="flex flex-col items-center gap-2 py-20 text-muted-foreground">
          <Loader2 className="size-5 animate-spin" />
          <p className="text-sm">Loading orders...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center py-20 border rounded-lg">
          <p className="text-muted-foreground">No orders yet</p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => (
                  <TableRow key={order._id}>
                    <TableCell className="font-medium">{order.customerName}</TableCell>
                    <TableCell>{order.customerEmail}</TableCell>
                    <TableCell className="max-w-xs truncate">{formatItems(order.items)}</TableCell>
                    <TableCell>${order.total.toFixed(2)}</TableCell>
                    <TableCell>{new Date(order.createdAt).toLocaleString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile cards */}
          <div className="grid grid-cols-1 gap-4 md:hidden">
            {orders.map((order) => (
              <Card key={order._id}>
                <CardContent className="pt-6 flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <p className="font-medium">{order.customerName}</p>
                    <span className="font-semibold">${order.total.toFixed(2)}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{order.customerEmail}</p>
                  <p className="text-sm">{formatItems(order.items)}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
