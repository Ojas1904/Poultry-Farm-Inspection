"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("farmer");
  const [farmName, setFarmName] = useState("");
  const [vetName, setVetName] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const router = useRouter();

  function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (role === "farmer" && !farmName.trim()) {
      setError("Please enter your farm name.");
      return;
    }
    if (role === "vet" && !vetName.trim()) {
      setError("Please enter your name.");
      return;
    }
    // Store user data locally
    if (role === "farmer") {
      localStorage.setItem(
        email,
        JSON.stringify({ password, role, farmName })
      );
      localStorage.setItem("currentFarmerEmail", email);
    } else {
      localStorage.setItem(
        email,
        JSON.stringify({ password, role, vetName })
      );
      localStorage.setItem("currentVetEmail", email);
    }
    setSuccess("Signup successful! You can now login.");
    setTimeout(() => router.push("/"), 2000);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-900 via-blue-700 to-blue-900">
      <form
        onSubmit={handleSignup}
        className="bg-white rounded-xl shadow-lg p-8 w-full max-w-md space-y-6"
      >
        <h2 className="text-2xl font-bold text-center mb-4 text-green-900">Sign Up</h2>
        <div className="flex justify-center gap-4 mb-4">
          <button
            type="button"
            className={`px-4 py-2 rounded font-bold text-black ${role === "farmer" ? "bg-blue-900 text-white" : "bg-gray-100"}`}
            onClick={() => setRole("farmer")}
          >
            Farmer
          </button>
          <button
            type="button"
            className={`px-4 py-2 rounded font-bold text-black ${role === "vet" ? "bg-green-900 text-white" : "bg-gray-100"}`}
            onClick={() => setRole("vet")}
          >
            Vet
          </button>
        </div>
        <input
          type="email"
          placeholder="Email"
          className="w-full border border-green-900 rounded p-2 bg-green-50 text-green-900 placeholder-green-700"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          className="w-full border border-green-900 rounded p-2 bg-green-50 text-green-900 placeholder-green-700"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />
        {role === "farmer" && (
          <input
            type="text"
            placeholder="Farm Name"
            className="w-full border border-green-900 rounded p-2 bg-green-50 text-green-900 placeholder-green-700"
            value={farmName}
            onChange={e => setFarmName(e.target.value)}
            required
          />
        )}
        {role === "vet" && (
          <input
            type="text"
            placeholder="Your Name"
            className="w-full border border-green-900 rounded p-2 bg-green-50 text-green-900 placeholder-green-700"
            value={vetName}
            onChange={e => setVetName(e.target.value)}
            required
          />
        )}
        {error && <div className="text-red-600 text-sm">{error}</div>}
        {success && <div className="text-green-600 text-sm">{success}</div>}
        <button
          type="submit"
          className="w-full bg-green-900 text-white py-2 rounded font-semibold hover:bg-green-700 transition"
        >
          Sign Up
        </button>
        <div className="text-center text-sm mt-2 font-bold text-black">
          Already signed in?{" "}
          <Link href="/">
            <button type="button" className="bg-blue-900 text-white px-4 py-2 rounded ml-2 hover:bg-blue-700 transition">
              Login
            </button>
          </Link>
        </div>
      </form>
    </div>
  );
}
