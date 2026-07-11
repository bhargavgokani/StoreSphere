import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t mt-auto">
      <div className="mx-auto max-w-6xl px-4 py-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
        <p suppressHydrationWarning>
          &copy; {new Date().getFullYear()} StoreSphere. All rights reserved.
        </p>
        <div className="flex gap-6">
          <Link href="/register" className="hover:text-foreground transition-colors">
            Get Started
          </Link>
          <Link href="/login" className="hover:text-foreground transition-colors">
            Login
          </Link>
          <Link href="/admin/login" className="hover:text-foreground transition-colors">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
