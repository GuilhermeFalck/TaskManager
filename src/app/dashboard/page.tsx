"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import Link from "next/link";

type TaskApi = {
  id: number;
  title: string;
  description?: string | null;
  completed?: boolean;
  isCompleted?: boolean;
};

type Task = {
  id: number;
  title: string;
  description: string;
  completed: boolean;
};

export default function DashboardPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();

  // 🔄 Normaliza a tarefa vinda do backend
  const normalizeTask = (t: TaskApi): Task => ({
    id: t.id,
    title: t.title,
    description:
      t.description && t.description.toLowerCase() !== "string"
        ? t.description
        : "",
    completed:
      typeof t.isCompleted === "boolean" ? t.isCompleted : !!t.completed, // aceita ambos
  });

  const fetchTasks = async () => {
    setLoading(true);
    setError("");

    try {
      const token = Cookies.get("token");

      const res = await fetch("http://localhost:5299/tasks", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 401) {
        Cookies.remove("token");
        router.replace("/login");
        return;
      }

      if (!res.ok) throw new Error("Erro ao buscar tarefas");

      const data = await res.json();
      const list: TaskApi[] = Array.isArray(data) ? data : data.tasks || [];
      setTasks(list.map(normalizeTask));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Cookies.remove("token");
    router.push("/login");
  };

  const handleDelete = async (id: number) => {
    const confirmDelete = confirm("Deseja mesmo excluir esta tarefa?");
    if (!confirmDelete) return;

    try {
      const token = Cookies.get("token");
      const res = await fetch(`http://localhost:5299/tasks/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Erro ao excluir tarefa");
      fetchTasks();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleToggleComplete = async (task: Task) => {
    const nextValue = !task.completed;
    try {
      const token = Cookies.get("token");
      const res = await fetch(`http://localhost:5299/tasks/${task.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: task.title,
          description: task.description?.trim() === "" ? "" : task.description,
          isCompleted: nextValue, // 👈 campo principal
          completed: nextValue, // 👈 fallback (compatibilidade)
        }),
      });

      if (res.status === 401) {
        Cookies.remove("token");
        router.replace("/login");
        return;
      }

      if (!res.ok) throw new Error("Erro ao atualizar status da tarefa");

      // Atualiza no estado local para resposta imediata
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, completed: nextValue } : t))
      );
    } catch (err: any) {
      alert(err.message);
    }
  };

  useEffect(() => {
    fetchTasks();
    const handleFocus = () => fetchTasks();
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, []);

  return (
    <main className="min-h-screen p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Minhas Tarefas</h1>
        <div className="flex items-center gap-3">
          <Link
            href="/tasks/create"
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          >
            Criar Tarefa
          </Link>
          <button
            onClick={handleLogout}
            className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
          >
            Sair
          </button>
        </div>
      </div>

      {(() => {
        if (loading) return <p>Carregando tarefas...</p>;
        if (error) return <p className="text-red-500">{error}</p>;
        if (tasks.length === 0)
          return <p>Você ainda não possui tarefas cadastradas.</p>;

        return (
          <ul className="space-y-4">
            {tasks.map((task) => (
              <li
                key={task.id}
                className={`p-4 border rounded flex justify-between items-center ${
                  task.completed ? "bg-green-100" : "bg-white"
                }`}
              >
                {/* Esquerda: checkbox + título/descrição */}
                <div className="flex items-start gap-3">
                  {/* ✅ Checkbox controlada */}
                  <input
                    type="checkbox"
                    checked={!!task.completed}
                    onChange={() => handleToggleComplete(task)}
                    className="mt-1 h-5 w-5 accent-green-600 cursor-pointer"
                    aria-label="Concluída"
                  />

                  <div>
                    <h2 className="text-lg font-semibold">{task.title}</h2>
                    {task.description &&
                      task.description.trim() !== "" &&
                      task.description.toLowerCase() !== "string" && (
                        <p className="text-sm text-gray-600">
                          {task.description}
                        </p>
                      )}
                  </div>
                </div>

                {/* Direita: ações */}
                <div className="flex gap-2">
                  <Link
                    href={`/tasks/edit/${task.id}`}
                    className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600"
                  >
                    Editar
                  </Link>
                  <button
                    onClick={() => handleDelete(task.id)}
                    className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                  >
                    Excluir
                  </button>
                </div>
              </li>
            ))}
          </ul>
        );
      })()}
    </main>
  );
}
