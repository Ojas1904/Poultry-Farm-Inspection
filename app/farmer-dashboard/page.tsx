"use client";
import Link from "next/link";
import React, { useEffect, useState, useMemo } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";

// Dynamically import FarmMap for client-side rendering
const FarmMap = dynamic(() => import("../../components/FarmMap"), { ssr: false });

export default function FarmerDashboard() {
  const router = useRouter();

  // Get current farmer email from localStorage/session
  const farmerEmail = typeof window !== "undefined" ? localStorage.getItem("currentFarmerEmail") : "";

  // Get farm info from localStorage
  const [ farmInfo, setFarmInfo] = useState<{ farmName: string; tier: string; points: number }>({
    farmName: "",
    tier: "Silver",
    points: 200,
  });

  useEffect(() => {
    if (farmerEmail) {
      const data = localStorage.getItem(farmerEmail);
      if (data) {
        try {
          const parsed = JSON.parse(data);
          setFarmInfo({
            farmName: parsed.farmName || "",
            tier: parsed.tier || "Silver",
            points: parsed.points || 200,
          });
        } catch {}
      }
    }
  }, [farmerEmail]);

  // Sync logs from localStorage (same keys as vet dashboard)
  const [allVetVisitLogs, setAllVetVisitLogs] = useState([]);
  const [allHealthLogs, setAllHealthLogs] = useState([]);

  useEffect(() => {
    function syncLogs() {
      const visitLogs = localStorage.getItem("communityVetVisitLogs");
      setAllVetVisitLogs(visitLogs ? JSON.parse(visitLogs) : []);
      const healthLogs = localStorage.getItem("communityHealthLogs");
      setAllHealthLogs(healthLogs ? JSON.parse(healthLogs) : []);
    }
    syncLogs();
    window.addEventListener("storage", syncLogs);
    return () => window.removeEventListener("storage", syncLogs);
  }, []);

  // Location state for FarmMap
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationError, setLocationError] = useState<string>("");

  // Request location immediately after login/dashboard mount
  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => {
          setLocation(null);
          setLocationError("Location access denied. Please allow location access for farm features.");
        }
      );
    } else {
      setLocationError("Geolocation is not supported in your browser.");
    }
  }, []);

  // Risk assessment state
  const [visitors, setVisitors] = useState(0);
  const [sanitization, setSanitization] = useState("Weekly");
  const [riskPercent, setRiskPercent] = useState(0);

  // Calculate risk factor based on visitors and sanitization frequency
  useEffect(() => {
    let risk = 0;
    // More visitors = higher risk
    if (visitors >= 10) risk += 50;
    else if (visitors >= 5) risk += 30;
    else if (visitors > 0) risk += 15;

    // Sanitization frequency
    if (sanitization === "Monthly") risk += 40;
    else if (sanitization === "Weekly") risk += 20;
    else if (sanitization === "Daily") risk += 0;

    setRiskPercent(Math.min(risk, 100));
  }, [visitors, sanitization]);

  // Determine color for map highlight
  const riskColor = useMemo(() => {
    if (riskPercent >= 70) return "red";
    if (riskPercent >= 40) return "orange";
    return "green";
  }, [riskPercent]);

  // Helper components as inner functions
  function StatCard({ title, value }: { title: string; value: number | string }) {
    return (
      <div className="bg-gradient-to-br from-blue-100 via-white to-green-100 rounded-2xl p-6 shadow flex items-center justify-between border border-gray-100">
        <div>
          <div className="text-sm text-gray-500">{title}</div>
          <div className="text-2xl font-bold text-blue-700">{value}</div>
        </div>
        <div className="text-green-600 font-bold text-xl" aria-hidden>
          ▲
        </div>
      </div>
    );
  }

  function SidebarCard({ title, children }: { title: string; children: React.ReactNode }) {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
        <h4 className="font-semibold text-blue-700 mb-3">{title}</h4>
        {children}
      </div>
    );
  }

  function handleBack() {
    if (localStorage.getItem("currentVetEmail")) {
      router.push("/vet-dashboard");
    } else if (localStorage.getItem("currentFarmerEmail")) {
      router.push("/farmer-dashboard");
    } else {
      router.push("/");
    }
  }

  // State for self-reported issues
  const [reportDesc, setReportDesc] = useState("");
  const [reportImage, setReportImage] = useState<string | null>(null);
  const [reports, setReports] = useState(() => {
    const saved = localStorage.getItem("farmerReports");
    return saved ? JSON.parse(saved) : [];
  });
  const [showReports, setShowReports] = useState(false);

  // Handle report submission
  function handleReportSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!reportDesc.trim()) return;
    const newReport = {
      desc: reportDesc,
      image: reportImage,
      date: new Date().toLocaleString(),
      farmName: farmInfo.farmName || "Unknown Farm", // Add farm name here
    };
    const updatedReports = [newReport, ...reports];
    setReports(updatedReports);
    localStorage.setItem("farmerReports", JSON.stringify(updatedReports));
    setReportDesc("");
    setReportImage(null);
  }

  // Handle image upload
  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setReportImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  }

  // Example for signup logic
  function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    const email = e.target.email.value;
    const password = e.target.password.value;
    const role = "farmer";
    const farmName = e.target.farmName.value;

    localStorage.setItem(
      email,
      JSON.stringify({ password, role, farmName })
    );
    localStorage.setItem("currentFarmerEmail", email);
    // ...redirect to dashboard...
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 text-gray-900">
      {/* Header with Community and Logout buttons */}
      <header className="bg-white shadow px-4 py-4 flex items-center justify-between">
        <div>
          <div className="font-bold text-lg">{farmInfo.farmName}</div>
          <div className="text-sm text-gray-700">
            Tier: <span className="font-semibold">{farmInfo.tier}</span> | Points:{" "}
            <span className="font-semibold">{farmInfo.points}</span>
          </div>
        </div>
        <div className="flex gap-2">
          <Link href="/community">
            <button className="px-3 py-2 rounded border bg-blue-600 text-white font-semibold hover:bg-blue-800 transition">
              Community
            </button>
          </Link>
          <Link href="/">
            <button className="px-3 py-2 rounded border">Logout</button>
          </Link>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Show location error if any */}
        {locationError && (
          <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-center font-semibold">
            {locationError}
          </div>
        )}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Left column: Key cards and map */}
          <div className="space-y-10 lg:col-span-2">
            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <StatCard title="Poultry" value={350} />
              <StatCard title="Feed (kg)" value={1200} />
              <StatCard title="Biosecurity Tier" value={farmInfo.tier} />
            </div>

            {/* Risk Assessment */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
              <h3 className="font-semibold mb-4 text-blue-700 text-lg">Risk Assessment</h3>
              <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
                <div>
                  <label className="block text-sm font-medium">Recent Visitors</label>
                  <input
                    type="number"
                    className="border rounded p-2 w-full"
                    placeholder="Number of visitors this week"
                    value={visitors}
                    onChange={(e) => setVisitors(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium">Sanitization Frequency</label>
                  <select
                    className="border rounded p-2 w-full"
                    value={sanitization}
                    onChange={(e) => setSanitization(e.target.value)}
                  >
                    <option>Daily</option>
                    <option>Weekly</option>
                    <option>Monthly</option>
                  </select>
                </div>
                <div className="mt-2">
                  <span className="font-bold">Risk Percentage: </span>
                  <span
                    className={`font-bold ${
                      riskColor === "red"
                        ? "text-red-600"
                        : riskColor === "orange"
                        ? "text-orange-500"
                        : "text-green-600"
                    }`}
                  >
                    {riskPercent}%
                  </span>
                </div>
              </form>
            </div>

            {/* Farm Map & Geofencing */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
              <h3 className="font-semibold mb-4 text-blue-700 text-lg">Farm Map & Geofencing</h3>
              <p className="text-sm text-gray-600 mb-2">
                {location
                  ? "Your farm location detected. Zooming to your area."
                  : "Location not given. Showing India as a whole."}
              </p>
              <FarmMap location={location} riskColor={riskColor} zoom={location ? 13 : 5} />
            </div>

            {/* Report section */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100" id="report-section">
              <h3 className="font-semibold mb-4 text-red-700 text-lg">Report an Issue / Self-report</h3>
              <form className="space-y-4" onSubmit={handleReportSubmit}>
                <div>
                  <label className="block text-sm font-medium">Issue Description</label>
                  <textarea
                    className="border rounded p-2 w-full"
                    rows={3}
                    placeholder="Describe your issue..."
                    value={reportDesc}
                    onChange={(e) => setReportDesc(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium">Upload image (optional)</label>
                  <input type="file" accept="image/*" onChange={handleImageUpload} />
                  {reportImage && (
                    <img src={reportImage} alt="Report" className="mt-2 max-h-32 rounded" />
                  )}
                </div>
                <div className="flex gap-2 mt-2">
                  <button
                    type="submit"
                    className="bg-red-600 text-white px-4 py-2 rounded"
                    disabled={!farmInfo.farmName}
                  >
                    Submit Report
                  </button>
                  <button
                    type="button"
                    className="bg-blue-600 text-white px-4 py-2 rounded"
                    onClick={() => setShowReports(!showReports)}
                  >
                    {showReports ? "Hide Reports" : "View Reports"}
                  </button>
                </div>
              </form>
              {/* Show reports when toggled */}
              {showReports && (
                <div className="mt-6">
                  <h4 className="font-semibold mb-2 text-blue-700">Submitted Reports</h4>
                  {reports.length === 0 && (
                    <div className="text-gray-500 text-center">No reports submitted yet.</div>
                  )}
                  <div className="space-y-4">
                    {reports.map((report, idx) => (
                      <div key={idx} className="bg-blue-50 rounded shadow p-4 border">
                        <div className="text-gray-800">{report.desc}</div>
                        {report.image && (
                          <img src={report.image} alt="Report" className="mt-2 max-h-32 rounded" />
                        )}
                        <div className="text-xs text-gray-500 mt-2">
                          <span className="font-bold">{report.farmName}</span> | {report.date}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
        <section className="space-y-10 mt-10">
          {/* Vet Visit Logs (read-only) */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <h3 className="font-semibold mb-4 text-blue-700 text-lg">Vet Visit Logs (Read Only)</h3>
            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-blue-50">
                    <th className="p-2 text-left">Vet</th>
                    <th className="p-2 text-left">Farm</th>
                    <th className="p-2 text-left">Date</th>
                    <th className="p-2 text-left">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {allVetVisitLogs.map((log, idx) => (
                    <tr key={idx} className="border-t">
                      <td className="p-2">
                        {
                          (() => {
                            // Fetch vet's name from localStorage using their email (log.vet)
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
                      <td className="p-2">
                        {
                          (() => {
                            const farmer = localStorage.getItem(log.farm);
                            if (farmer) {
                              try {
                                const data = JSON.parse(farmer);
                                return data.farmName || log.farm;
                              } catch {
                                return log.farm;
                              }
                            }
                            return log.farm;
                          })()
                        }
                      </td>
                      <td className="p-2">{log.date}</td>
                      <td className="p-2">{log.notes}</td>
                    </tr>
                  ))}
                  {allVetVisitLogs.length === 0 && (
                    <tr>
                      <td colSpan={4} className="p-2 text-center text-gray-500">No vet logs available.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
          {/* Poultry Health Logs (read-only) */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <h3 className="font-semibold mb-4 text-green-700 text-lg">Poultry Health Logs (Read Only)</h3>
            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-green-50">
                    <th className="p-2 text-left">Vet</th>
                    <th className="p-2 text-left">Date</th>
                    <th className="p-2 text-left">Issue</th>
                    <th className="p-2 text-left">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {allHealthLogs.map((log, idx) => (
                    <tr key={idx} className="border-t">
                      <td className="p-2">
                        {
                          (() => {
                            // Fetch vet's name from localStorage using their email (log.vet)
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
                      <td className="p-2">{log.date}</td>
                      <td className="p-2">{log.issue}</td>
                      <td className="p-2">{log.action}</td>
                    </tr>
                  ))}
                  {allHealthLogs.length === 0 && (
                    <tr>
                      <td colSpan={4} className="p-2 text-center text-gray-500">No health logs available.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
        <footer className="mt-12 text-center text-xs text-gray-500">
          © 2025 Biosecure Farms — farmer dashboard prototype
        </footer>
      </main>
    </div>
  );
}

// In another part of your code, where you handle farmer registration/login:
const email = "farmer@example.com"; // Get this from your form/input
const password = "securepassword"; // Get this from your form/input
const role = "farmer"; // or "admin", based on your logic
const farmName = "Sunrise Farms"; // Get this from your form/input

// Save to localStorage
localStorage.setItem(
  email,
  JSON.stringify({ password, role, farmName })
);
localStorage.setItem("currentFarmerEmail", email); // for session