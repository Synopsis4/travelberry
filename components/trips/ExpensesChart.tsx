"use client";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";
import { getCategoryIcon } from "@/utils/categories";

interface ExpensesChartProps {
  summary: any[];
  categories: any[];
}

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: "$",
  RUB: "₽",
  EUR: "€",
  JPY: "¥",
  UAH: "₴",
};

export function ExpensesChart({ summary, categories }: ExpensesChartProps) {
  // Group by currency
  const currencyGroups = summary.reduce((acc, item) => {
    const currency = item.currency || "USD";
    if (!acc[currency]) {
      acc[currency] = [];
    }
    acc[currency].push(item);
    return acc;
  }, {} as Record<string, any[]>);

  if (summary.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-8 shadow-sm">
        <h2 className="text-xl font-bold text-gray-900 mb-6">
          Expense Breakdown
        </h2>
        <div className="flex flex-col items-center justify-center py-12">
          <svg
            className="w-16 h-16 text-gray-300 mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
            />
          </svg>
          <p className="text-gray-500">No expenses yet</p>
          <p className="text-sm text-gray-400 mt-1">
            Add your first expense to see the breakdown
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm">
      <h2 className="text-xl font-bold text-gray-900 mb-6">
        Expense Breakdown
      </h2>

      {Object.entries(currencyGroups).map(
        ([currency, items]: [string, any]) => {
          const total = items.reduce(
            (sum: number, item: any) =>
              sum + parseFloat(item.total_amount || 0),
            0
          );

          const chartData = items
            .filter((item: any) => parseFloat(item.total_amount || 0) > 0)
            .map((item: any) => ({
              name: item.category_name,
              value: parseFloat(item.total_amount || 0),
              color: item.category_color || "#3B82F6",
            }));

          if (chartData.length === 0) return null;

          return (
            <div key={currency} className="mb-8 last:mb-0">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-700">
                  {currency}
                </h3>
                <p className="text-2xl font-bold text-gray-900">
                  {CURRENCY_SYMBOLS[currency]}
                  {total.toFixed(2)}
                </p>
              </div>

              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }: any) =>
                      `${name} ${(percent * 100).toFixed(0)}%`
                    }
                    outerRadius={100}
                    innerRadius={60}
                    fill="#8884d8"
                    dataKey="value"
                    paddingAngle={2}
                  >
                    {chartData.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) =>
                      `${CURRENCY_SYMBOLS[currency]}${value.toFixed(2)}`
                    }
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>

              {/* Category Summary */}
              <div className="mt-6 space-y-2">
                {items.map((item: any) => {
                  const amount = parseFloat(item.total_amount || 0);
                  const percentage = total > 0 ? (amount / total) * 100 : 0;
                  const Icon = getCategoryIcon(item.category_name);

                  return (
                    <div
                      key={item.category_id}
                      className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className="p-1.5 rounded-lg"
                          style={{
                            backgroundColor: `${item.category_color}20`,
                          }}
                        >
                          <Icon
                            size={16}
                            style={{ color: item.category_color }}
                          />
                        </div>
                        <span className="text-sm font-medium text-gray-700">
                          {item.category_name}
                        </span>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-gray-900">
                          {CURRENCY_SYMBOLS[currency]}
                          {amount.toFixed(2)}
                        </p>
                        <p className="text-xs text-gray-500">
                          {percentage.toFixed(1)}%
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        }
      )}
    </div>
  );
}
