"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

export default function CommunityPostPage() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [posts, setPosts] = useState([
    { id: 1, user: "Sita", text: "How often should I disinfect my coop?" },
    { id: 2, user: "VetRaj", text: "Weekly is good — more during outbreaks." },
  ]);
  const user = { name: "Ravi Kumar" }; // Replace with real user from auth

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim()) return;
    setPosts([{ id: Date.now(), user: user.name, text: message.trim() }, ...posts]);
    setMessage("");
  }

  function handleBack() {
    localStorage.removeItem("currentVetEmail");
    localStorage.removeItem("currentFarmerEmail");
    router.push("/");
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="bg-white shadow px-4 py-4 flex items-center justify-between">
        <div className="font-bold text-lg">Community Forum Post</div>
        <button className="px-3 py-2 rounded border" onClick={handleBack}>
          Back to Login
        </button>
      </header>
      <main className="max-w-xl mx-auto mt-8 bg-white rounded-xl p-6 shadow">
        <h2 className="font-semibold text-xl mb-4 text-center">Post to Community Forum</h2>
        <form onSubmit={handleSubmit} className="space-y-3 mb-6 flex flex-col items-center">
          <textarea
            className="w-full max-w-lg border border-gray-300 rounded-lg p-4 bg-gray-100 focus:bg-white focus:border-blue-500 shadow-inner resize-none text-base font-serif"
            rows={6}
            placeholder="Write your blog-style post here... Share your experience, tips, or questions with the community."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
          />
          <div className="flex justify-end w-full max-w-lg">
            <button type="submit" className="px-5 py-2 rounded bg-blue-600 text-white font-semibold shadow hover:bg-blue-700 transition">
              Post
            </button>
          </div>
        </form>
        <h3 className="font-semibold mb-2">Recent Posts</h3>
        <div className="flex flex-col gap-4 items-start">
          {posts.map((post) => (
            <div
              key={post.id}
              className="bg-white border border-blue-200 rounded-xl p-4 shadow-lg hover:scale-105 transition-transform w-full max-w-lg"
            >
              <div className="text-sm font-bold text-blue-900 mb-1">{post.user}</div>
              <div className="text-base text-gray-800 font-serif">{post.text}</div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}