import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

// Define the shape of our data
interface ChartData {
  name: string;
  value: number;
  color: string;
}

export function ExpenseChart({ data }: { data: ChartData[] }) {
  // If no data, show a placeholder
  if (!data || data.length === 0) {
    return (
      <div className="flex h-full items-center justify-center text-slate-500">
        No data available
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={80}
          outerRadius={110}
          paddingAngle={5}
          dataKey="value"
          stroke="none"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: "rgba(15, 23, 42, 0.9)",
            borderRadius: "12px",
            border: "1px solid rgba(255,255,255,0.1)",
            backdropFilter: "blur(8px)",
            color: "#fff",
          }}
          itemStyle={{ color: "#e2e8f0" }}
          formatter={(value: any) => `Rs. ${Number(value).toLocaleString()}`}
        />
        <Legend
          verticalAlign="bottom"
          height={36}
          iconType="circle"
          wrapperStyle={{ fontSize: "14px", paddingTop: "20px" }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
