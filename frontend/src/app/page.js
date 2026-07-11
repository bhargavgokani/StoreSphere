import Link from "next/link";
import { Store, Package, CreditCard, UserPlus, PencilRuler, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const features = [
  {
    icon: Store,
    title: "Your own storefront",
    description:
      "Get a branded, ready-to-share store page at your own custom URL in seconds.",
  },
  {
    icon: Package,
    title: "Simple product management",
    description:
      "Add, edit, and organize products from one dashboard — no clutter, no complexity.",
  },
  {
    icon: CreditCard,
    title: "Orders in one place",
    description:
      "Track every order and see your revenue at a glance as customers check out.",
  },
];

const steps = [
  {
    icon: UserPlus,
    title: "Create your account",
    description: "Sign up in under a minute — just a name, email, and password.",
  },
  {
    icon: PencilRuler,
    title: "Set up your store",
    description: "Pick a store name and URL, then add the products you want to sell.",
  },
  {
    icon: Rocket,
    title: "Share and start selling",
    description: "Send customers to your store link and watch orders come in.",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col">
      <section className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-20 text-center sm:py-28">
        <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
          Launch your online store with StoreSphere
        </h1>
        <p className="max-w-xl text-lg text-muted-foreground">
          Create a store, add your products, and start selling online in minutes.
          No coding required.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button size="lg" render={<Link href="/register" />}>
            Get Started
          </Button>
          <Button size="lg" variant="outline" render={<Link href="/login" />}>
            Login
          </Button>
        </div>
      </section>

      <section className="border-t bg-muted/30 px-4 py-16 sm:py-20">
        <div className="mx-auto flex max-w-6xl flex-col gap-10">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Everything you need to sell online
            </h2>
            <p className="mt-2 text-muted-foreground">
              A focused toolset to get your store live without the busywork.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {features.map(({ icon: Icon, title, description }) => (
              <Card key={title} className="h-full">
                <CardContent className="flex flex-col items-start gap-3">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="font-semibold">{title}</h3>
                  <p className="text-sm text-muted-foreground">{description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-16 sm:py-20">
        <div className="mx-auto flex max-w-6xl flex-col gap-10">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              How it works
            </h2>
            <p className="mt-2 text-muted-foreground">
              Three steps between you and your first sale.
            </p>
          </div>
          <div className="grid gap-8 sm:grid-cols-3">
            {steps.map(({ icon: Icon, title, description }, index) => (
              <div key={title} className="flex flex-col items-center gap-3 text-center">
                <div className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Icon className="size-5" />
                </div>
                <h3 className="font-semibold">
                  {index + 1}. {title}
                </h3>
                <p className="text-sm text-muted-foreground">{description}</p>
              </div>
            ))}
          </div>
          <div className="mx-auto">
            <Button size="lg" render={<Link href="/register" />}>
              Create your store
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
