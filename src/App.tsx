import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  CreditCard,
  Plus,
  UploadCloud,
  Wallet,
  LogOut,
  Trash2,
} from "lucide-react";
import { GlassCard } from "./components/GlassCard";
import { UploadModal } from "./components/UploadModal";
import { ExpenseChart } from "./components/ExpenseChart";
import {
  addSingleTransaction,
  getTransactions,
  uploadStatement,
  deleteTransaction,
  type Transaction,
} from "./api";
import { TransactionModal } from "./components/TransactionModal";
import { BudgetPredictionPanel } from "./components/BudgetPredictionPanel";
import { Login } from "./Login";

// Colors for the pie chart
const CHART_COLORS = [
  "#34d399",
  "#818cf8",
  "#f472b6",
  "#fbbf24",
  "#38bdf8",
  "#c084fc",
  "#f87171",
];

function App() {
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(
    !!localStorage.getItem("token"),
  );

  // 1. Fetch live data from Go Backend (No USER_ID needed anymore!)
  const {
    data: transactions = [],
    isLoading,
    refetch,
  } = useQuery<Transaction[]>({
    queryKey: ["transactions"],
    queryFn: () => getTransactions(),
  });

  // 2. Dynamically calculate stats and chart data whenever transactions change
  const { totalExpenses, chartData, topCategory } = useMemo(() => {
    let total = 0;
    const categoryTotals: Record<string, number> = {};

    transactions.forEach((tx) => {
      total += tx.amount;
      categoryTotals[tx.category_name] =
        (categoryTotals[tx.category_name] || 0) + tx.amount;
    });

    const chart = Object.entries(categoryTotals).map(
      ([name, value], index) => ({
        name,
        value,
        color: CHART_COLORS[index % CHART_COLORS.length],
      }),
    );

    let topCat = "None";
    if (chart.length > 0) {
      topCat = chart.reduce((prev, current) =>
        prev.value > current.value ? prev : current,
      ).name;
    }

    return { totalExpenses: total, chartData: chart, topCategory: topCat };
  }, [transactions]);

  // 3. Handle Manual Submit (No USER_ID needed!)
  const handleManualSubmit = async (data: {
    description: string;
    amount: number;
    date: string;
  }) => {
    try {
      await addSingleTransaction(data);
      refetch(); // Instantly updates the chart and list!
    } catch (error) {
      console.error("Failed to add transaction", error);
      alert("Failed to add transaction.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsAuthenticated(false);
  };

  // Render Login screen if no token exists
  if (!isAuthenticated) {
    return <Login onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  // 4. Handle File Upload (No USER_ID needed!)
  const handleFileUpload = async (file: File) => {
    try {
      await uploadStatement(file);
      refetch();
    } catch (error) {
      console.error("Upload failed", error);
      alert("Upload failed. Is your Go server running?");
    }
  };

  // 5. Handle Delete
  const handleDelete = async (id: string) => {
    // Optional: Add a quick browser confirmation so they don't misclick
    if (!window.confirm("Are you sure you want to delete this transaction?"))
      return;

    try {
      await deleteTransaction(id);
      refetch(); // Instantly removes it from the UI!
    } catch (error) {
      console.error("Failed to delete", error);
      alert("Failed to delete transaction.");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-400">
        Loading your data...
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen max-w-7xl p-8">
      {/* Header */}
      <header className="mb-12 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white/90">
            Dashboard
          </h1>
          <p className="mt-1 text-slate-400">
            Welcome back, here is your financial overview.
          </p>
        </div>

        {/* Buttons Container */}
        <div className="flex gap-4">
          <button
            onClick={() => setIsManualModalOpen(true)}
            className="flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-6 py-2.5 text-sm font-semibold text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.1)] transition-colors hover:bg-emerald-500/20"
          >
            <Plus size={18} />
            Add Manual
          </button>

          <button
            onClick={() => setIsUploadModalOpen(true)}
            className="flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/20 px-6 py-2.5 text-sm font-semibold text-indigo-300 shadow-[0_0_15px_rgba(99,102,241,0.2)] transition-colors hover:bg-indigo-500/30"
          >
            <UploadCloud size={18} />
            Upload CSV
          </button>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-full border border-red-500/30 bg-red-500/10 px-6 py-2.5 text-sm font-semibold text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.1)] transition-colors hover:bg-red-500/20"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </header>

      {/* Top Stats Row */}
      <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-3">
        <GlassCard transition={{ delay: 0.1 }}>
          <div className="mb-2 flex items-center gap-4 text-slate-400">
            <Wallet size={20} className="text-emerald-400" />
            <h3 className="font-medium">Total Expenses</h3>
          </div>
          <p className="text-4xl font-bold tracking-tight">
            Rs. {totalExpenses.toLocaleString()}
          </p>
        </GlassCard>

        <GlassCard transition={{ delay: 0.2 }}>
          <div className="mb-2 flex items-center gap-4 text-slate-400">
            <Activity size={20} className="text-blue-400" />
            <h3 className="font-medium">Top Category</h3>
          </div>
          <p className="text-4xl font-bold tracking-tight">{topCategory}</p>
        </GlassCard>

        <GlassCard transition={{ delay: 0.3 }}>
          <div className="mb-2 flex items-center gap-4 text-slate-400">
            <CreditCard size={20} className="text-purple-400" />
            <h3 className="font-medium">Transactions</h3>
          </div>
          <p className="text-4xl font-bold tracking-tight">
            {transactions.length}
          </p>
        </GlassCard>
      </div>

      {/* Next Month Budget & Expense Predictor */}
      <div className="mb-8">
        <BudgetPredictionPanel onImported={() => refetch()} />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Chart Area */}
        <GlassCard
          className="min-h-[400px] lg:col-span-1"
          transition={{ delay: 0.4 }}
        >
          <h3 className="mb-6 text-lg font-medium text-white/80">
            Spending Breakdown
          </h3>
          <div className="flex h-[300px] w-full items-center justify-center">
            {/* Feed real data to the chart */}
            <ExpenseChart data={chartData} />
          </div>
        </GlassCard>

        {/* Recent Transactions List */}
        <GlassCard transition={{ delay: 0.5 }} className="lg:col-span-2">
          <h3 className="mb-6 text-lg font-medium text-white/80">
            Recent Transactions
          </h3>
          <div className="flex max-h-[300px] flex-col gap-3 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-700">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="group flex items-center justify-between rounded-xl bg-white/5 p-3 transition-colors hover:bg-white/10"
              >
                <div>
                  <p className="font-medium text-slate-200 capitalize">
                    {tx.description.toLowerCase()}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {tx.category_name} • {tx.date}
                  </p>
                </div>

                {/* Amount & Delete Button Container */}
                <div className="flex items-center gap-4">
                  <p className="font-semibold text-emerald-400">
                    - Rs. {tx.amount.toLocaleString()}
                  </p>
                  <button
                    onClick={() => handleDelete(tx.id)}
                    className="opacity-0 transition-opacity group-hover:opacity-100 p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg"
                    title="Delete Transaction"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Modals */}
      <UploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onUpload={handleFileUpload}
      />

      <TransactionModal
        isOpen={isManualModalOpen}
        onClose={() => setIsManualModalOpen(false)}
        onSubmit={handleManualSubmit}
      />
    </div>
  );
}

export default App;
