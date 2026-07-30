import { Pencil, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import { useState, useMemo } from "react";
import Button from "./Button";
import Modal from "./Modal";
import Loader from "./Loader";
import type { Expense } from "../types";

// Palette of distinct badge styles (bg + text). Add or reorder to tune visual variety.
const PALETTE = [
  "rounded-full bg-rose-100 px-3 py-1 text-sm text-rose-700",
  "rounded-full bg-amber-100 px-3 py-1 text-sm text-amber-700",
  "rounded-full bg-emerald-100 px-3 py-1 text-sm text-emerald-700",
  "rounded-full bg-sky-100 px-3 py-1 text-sm text-sky-700",
  "rounded-full bg-violet-100 px-3 py-1 text-sm text-violet-700",
  "rounded-full bg-lime-100 px-3 py-1 text-sm text-lime-700",
  "rounded-full bg-fuchsia-100 px-3 py-1 text-sm text-fuchsia-700",
  "rounded-full bg-indigo-100 px-3 py-1 text-sm text-indigo-700",
];

type Props = {
  expenses: Expense[];
  setExpenses: React.Dispatch<React.SetStateAction<Expense[]>>;
  loading?: boolean;
};

export default function Table({ expenses, setExpenses, loading }: Props) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<"edit" | "delete" | null>(null);
  const [selected, setSelected] = useState<Expense | null>(null);

  const [form, setForm] = useState<Partial<Expense>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const openEdit = (expense: Expense) => {
    setSelected(expense);
    setForm(expense);
    setModalType("edit");
    setIsModalOpen(true);
  };

  const openDelete = (expense: Expense) => {
    setSelected(expense);
    setModalType("delete");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setModalType(null);
    setSelected(null);
    setForm({});
  };

  const handleSave = async () => {
    if (!selected) return closeModal();
    const updatedFields = { ...(form as Expense) };
    if (
      updatedFields.date &&
      /^\d{4}-\d{2}-\d{2}$/.test(String(updatedFields.date))
    ) {
      updatedFields.date = new Date(String(updatedFields.date)).toISOString();
    }

    setSavingId(selected._id);
    try {
      const res = await fetch(
        `http://localhost:5000/api/expenses/${selected._id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updatedFields),
        },
      );
      if (!res.ok) throw new Error(`PUT failed: ${res.status}`);
      const payload = await res.json();
      const updated: Expense = payload?.data ?? {
        ...selected,
        ...updatedFields,
      };
      setExpenses((prev) =>
        prev.map((e) => (e._id === selected._id ? updated : e)),
      );
      closeModal();
    } catch (err) {
      console.error(err);
    } finally {
      setSavingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!selected) return closeModal();
    setDeletingId(selected._id);
    try {
      const res = await fetch(
        `http://localhost:5000/api/expenses/${selected._id}`,
        {
          method: "DELETE",
        },
      );
      if (!res.ok) throw new Error(`DELETE failed: ${res.status}`);
      setExpenses((prev) => prev.filter((e) => e._id !== selected._id));
      closeModal();
    } catch (err) {
      console.error(err);
    } finally {
      setDeletingId(null);
    }
  };

  // Compute a deterministic mapping from category -> palette class based on current categories
  const categoryMap = useMemo(() => {
    const cats = Array.from(
      new Set(expenses.map((e) => e.category).filter(Boolean) as string[]),
    ).sort();

    const map: Record<string, string> = {};
    cats.forEach((c, i) => {
      map[c] = PALETTE[i % PALETTE.length];
    });
    return map;
  }, [expenses]);

  const getBadgeClass = (category: string | undefined) => {
    if (!category)
      return "rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700";
    return (
      categoryMap[category] ??
      "rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700"
    );
  };

  return (
    <div className="mt-8 overflow-hidden rounded-xl bg-white shadow">
      <div className="w-full  overflow-x-auto relative">
        {loading ? (
          <div className="p-12 flex items-center justify-center">
            <Loader />
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr>
                <th className="px-6 py-4 text-left">Title</th>
                <th className="px-6 py-4 text-left">Category</th>
                <th className="px-6 py-4 text-left">Amount</th>
                <th className="px-6 py-4 text-left">Date</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>

            <tbody>
              {expenses.map((expense, idx) => (
                <tr
                  key={expense._id ?? idx}
                  className="border-t border-gray-200 hover:bg-slate-50"
                >
                  <td className="px-6 py-4">
                    <div className="font-medium">{expense.title}</div>
                    {expense.note && (
                      <div className="mt-1 text-sm text-gray-500">
                        {expense.note}
                      </div>
                    )}
                  </td>

                  <td className="px-6 py-4">
                    <span className={getBadgeClass(expense.category)}>
                      {expense.category}
                    </span>
                  </td>

                  <td className="px-6 py-4 font-semibold">₹{expense.amount}</td>

                  <td className="px-6 py-4">
                    {expense.date
                      ? new Date(expense.date).toLocaleDateString()
                      : ""}
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex justify-center gap-3">
                      <Button
                        variant="icon"
                        className="text-yellow-600"
                        onClick={() => openEdit(expense)}
                      >
                        <Pencil size={18} />
                      </Button>

                      <Button
                        variant="icon"
                        className="text-red-600"
                        onClick={() => openDelete(expense)}
                      >
                        <Trash2 size={18} />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <Modal
        isOpen={isModalOpen}
        title={modalType === "edit" ? "Edit Expense" : "Confirm delete"}
        onClose={closeModal}
      >
        {modalType === "edit" && selected && (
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
              <input
                value={form.category ?? ""}
                onChange={(e) =>
                  setForm((f) => ({ ...f, category: e.target.value }))
                }
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
              />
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
              <div className="text-sm font-medium text-gray-700">Note</div>
              <textarea
                value={form.note ?? ""}
                onChange={(e) =>
                  setForm((f) => ({ ...f, note: e.target.value }))
                }
                rows={3}
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
              />
            </label>

            <label className="block">
              <div className="text-sm font-medium text-gray-700">Date</div>
              <input
                type="date"
                value={form.date ? String(form.date).split("T")[0] : ""}
                onChange={(e) =>
                  setForm((f) => ({ ...f, date: e.target.value }))
                }
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
              />
            </label>

            <div className="flex justify-end gap-2">
              <Button
                variant="secondary"
                onClick={closeModal}
                disabled={
                  savingId === selected._id || deletingId === selected._id
                }
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleSave}
                disabled={savingId === selected._id}
              >
                {savingId === selected._id ? "Saving..." : "Save"}
              </Button>
            </div>
          </div>
        )}

        {modalType === "delete" && selected && (
          <div className="space-y-4">
            <p>
              Are you sure you want to delete <strong>{selected.title}</strong>?
            </p>
            <div className="flex justify-end gap-2">
              <Button
                variant="secondary"
                onClick={closeModal}
                disabled={
                  savingId === selected._id || deletingId === selected._id
                }
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleConfirmDelete}
                disabled={deletingId === selected._id}
              >
                {deletingId === selected._id ? "Deleting..." : "Delete"}
              </Button>
            </div>
          </div>
        )}
      </Modal>
      {/* Pagination */}
      <div className="flex items-center justify-between border-t border-gray-300 p-5">
        <p className="text-gray-500 hidden sm:block">
          Showing <strong>1-3</strong> of <strong>48</strong>
        </p>

        <div className="flex gap-2">
          <Button
            variant="icon"
            className="rounded border border-gray-400 px-2 py-2 hover:bg-gray-100"
          >
            <ChevronLeft size={22} />
          </Button>

          <Button variant="primary" className="px-4 py-2">
            1
          </Button>

          <Button variant="secondary" className="px-4 py-2">
            2
          </Button>

          <Button variant="secondary" className="px-4 py-2">
            3
          </Button>

          <Button
            variant="icon"
            className="rounded border border-gray-400 px-2 py-2 hover:bg-gray-100"
          >
            <ChevronRight size={22} />
          </Button>
        </div>
      </div>
    </div>
  );
}
