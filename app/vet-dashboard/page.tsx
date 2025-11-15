"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import React, { useState, useEffect } from "react";

const FarmMap = dynamic(() => import("../../components/FarmMap"), { ssr: false });

function getVetEmail() {
  return localStorage.getItem("currentVetEmail") || "";
}

export default function VetDashboard() {
  const router = useRouter();
  const vetEmail = getVetEmail();

  // Get vet name from localStorage
  const [vetName, setVetName] = useState("");
  useEffect(() => {
    if (vetEmail) {
      const vetData = localStorage.getItem(vetEmail);
      if (vetData) {
        try {
          const parsed = JSON.parse(vetData);
          setVetName(parsed.vetName || "");
        } catch {}
      }
    }
  }, [vetEmail]);

  // Use single localStorage keys for logs (like community posts)
  const [visitLogs, setVisitLogs] = useState(() => {
    const saved = localStorage.getItem("communityVetVisitLogs");
    return saved ? JSON.parse(saved) : [];
  });

  const [healthLogs, setHealthLogs] = useState(() => {
    const saved = localStorage.getItem("communityHealthLogs");
    return saved ? JSON.parse(saved) : [];
  });

  const [farmLocation, setFarmLocation] = useState<{ lat: number; lng: number } | null>(null);

  // Save logs to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("communityVetVisitLogs", JSON.stringify(visitLogs));
  }, [visitLogs]);

  useEffect(() => {
    localStorage.setItem("communityHealthLogs", JSON.stringify(healthLogs));
  }, [healthLogs]);

  useEffect(() => {
    function syncLogs() {
      const savedVisitLogs = localStorage.getItem("communityVetVisitLogs");
      const savedHealthLogs = localStorage.getItem("communityHealthLogs");
      if (savedVisitLogs) setVisitLogs(JSON.parse(savedVisitLogs));
      if (savedHealthLogs) setHealthLogs(JSON.parse(savedHealthLogs));
    }
    syncLogs();
    window.addEventListener("storage", syncLogs);
    return () => window.removeEventListener("storage", syncLogs);
  }, []);

  function handleAddVisit(e: React.FormEvent) {
    e.preventDefault();
    const farm = (e.target as any).farm.value;
    const date = (e.target as any).date.value;
    const notes = (e.target as any).notes.value;
    const newLog = { farm, date, notes, vet: vetEmail };
    const updatedLogs = [newLog, ...visitLogs];
    setVisitLogs(updatedLogs);
    localStorage.setItem("communityVetVisitLogs", JSON.stringify(updatedLogs));
    window.dispatchEvent(new Event("storage")); // Notify other tabs
    (e.target as any).reset();
  }

  function handleAddHealth(e: React.FormEvent) {
    e.preventDefault();
    const date = (e.target as any).date.value;
    const issue = (e.target as any).issue.value;
    const action = (e.target as any).action.value;
    const newLog = { date, issue, action, vet: vetEmail };
    const updatedLogs = [newLog, ...healthLogs];
    setHealthLogs(updatedLogs);
    localStorage.setItem("communityHealthLogs", JSON.stringify(updatedLogs));
    window.dispatchEvent(new Event("storage")); // Notify other tabs
    (e.target as any).reset();
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 text-gray-900">
      {/* Header with buttons */}
      <header className="bg-white shadow px-4 py-4 flex items-center justify-between">
        <div>
          <div className="font-bold text-lg">Vet Dashboard</div>
          <div className="text-sm text-gray-700 font-semibold">Name: {vetName}</div>
        </div>
        <div className="flex gap-2">
          <Link href="/community">
            <button className="px-3 py-2 rounded border bg-blue-600 text-white font-semibold hover:bg-blue-800 transition">
              Community
            </button>
          </Link>
          <button
            className="px-3 py-2 rounded border"
            onClick={() => router.push("http://localhost:3000")}
          >
            Logout
          </button>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Left column: Visit log and health log */}
          <div className="space-y-10 lg:col-span-2">
            {/* Alerts */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
              <h3 className="font-semibold mb-4 text-red-700 text-lg">Alerts</h3>
              <ul className="list-disc pl-5 text-sm text-red-700">
                <li>Avian flu alert in nearby district</li>
                <li>Heavy rainfall expected this week</li>
              </ul>
            </div>

            {/* Visit Log */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100" id="vet-log-section">
              <h3 className="font-semibold mb-4 text-blue-700 text-lg">Vet Visit Log</h3>
              <form onSubmit={handleAddVisit} className="grid md:grid-cols-6 gap-3 mb-4">
                <input name="farm" type="text" placeholder="Farm Name" className="border rounded p-2 md:col-span-2" required />
                <input name="date" type="date" className="border rounded p-2 md:col-span-2" required />
                <input name="notes" type="text" placeholder="Notes" className="border rounded p-2 md:col-span-2" required />
                <button
                  type="submit"
                  className="bg-blue-700 text-white px-4 py-2 rounded font-semibold hover:bg-blue-900 transition md:col-span-6"
                  style={{ marginTop: "8px" }}
                >
                  Submit
                </button>
              </form>

              {/* Visit Log Table */}
              <div className="overflow-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-blue-50">
                      <th className="p-2 text-left">Farm</th>
                      <th className="p-2 text-left">Date</th>
                      <th className="p-2 text-left">Notes</th>
                      <th className="p-2 text-left">Vet</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visitLogs.map((log, idx) => (
                      <tr key={idx} className="border-t">
                        <td className="p-2">{log.farm}</td>
                        <td className="p-2">{log.date}</td>
                        <td className="p-2">{log.notes}</td>
                        <td className="p-2">
                          {
                            (() => {
                              const vetData = localStorage.getItem(log.vet);
                              if (vetData) {
                                try {
                                  const parsed = JSON.parse(vetData);
                                  return parsed.vetName || log.vet;
                                } catch {
                                  return log.vet;
                                }
                              }
                              return log.vet;
                            })()
                          }
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Poultry Health Log */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100" id="poultry-log-section">
              <h3 className="font-semibold mb-4 text-blue-700 text-lg">Poultry Health Log</h3>
              <form onSubmit={handleAddHealth} className="grid md:grid-cols-6 gap-3 mb-4">
                <input name="date" type="date" className="border rounded p-2 md:col-span-2" required />
                <input name="issue" type="text" placeholder="Health Issue" className="border rounded p-2 md:col-span-2" required />
                <input name="action" type="text" placeholder="Action Taken" className="border rounded p-2 md:col-span-2" required />
                <button
                  type="submit"
                  className="bg-green-700 text-white px-4 py-2 rounded font-semibold hover:bg-green-900 transition md:col-span-6"
                  style={{ marginTop: "8px" }}
                >
                  Submit
                </button>
              </form>
              <div className="overflow-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-green-50">
                      <th className="p-2 text-left">Date</th>
                      <th className="p-2 text-left">Issue</th>
                      <th className="p-2 text-left">Action</th>
                      <th className="p-2 text-left">Vet</th>
                    </tr>
                  </thead>
                  <tbody>
                    {healthLogs.map((log, idx) => (
                      <tr key={idx} className="border-t">
                        <td className="p-2">{log.date}</td>
                        <td className="p-2">{log.issue}</td>
                        <td className="p-2">{log.action}</td>
                        <td className="p-2">
                          {
                            (() => {
                              const vetData = localStorage.getItem(log.vet);
                              if (vetData) {
                                try {
                                  const parsed = JSON.parse(vetData);
                                  return parsed.vetName || log.vet;
                                } catch {
                                  return log.vet;
                                }
                              }
                              return log.vet;
                            })()
                          }
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right column: Farm Map */}
          {/* <aside className="space-y-10">
            <SidebarCard title="Farm Location">
              <p className="text-sm text-gray-600 mb-2">
                Add or view farm location for your visits.
              </p>
              <FarmMap location={farmLocation} />
            </SidebarCard>
          </aside> */}
        </section>
        <footer className="mt-12 text-center text-xs text-gray-500">
          © 2025 Biosecure Farms — vet dashboard prototype
        </footer>
      </main>
    </div>
  );
}

// ----------------- Small reusable components -----------------
function SidebarCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
      <h4 className="font-semibold text-blue-700 mb-3">{title}</h4>
      {children}
    </div>
  );
}

// ----------------- Login function (to be called on login form submit) -----------------
export function handleLogin(e: React.FormEvent) {
  e.preventDefault();
  const email = (e.target as any).email.value;
  localStorage.setItem("currentVetEmail", email); // Set this on successful login
  // ...redirect to dashboard...
}