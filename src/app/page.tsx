import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import {
  MapPin,
  FolderOpen,
  Search,
  Tag,
  Map,
  Sparkles,
  ArrowRight,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default async function LandingPage() {
  const { userId } = await auth();

  // If user is logged in, redirect to dashboard
  if (userId) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-slate-50">
      {/* Navigation */}
      <nav className="fixed top-0 z-50 w-full border-b border-slate-200 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900">
              <MapPin className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold text-slate-900">Listomania</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/sign-in">
              <Button variant="ghost" className="text-slate-600">
                Sign in
              </Button>
            </Link>
            <Link href="/sign-up">
              <Button className="bg-slate-900 text-white hover:bg-slate-800">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="px-4 pt-32 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-sm text-slate-600">
            <Sparkles className="h-4 w-4" />
            AI-powered place organization
          </div>
          <h1 className="text-5xl font-bold tracking-tight text-slate-900 sm:text-6xl lg:text-7xl">
            Your places,{" "}
            <span className="bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">
              beautifully organized
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-600 sm:text-xl">
            Import your saved places from Google Maps, organize them into
            folders, tag them with AI, and visualize everything on beautiful
            maps.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/sign-up">
              <Button
                size="lg"
                className="h-12 gap-2 bg-slate-900 px-8 text-white hover:bg-slate-800"
              >
                Start organizing
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Button
              size="lg"
              variant="outline"
              className="h-12 gap-2 border-slate-300 px-8"
            >
              <Upload className="h-4 w-4" />
              Import from Google Takeout
            </Button>
          </div>
        </div>

        {/* App Preview */}
        <div className="mx-auto mt-16 max-w-6xl">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex h-10 items-center gap-2 border-b border-slate-200 bg-slate-50 px-4">
              <div className="h-3 w-3 rounded-full bg-red-400" />
              <div className="h-3 w-3 rounded-full bg-yellow-400" />
              <div className="h-3 w-3 rounded-full bg-green-400" />
            </div>
            <div className="flex h-[500px]">
              {/* Sidebar Preview */}
              <div className="w-64 border-r border-slate-200 bg-slate-50 p-4">
                <div className="mb-4 h-10 rounded-lg bg-slate-200" />
                <div className="space-y-2">
                  {["London", "Berlin", "Tokyo", "New York"].map((city) => (
                    <div
                      key={city}
                      className="flex items-center gap-3 rounded-lg px-3 py-2 text-slate-600"
                    >
                      <FolderOpen className="h-4 w-4" />
                      <span className="text-sm">{city}</span>
                      <span className="ml-auto text-xs text-slate-400">24</span>
                    </div>
                  ))}
                </div>
              </div>
              {/* Main Content Preview */}
              <div className="flex-1 p-6">
                <div className="mb-6 flex items-center gap-4">
                  <div className="h-10 flex-1 rounded-lg bg-slate-100" />
                  <div className="flex gap-2">
                    <div className="h-10 w-10 rounded-lg bg-slate-100" />
                    <div className="h-10 w-10 rounded-lg bg-slate-100" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div
                      key={i}
                      className="h-32 rounded-xl bg-gradient-to-br from-slate-100 to-slate-50 p-4"
                    >
                      <div className="mb-2 h-4 w-3/4 rounded bg-slate-200" />
                      <div className="h-3 w-1/2 rounded bg-slate-200" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
              Everything you need to manage your places
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
              Powerful features designed for travelers, foodies, and anyone who
              loves discovering new places.
            </p>
          </div>

          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Upload,
                title: "Easy Import",
                description:
                  "Import your Google Takeout exports with a simple drag and drop. Each CSV becomes a folder.",
              },
              {
                icon: FolderOpen,
                title: "Smart Organization",
                description:
                  "Organize places into nested folders. Move, rename, and restructure anytime.",
              },
              {
                icon: Tag,
                title: "AI Tagging",
                description:
                  "Let AI automatically categorize your places with smart tags and emojis.",
              },
              {
                icon: Search,
                title: "Instant Search",
                description:
                  "Find any place instantly with powerful full-text search across all your folders.",
              },
              {
                icon: Map,
                title: "Beautiful Maps",
                description:
                  "Visualize your places on interactive maps with clustering and filters.",
              },
              {
                icon: MapPin,
                title: "Google Maps Link",
                description:
                  "One click to open any place in Google Maps for directions and details.",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 transition-shadow hover:shadow-lg"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100">
                  <feature.icon className="h-6 w-6 text-slate-700" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">
                  {feature.title}
                </h3>
                <p className="mt-2 text-slate-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl rounded-3xl bg-slate-900 px-8 py-16 text-center">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Ready to organize your places?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-slate-300">
            Join thousands of travelers who use Listomania to keep their
            favorite places organized and accessible.
          </p>
          <Link href="/sign-up">
            <Button
              size="lg"
              className="mt-8 h-12 gap-2 bg-white px-8 text-slate-900 hover:bg-slate-100"
            >
              Get started for free
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900">
              <MapPin className="h-4 w-4 text-white" />
            </div>
            <span className="font-semibold text-slate-900">Listomania</span>
          </div>
          <p className="text-sm text-slate-500">
            © {new Date().getFullYear()} Listomania. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
