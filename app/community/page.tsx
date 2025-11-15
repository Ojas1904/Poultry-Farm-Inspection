"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CommunityPage() {
  const router = useRouter();
  const [posts, setPosts] = useState(() => {
    const saved = localStorage.getItem("communityPosts");
    return saved ? JSON.parse(saved) : [];
  });
  const [content, setContent] = useState("");

  function handlePost(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    const newPost = {
      content,
      date: new Date().toLocaleString(),
    };
    const updatedPosts = [newPost, ...posts];
    setPosts(updatedPosts);
    localStorage.setItem("communityPosts", JSON.stringify(updatedPosts));
    setContent("");
  }

  function handleBack() {
    if (localStorage.getItem("currentVetEmail")) {
      router.push("/vet-dashboard");
    } else if (localStorage.getItem("currentFarmerEmail")) {
      router.push("/farmer-dashboard");
    } 
    else {
      router.push("/");
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 text-gray-900">
      <header className="bg-white shadow px-4 py-4 flex items-center justify-between">
        <div className="font-bold text-lg">Community Posts</div>
        <button
          className="px-3 py-2 rounded border"
          onClick={handleBack}
        >
          Back
        </button>
      </header>
      <main className="max-w-2xl mx-auto px-4 py-10">
        <form onSubmit={handlePost} className="flex gap-2 mb-6">
          <input
            type="text"
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="Share something with the community..."
            className="flex-1 border rounded p-2"
            required
          />
          <button
            type="submit"
            className="bg-blue-700 text-white px-4 py-2 rounded font-semibold hover:bg-blue-900 transition"
          >
            Post
          </button>
        </form>
        <div className="space-y-4">
          {posts.length === 0 && (
            <div className="text-gray-500 text-center">No posts yet.</div>
          )}
          {posts.map((post, idx) => (
            <div key={idx} className="bg-white rounded shadow p-4 border">
              <div className="text-gray-800">{post.content}</div>
              <div className="text-xs text-gray-500 mt-2">{post.date}</div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}