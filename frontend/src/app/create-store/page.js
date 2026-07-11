"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import api from "@/lib/axios";

export default function CreateStorePage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    logo: "",
    primaryColor: "#000000",
    tagline: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const checkAccess = async () => {
      try {
        await api.get("/auth/me");
        const { data } = await api.get("/stores/mine");
        if (data.store) {
          router.push("/dashboard");
          return;
        }
        setChecking(false);
      } catch {
        router.push("/login");
      }
    };
    checkAccess();
  }, [router]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await api.post("/stores", form);
      router.push("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-2 px-4 py-24 text-muted-foreground">
        <Loader2 className="size-5 animate-spin" />
        <p className="text-sm">Checking your account...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Create Your Store</CardTitle>
          <CardDescription>
            Set up your store to start selling on StoreSphere
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium" htmlFor="name">
                Store Name
              </label>
              <Input
                id="name"
                name="name"
                type="text"
                placeholder="My Awesome Store"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium" htmlFor="slug">
                Slug
              </label>
              <Input
                id="slug"
                name="slug"
                type="text"
                placeholder="my-awesome-store"
                value={form.slug}
                onChange={handleChange}
                required
              />
              <p className="text-xs text-muted-foreground">
                Your store will be available at /store/{form.slug || "your-slug"}
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium" htmlFor="logo">
                Logo URL
              </label>
              <Input
                id="logo"
                name="logo"
                type="text"
                placeholder="https://example.com/logo.png"
                value={form.logo}
                onChange={handleChange}
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium" htmlFor="primaryColor">
                Primary Color
              </label>
              <Input
                id="primaryColor"
                name="primaryColor"
                type="color"
                className="h-10 w-20 p-1"
                value={form.primaryColor}
                onChange={handleChange}
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium" htmlFor="tagline">
                Tagline
              </label>
              <Input
                id="tagline"
                name="tagline"
                type="text"
                placeholder="Quality products, great prices"
                value={form.tagline}
                onChange={handleChange}
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full mt-2" disabled={loading}>
              {loading ? "Creating store..." : "Create Store"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
