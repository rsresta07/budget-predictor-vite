import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  TrendingUp,
  TrendingDown,
  Minus,
  FileSpreadsheet,
  Sparkles,
  Target,
} from "lucide-react";
import { GlassCard } from "./GlassCard";
import {
  getXlsxPrediction,
  importXlsxFile,
  type XlsxPredictionResponse,
} from "../api";

interface BudgetPredictionPanelProps {
  onImported?: () => void;
}

export function BudgetPredictionPanel({ onImported }: BudgetPredictionPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);
  const [importMessage, setImportMessage] = useState<string | null>(null);

  const { data, isLoading, error, refetch } = useQuery<XlsxPredictionResponse>({
    queryKey: ["xlsx-prediction"],
    queryFn: getXlsxPrediction,
    retry: false,
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    setImportMessage(null);
    try {
      const res = await importXlsxFile(file);
      setImportMessage(
        `Imported ${res.imported_count ?? 0} category entries from ${res.workbook.months.length} months.`,
      );
      await refetch();
      onImported?.();
    } catch {
      setImportMessage("Failed to import xlsx file.");
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const pred = data?.prediction;
  const plan = data?.workbook?.plan ?? [];

  return (
    <GlassCard className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-300">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">
              Next Month Budget & Expense Predictor
            </h2>
            <p className="text-xs text-slate-400">
              {pred
                ? `Based on ${pred.months_analyzed} months from Budget Tracking.xlsx • Target: ${pred.next_month}`
                : "Upload Budget Tracking.xlsx or load from workspace"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx"
            className="hidden"
            onChange={handleFileChange}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={importing}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-sm font-medium transition cursor-pointer disabled:opacity-50"
          >
            <FileSpreadsheet className="w-4 h-4" />
            {importing ? "Importing..." : "Import .xlsx"}
          </button>
        </div>
      </div>

      {importMessage && (
        <div className="text-xs px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
          {importMessage}
        </div>
      )}

      {isLoading && (
        <p className="text-sm text-slate-400">Analyzing Budget Tracking.xlsx...</p>
      )}

      {error && !pred && (
        <p className="text-sm text-amber-300">
          Could not load workspace Budget Tracking.xlsx automatically. Use "Import .xlsx" above to upload it.
        </p>
      )}

      {pred && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <p className="text-xs text-slate-400">Predicted Expense</p>
              <p className="text-xl font-bold text-white mt-1">
                NPR {pred.predicted_total_expense.toLocaleString()}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <p className="text-xs text-slate-400">Recommended Budget</p>
              <p className="text-xl font-bold text-emerald-300 mt-1">
                NPR {pred.recommended_budget.toLocaleString()}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <p className="text-xs text-slate-400">Avg Monthly Income</p>
              <p className="text-xl font-bold text-sky-300 mt-1">
                NPR {pred.average_monthly_income.toLocaleString()}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <p className="text-xs text-slate-400">Projected Savings</p>
              <p
                className={`text-xl font-bold mt-1 ${
                  pred.projected_savings >= 0 ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                NPR {pred.projected_savings.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-slate-300">
                Top Predicted Category Expenses
              </h3>
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {pred.category_predictions.slice(0, 10).map((cat) => (
                  <div
                    key={`${cat.bucket}-${cat.category}`}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-white/5 border border-white/5 text-sm"
                  >
                    <div>
                      <span className="text-white font-medium">{cat.category}</span>
                      <span className="ml-2 text-xs text-slate-400">{cat.bucket}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-200 font-medium">
                        NPR {cat.predicted_amount.toLocaleString()}
                      </span>
                      {cat.trend === "up" && (
                        <TrendingUp className="w-4 h-4 text-rose-400" />
                      )}
                      {cat.trend === "down" && (
                        <TrendingDown className="w-4 h-4 text-emerald-400" />
                      )}
                      {cat.trend === "stable" && (
                        <Minus className="w-4 h-4 text-slate-400" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-medium text-slate-300 flex items-center gap-2">
                <Target className="w-4 h-4 text-indigo-400" />
                Savings Plan Progress
              </h3>
              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {plan.map((item) => {
                  const pct =
                    item.target_amount > 0
                      ? Math.min(
                          100,
                          Math.round((item.collected_total / item.target_amount) * 100),
                        )
                      : 100;
                  return (
                    <div
                      key={item.name}
                      className="p-2.5 rounded-lg bg-white/5 border border-white/5 space-y-1.5"
                    >
                      <div className="flex justify-between text-xs">
                        <span className="text-white font-medium">
                          {item.name}{" "}
                          <span className="text-slate-400">({item.type})</span>
                        </span>
                        <span className="text-slate-300">
                          {item.collected_total.toLocaleString()} /{" "}
                          {item.target_amount.toLocaleString()} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full bg-indigo-400 rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}
    </GlassCard>
  );
}
