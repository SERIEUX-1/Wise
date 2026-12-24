"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { db } from "@/lib/db";
import { uuid } from "@/lib/sync";
import { Shell } from "@/components/Shell";
import { useWise } from "@/components/WiseProvider";

export default function Onboarding() {
  const { tr, user } = useWise();
  const router = useRouter();
  const [mandate, setMandate] = useState("Rural last-mile early childhood access.");
  const [stakeholders, setStakeholders] = useState("village councils, caregivers, district education office");
  const [impediments, setImpediments] = useState("flooded roads, funding gaps, paper-only records");

  async function save() {
    const profile = {
      mandate,
      stakeholders: stakeholders.split(",").map((s) => s.trim()).filter(Boolean),
      impediments: impediments.split(",").map((s) => s.trim()).filter(Boolean),
      regions: [],
      updatedAt: new Date().toISOString(),
    };
    await db.mission.put({ id: 1, ...profile });
    if (user?.access) {
      try {
        await api("/api/mission/profile/", { method: "PUT", body: JSON.stringify(profile) }, user.access);
      } catch {
        await db.queue.add({
          clientId: uuid(),
          entity: "mission",
          payload: profile,
          clientUpdatedAt: profile.updatedAt,
        });
      }
    }
    router.push("/placement");
  }

  return (
    <Shell>
      <div className="max-w-xl space-y-4">
        <h1 className="font-display text-4xl">{tr("mission")}</h1>
        <label className="block text-sm text-gold">{tr("mandate")}</label>
        <textarea className="w-full bg-dusk rounded-2xl p-4 min-h-28" value={mandate} onChange={(e) => setMandate(e.target.value)} />
        <label className="block text-sm text-gold">{tr("stakeholders")}</label>
        <input className="w-full bg-dusk rounded-xl px-4 py-3" value={stakeholders} onChange={(e) => setStakeholders(e.target.value)} />
        <label className="block text-sm text-gold">{tr("impediments")}</label>
        <input className="w-full bg-dusk rounded-xl px-4 py-3" value={impediments} onChange={(e) => setImpediments(e.target.value)} />
        <button onClick={save} className="bg-gold text-ink rounded-xl px-6 py-3 font-medium">
          {tr("continue")}
        </button>
      </div>
    </Shell>
  );
}
