"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Cookies from "js-cookie";

export default function EditTaskPage() {
  const router = useRouter();
  const params = useParams();
  const { id } = params; // pega o id da URL

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // 🔄 Busca a tarefa pelo id
  useEffect(() => {
    const fetchTask = async () => {
      try {
        const token = Cookies.get("token");
        const res = await fetch(`http://localhost:5299/tasks/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.status === 401) {
          Cookies.remove("token");
          router.replace("/login");
          return;
        }

        if (!res.ok) throw new Error("Erro ao buscar tarefa");

        const data = await res.json();
        setTitle(data.title || "");
        setDescription(
          data.description && data.description.toLowerCase() !== "string"
            ? data.description
            : ""
        );
      } catch (err: any) {
        alert(err.message || "Erro ao carregar tarefa"); // ✅ corrigido
      } finally {
        setLoading(false);
      }
    };

    fetchTask();
  }, [id, router]);

  // 🔄 Atualiza a tarefa
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);

    try {
      const token = Cookies.get("token");
      const res = await fetch(`http://localhost:5299/tasks/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          description: description.trim() === "" ? null : description,
        }),
      });

      if (res.status === 401) {
        Cookies.remove("token");
        router.replace("/login");
        return;
      }

      if (!res.ok) throw new Error("Erro ao atualizar tarefa");

      router.push("/dashboard");
      router.refresh();
    } catch (err: any) {
      alert(err.message || "Erro ao atualizar tarefa"); // ✅ corrigido
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <p className="p-6">Carregando tarefa...</p>;

  return (
    <main className="min-h-screen p-6 max-w-md mx-auto">
      <h1 className="text-xl font-bold mb-4">Editar Tarefa</h1>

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
            className="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600 disabled:opacity-60"
          >
            {submitting ? "Salvando..." : "Salvar Alterações"}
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
