import { useEffect, useState } from "react";
import Header from "./components/header";
import Summary from "./components/summary";
import Filters from "./components/filters";
import Table from "./components/table";
import Modal from "./components/Modal";
import Button from "./components/Button";
import type { Expense } from "./types";

export default function App() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [form, setForm] = useState<Partial<Expense>>({});
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetch("http://localhost:5000/api/expenses")
      .then((r) => r.json())
      .then((data) => {
        const list = Array.isArray(data?.data) ? data.data : [];
        setExpenses(list);
      })
      .catch((err) => console.error(err))
      .finally(() => setIsLoading(false));
  }, []);

  const openCreate = () => setIsCreateOpen(true);
  const closeCreate = () => {
    setIsCreateOpen(false);
    setForm({});
  };

  const handleCreate = async () => {
    setCreating(true);
    try {
      const res = await fetch("http://localhost:5000/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const payload = await res.json();
      const created: Expense = payload?.data ?? {
        ...(form as Expense),
        _id: String(Date.now()),
      };
      // normalize date to ISO (accept YYYY-MM-DD from input)
      if (!created.date) {
        created.date = new Date().toISOString();
      } else if (/^\d{4}-\d{2}-\d{2}$/.test(String(created.date))) {
        created.date = new Date(String(created.date)).toISOString();
      }

      // refresh from server to ensure canonical state
      try {
        setIsLoading(true);
        const listRes = await fetch("http://localhost:5000/api/expenses");
        const listPayload = await listRes.json();
        const list = Array.isArray(listPayload?.data)
          ? listPayload.data
          : [created];
        setExpenses(list);
      } catch (err) {
        // fallback to optimistic update if listing fails
        console.error(err);
        setExpenses((prev) => [created, ...prev]);
      } finally {
        setIsLoading(false);
      }

      closeCreate();
    } catch (err) {
      console.error(err);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Header */}
      <Header onAdd={openCreate} disabled={isLoading || creating} />

      <main className="mx-auto max-w-7xl p-8">
        {/* Summary */}
        <Summary />

        {/* Filters */}
        <Filters />
        {/* Table */}
        <Table
          expenses={expenses}
          setExpenses={setExpenses}
          loading={isLoading}
        />
      </main>

      <Modal isOpen={isCreateOpen} title="Add Expense" onClose={closeCreate}>
        <div className="space-y-4">
          <label className="block">
            <div className="text-sm font-medium text-gray-700">Title</div>
            <input
              value={form.title ?? ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, title: e.target.value }))
              }
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
            />
          </label>

          <label className="block">
            <div className="text-sm font-medium text-gray-700">Category</div>
            <select
              value={form.category ?? ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, category: e.target.value }))
              }
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
            >
              <option value="">Select category</option>
              <option value="Food">Food</option>
              <option value="Transport">Transport</option>
              <option value="Entertainment">Entertainment</option>
              <option value="Health">Health</option>
              <option value="Shopping">Shopping</option>
              <option value="Bills">Bills</option>
            </select>
          </label>

          <label className="block">
            <div className="text-sm font-medium text-gray-700">Amount</div>
            <input
              type="number"
              value={form.amount ?? 0}
              onChange={(e) =>
                setForm((f) => ({ ...f, amount: Number(e.target.value) }))
              }
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
            />
          </label>

          <label className="block">
            <div className="text-sm font-medium text-gray-700">Date</div>
            <input
              type="date"
              value={form.date ? String(form.date).split("T")[0] : ""}
              onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
            />
          </label>

          <label className="block">
            <div className="text-sm font-medium text-gray-700">Note</div>
            <textarea
              value={form.note ?? ""}
              onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
              rows={3}
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
            />
          </label>

          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              onClick={closeCreate}
              disabled={creating}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleCreate}
              disabled={creating}
            >
              {creating ? "Creating..." : "Create"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
