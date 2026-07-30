export default function Summary() {
  return (
    <div className="grid gap-6 md:grid-cols-4">
      {[
        ["Total Expense", "₹42,500"],
        ["This Month", "₹12,800"],
        ["Categories", "6"],
        ["Transactions", "48"],
      ].map(([title, value]) => (
        <div key={title} className="rounded-xl bg-white p-6 shadow">
          <p className="text-gray-500">{title}</p>
          <h2 className="mt-2 text-3xl font-bold">{value}</h2>
        </div>
      ))}
    </div>
  );
}
