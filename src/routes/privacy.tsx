import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";

const DESCRIPTION = "What Pulse keeps on your device and what it never collects.";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy policy — Pulse" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Privacy policy — Pulse" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PrivacyPage,
});

const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: "No account, no sign-up",
    body: [
      "Pulse has no accounts. We never ask for your name, email address, phone number, weight, health details or payment details.",
    ],
  },
  {
    title: "Your progress stays on your device",
    body: [
      "Your finished workouts, streak, minutes, estimated calories and your home or gym choice are saved only in this browser on your device. They are never sent to us or anyone else.",
      "Clearing your browser data or removing the app deletes this progress. It cannot be recovered, because no copy exists anywhere else.",
    ],
  },
  {
    title: "Visit statistics",
    body: [
      "The website records basic visit information, such as which pages are opened and which buttons are tapped, to understand how Pulse is used. This is not linked to your workouts or progress.",
    ],
  },
  {
    title: "Offline use and updates",
    body: [
      "Pulse saves its own pages and photos on your device so it opens without internet. When you are online it checks for a newer version and updates itself. Videos and music load from Pulse's own address when you play them.",
    ],
  },
  {
    title: "Not medical advice",
    body: [
      "Workouts and calorie numbers are general guidance and estimates. Talk to a doctor before starting a new exercise routine if you have a health condition.",
    ],
  },
  {
    title: "Changes",
    body: ["If this policy changes, the new version will appear on this page with a new date."],
  },
];

function PrivacyPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 pt-6 pb-safe-nav">
      <Link to="/" className="inline-flex items-center gap-1 text-sm font-bold text-primary">
        <ChevronLeft className="size-4" aria-hidden />
        Back to today
      </Link>
      <h1 className="display mt-4 text-6xl">Privacy policy</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated 19 December 2026</p>

      <div className="mt-6 space-y-4">
        {SECTIONS.map((section) => (
          <section key={section.title} className="rounded-3xl border border-border bg-surface p-5">
            <h2 className="display text-2xl">{section.title}</h2>
            {section.body.map((text) => (
              <p key={text} className="mt-2 text-sm text-muted-foreground">
                {text}
              </p>
            ))}
          </section>
        ))}
      </div>
    </main>
  );
}
