"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import api from "@/lib/axios";

export default function DashboardPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [user, setUser] = useState(null);
  const [store, setStore] = useState(null);
  const [stats, setStats] = useState({ totalProducts: 0, totalOrders: 0, totalRevenue: 0 });

  useEffect(() => {
    const checkAccess = async () => {
      try {
        const { data: meData } = await api.get("/auth/me");
        const { data: storeData } = await api.get("/stores/mine");

        if (!storeData.store) {
          router.push("/create-store");
          return;
        }

        const { data: statsData } = await api.get("/dashboard/stats");

        setUser(meData.user);
        setStore(storeData.store);
        setStats(statsData);
        setChecking(false);
      } catch {
        router.push("/login");
      }
    };
    checkAccess();
  }, [router]);

  if (checking) {
    return (
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-4 py-24 text-muted-foreground">
        <Loader2 className="size-5 animate-spin" />
        <p className="text-sm">Loading your dashboard...</p>
      </div>
    );
  }

  const statCards = [
    { label: "Total Products", value: stats.totalProducts },
    { label: "Total Orders", value: stats.totalOrders },
    { label: "Total Revenue", value: `$${stats.totalRevenue.toFixed(2)}` },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold">Welcome back, {user?.name}</h1>
          <p className="text-muted-foreground mt-1">
            Here&apos;s an overview of {store?.name}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" render={<Link href={`/store/${store?.slug}`} target="_blank" />}>
            View Store
          </Button>
          <Button variant="outline" render={<Link href="/dashboard/orders" />}>
            View Orders
          </Button>
          <Button render={<Link href="/dashboard/products" />}>Manage Products</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
    </div>
  );
}
