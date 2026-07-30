import { Search, ChevronDown } from "lucide-react";
import Button from "./Button";

export default function Filters() {
  return (
    <div className="mt-8 rounded-xl bg-white p-6 shadow">
      <div className="flex flex-col gap-4 md:flex-row">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-3 text-gray-400" />
          <input
            placeholder="Search expenses..."
            className="w-full rounded-lg border  border-gray-300 py-2 pl-10 pr-4 outline-none focus:border-blue-500"
          />
        </div>

        <div className="relative">
          <select className="appearance-none rounded-lg border border-gray-300 px-4 py-2 pr-10 focus:border-blue-500 focus:ring-1 focus:ring-blue-500">
            <option>All Categories</option>
            <option>Food</option>
            <option>Transport</option>
            <option>Entertainment</option>
            <option>Health</option>
          </select>
          <ChevronDown
            size={18}
            className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
          />
        </div>

        <Button variant="primary" className="py-2 px-5">
          Search
        </Button>
      </div>
    </div>
  );
}
