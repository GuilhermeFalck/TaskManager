"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";

export default function CreateTaskPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    // ✅ use Cookies em vez de localStorage
    const token = Cookies.get("token");
    if (!token) {
      router.replace("/login");
    }
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);

    try {
      const token = Cookies.get("token"); // ✅ pega do cookie
      if (!token) {
        router.replace("/login");
        return;
      }

      const res = await fetch("http://localhost:5299/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title, description }),
      });

      if (res.status === 401) {
        Cookies.remove("token");
        router.replace("/login");
        return;
      }

      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || "Erro ao criar tarefa");
      }

      router.push("/dashboard");
    } catch (err: any) {
      alert(err.message || "Erro ao criar tarefa");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen p-6 max-w-md mx-auto">
      <h1 className="text-xl font-bold mb-4">Criar Nova Tarefa</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          placeholder="Título"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full border rounded p-2"
          required
        />
        <textarea
          placeholder="Descrição"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full border rounded p-2"
          rows={4}
        />
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-60"
          >
            {submitting ? "Salvando..." : "Salvar"}
          </button>
          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            className="border px-4 py-2 rounded hover:bg-gray-50"
          >
            Cancelar
          </button>
        </div>
      </form>
    </main>
  );
}
