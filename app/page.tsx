"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("farmer");
  const [error, setError] = useState("");
  const [language, setLanguage] = useState(() => localStorage.getItem("preferredLanguage") || "en");
  const router = useRouter();

  // Always use original English text for translation
  const englishTexts = {
    login: "Login",
    farmer: "Farmer",
    vet: "Vet",
    email: "Email",
    password: "Password",
    invalid: "Invalid credentials",
    newUser: "New user?",
    signUp: "Sign Up",
    language: "Language:",
    confirm: "Confirm",
  };

  const [translated, setTranslated] = useState(englishTexts);

  useEffect(() => {
    async function fetchTranslations() {
      const keys = Object.keys(englishTexts);
      const values = await Promise.all(
        keys.map((key) => translateText(englishTexts[key]))
      );
      const newTranslated: any = {};
      keys.forEach((key, idx) => {
        newTranslated[key] = values[idx];
      });
      setTranslated(newTranslated);
    }
    if (language !== "en") fetchTranslations();
    else setTranslated(englishTexts);
  }, [language]);

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    localStorage.setItem("preferredLanguage", language);
    const storedUser = JSON.parse(localStorage.getItem(email) || "{}");
    if (storedUser.password === password && storedUser.role === role) {
      if (role === "vet") {
        router.push("/vet-dashboard");
      } else {
        router.push("/farmer-dashboard");
      }
    } else {
      setError(translated.invalid);
    }
  }

  async function translateText(text: string) {
    const lang = localStorage.getItem("preferredLanguage") || "en";
    if (lang === "en") return text;
    const res = await fetch("https://libretranslate.de/translate", {
      method: "POST",
      body: JSON.stringify({
        q: text,
        source: "en",
        target: lang,
        format: "text",
      }),
      headers: { "Content-Type": "application/json" },
    });
    const data = await res.json();
    return data.translatedText;
  }

  function handleConfirmLanguage() {
    localStorage.setItem("preferredLanguage", language);
    window.location.reload();
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative">
      {/* Blurred background image */}
      <div
        className="absolute inset-0 w-full h-full"
        style={{
          backgroundImage: "url('/farm1.jpg')", // <-- Make sure this matches your actual file name
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          filter: "blur(8px)",
          zIndex: 0,
        }}
      />
      {/* <div className="absolute inset-0 bg-black bg-opacity-30 z-10" /> */}
      <form
        onSubmit={handleLogin}
        className="relative z-20 bg-white bg-opacity-90 rounded-xl shadow-lg p-8 w-full max-w-md space-y-6"
      >
        <h2 className="text-2xl font-bold text-center mb-4 text-blue-900">
          {translated.login}
        </h2>
        <div className="flex justify-center gap-4 mb-4">
          <button
            type="button"
            className={`px-4 py-2 rounded font-bold text-black ${role === "farmer" ? "bg-blue-600" : "bg-gray-100"}`}
            onClick={() => setRole("farmer")}
          >
            {translated.farmer}
          </button>
          <button
            type="button"
            className={`px-4 py-2 rounded font-bold text-black ${role === "vet" ? "bg-green-600" : "bg-gray-100"}`}
            onClick={() => setRole("vet")}
          >
            {translated.vet}
          </button>
        </div>
        <input
          type="email"
          placeholder={translated.email}
          className="w-full border border-blue-900 rounded p-2 bg-blue-50 text-blue-900 placeholder-blue-700"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder={translated.password}
          className="w-full border border-blue-900 rounded p-2 bg-blue-50 text-blue-900 placeholder-blue-700"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && <div className="text-red-600 text-sm">{error}</div>}
        <button
          type="submit"
          className="w-full bg-blue-900 text-white py-2 rounded font-semibold hover:bg-blue-700 transition"
        >
          {translated.login}
        </button>
        <div className="text-center text-sm mt-2 font-bold text-black">
          {translated.newUser}{" "}
          <Link href="/signup">
            <button
              type="button"
              className="bg-green-700 text-white px-4 py-2 rounded ml-2 hover:bg-green-900 transition"
            >
              {translated.signUp}
            </button>
          </Link>
        </div>
        <div className="flex gap-2 items-center mt-4 justify-center">
          <div className="flex items-center bg-blue-50 rounded-lg px-3 py-2 shadow border border-blue-200">
            <span className="font-semibold text-blue-900 mr-2">
              {translated.language}
            </span>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="border border-blue-400 rounded px-3 py-1 bg-white text-blue-900 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-300 transition"
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी (Hindi)</option>
              <option value="mr">मराठी (Marathi)</option>
              <option value="ta">தமிழ் (Tamil)</option>
              {/* Add more languages as needed */}
            </select>
            <button
              type="button"
              className="ml-3 bg-blue-700 text-white px-4 py-1 rounded font-semibold shadow hover:bg-blue-900 transition"
              onClick={handleConfirmLanguage}
            >
              {translated.confirm}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}