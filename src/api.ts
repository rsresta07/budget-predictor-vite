import axios from "axios";

const API_BASE = "http://localhost:8080";

// Axios Interceptor to auto-attach JWT token
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Match the struct from your Go backend
export interface Transaction {
  id: string;
  amount: number;
  description: string;
  date: string;
  category_name: string;
}

export const getTransactions = async (): Promise<Transaction[]> => {
  const response = await axios.get(`${API_BASE}/transactions`);
  return response.data;
};

export const uploadStatement = async (file: File) => {
  const formData = new FormData();
  formData.append("file", file);
  const response = await axios.post(`${API_BASE}/transactions/bulk`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const addSingleTransaction = async (data: {
  description: string;
  amount: number;
  date: string;
}) => {
  const response = await axios.post(`${API_BASE}/transactions`, data);
  return response.data;
};

export const deleteTransaction = async (id: string) => {
  const response = await axios.delete(`${API_BASE}/transactions/${id}`);
  return response.data;
};

export interface CategoryPrediction {
  category: string;
  bucket: string;
  predicted_amount: number;
  average_amount: number;
  last_month_amount: number;
  trend: "up" | "down" | "stable";
}

export interface BucketSummary {
  bucket: string;
  predicted_amount: number;
  recommended_pct: number;
  predicted_pct: number;
}

export interface BudgetPrediction {
  next_month: string;
  predicted_total_expense: number;
  average_monthly_expense: number;
  average_monthly_income: number;
  recommended_budget: number;
  projected_savings: number;
  bucket_breakdown: BucketSummary[];
  category_predictions: CategoryPrediction[];
  months_analyzed: number;
}

export interface SavingsPlanItem {
  name: string;
  target_amount: number;
  collected_total: number;
  type: string;
  remarks: string;
}

export interface MonthlySheet {
  month: string;
  starting_balance: number;
  total_net_income: number;
  budget: number;
  total_allocated: number;
  total_expense: number;
  remaining: number;
}

export interface XlsxPredictionResponse {
  workbook: {
    months: MonthlySheet[];
    plan: SavingsPlanItem[];
  };
  prediction: BudgetPrediction;
  imported_count?: number;
}

export const getXlsxPrediction = async (): Promise<XlsxPredictionResponse> => {
  const response = await axios.get(`${API_BASE}/xlsx/predict`);
  return response.data;
};

export const importXlsxFile = async (
  file: File,
): Promise<XlsxPredictionResponse> => {
  const formData = new FormData();
  formData.append("file", file);
  const response = await axios.post(`${API_BASE}/xlsx/import`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};
