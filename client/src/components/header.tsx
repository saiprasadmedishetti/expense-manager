import { Plus, Wallet } from "lucide-react";
import Button from "./Button";

type Props = {
  onAdd?: () => void;
  disabled?: boolean;
};

export default function Header({ onAdd, disabled }: Props) {
  return (
    <header className="bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-8 py-5">
        <div className="flex items-center gap-3">
          <Wallet className="h-8 w-8 text-blue-600" />
          <h1 className="text-2xl font-bold">Expense Manager</h1>
        </div>

        <Button
          variant="primary"
          className="flex items-center gap-2"
          onClick={onAdd}
          disabled={disabled}
        >
          <Plus size={18} />
          Add Expense
        </Button>
      </div>
    </header>
  );
}
