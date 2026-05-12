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
