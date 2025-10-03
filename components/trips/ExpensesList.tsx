"use client";

import { useState } from "react";
import { getCategoryIcon } from "@/utils/categories";

interface ExpensesListProps {
  expenses: any[];
  categories: any[];
  isOwner: boolean;
  onAddExpense: () => void;
  onUpdate: () => void;
}

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: "$",
  RUB: "₽",
  EUR: "€",
  JPY: "¥",
  UAH: "₴",
};

export function ExpensesList({
  expenses,
  categories,
  isOwner,
  onAddExpense,
  onUpdate,
}: ExpensesListProps) {
  const [expandedExpenses, setExpandedExpenses] = useState<Set<string>>(
    new Set()
  );
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const toggleExpense = (id: string) => {
    const newExpanded = new Set(expandedExpenses);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedExpenses(newExpanded);
  };

  const handleDelete = async (expenseId: string) => {
    if (!confirm("Are you sure you want to delete this expense?")) return;

    setDeletingId(expenseId);
    try {
      const response = await fetch(
        `/api/trips/${expenses[0]?.trip_id}/expenses?expenseId=${expenseId}`,
        { method: "DELETE" }
      );

      if (response.ok) {
        onUpdate();
      }
    } catch (error) {
      console.error("Delete error:", error);
    } finally {
      setDeletingId(null);
    }
  };

  const getCategoryName = (categoryId: string) => {
    return categories.find((c) => c.id === categoryId)?.name || "Unknown";
  };

  const getCategoryColor = (categoryId: string) => {
    return categories.find((c) => c.id === categoryId)?.color || "#3B82F6";
  };

  // Group expenses by category
  const groupedExpenses = expenses
    .filter((e) => !e.parent_expense_id)
    .reduce((acc, expense) => {
      const categoryId = expense.category_id;
      if (!acc[categoryId]) {
        acc[categoryId] = [];
      }
      acc[categoryId].push(expense);
      return acc;
    }, {} as Record<string, any[]>);

  const getSubExpenses = (parentId: string) => {
    return expenses.filter((e) => e.parent_expense_id === parentId);
  };

  if (expenses.length === 0 && !isOwner) {
    return (
      <div className="bg-white rounded-2xl p-8 shadow-sm text-center">
        <svg
          className="w-16 h-16 text-gray-300 mx-auto mb-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
        <p className="text-gray-500">No expenses recorded yet</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Expenses</h2>
          {isOwner && (
            <button
              onClick={onAddExpense}
              className="px-4 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors"
            >
              + Add Expense
            </button>
          )}
        </div>
      </div>

      <div className="p-6">
        {categories.map((category) => {
          const categoryExpenses = groupedExpenses[category.id] || [];
          if (categoryExpenses.length === 0) return null;

          const Icon = getCategoryIcon(category.name);

          return (
            <div key={category.id} className="mb-6 last:mb-0">
              <div className="flex items-center gap-2 mb-3">
                <div
                  className="p-1.5 rounded-lg"
                  style={{ backgroundColor: `${category.color}20` }}
                >
                  <Icon size={18} style={{ color: category.color }} />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {category.name}
                </h3>
              </div>

              <div className="space-y-2">
                {categoryExpenses.map((expense: any) => {
                  const subExpenses = getSubExpenses(expense.id);
                  const hasSubExpenses = subExpenses.length > 0;
                  const isExpanded = expandedExpenses.has(expense.id);

                  return (
                    <div
                      key={expense.id}
                      className="border border-gray-200 rounded-lg"
                    >
                      <div className="p-4 hover:bg-gray-50 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3 flex-1">
                            {hasSubExpenses && (
                              <button
                                onClick={() => toggleExpense(expense.id)}
                                className="text-gray-400 hover:text-gray-600"
                              >
                                <svg
                                  className={`w-5 h-5 transition-transform ${
                                    isExpanded ? "rotate-90" : ""
                                  }`}
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M9 5l7 7-7 7"
                                  />
                                </svg>
                              </button>
                            )}
                            <div className="flex-1">
                              <p className="font-medium text-gray-900">
                                {expense.name}
                              </p>
                              {expense.notes && (
                                <p className="text-sm text-gray-500 mt-1">
                                  {expense.notes}
                                </p>
                              )}
                              <p className="text-xs text-gray-400 mt-1">
                                {new Date(
                                  expense.expense_date
                                ).toLocaleDateString()}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <p className="text-lg font-bold text-gray-900">
                              {CURRENCY_SYMBOLS[expense.currency]}
                              {parseFloat(expense.amount).toFixed(2)}
                            </p>
                            {isOwner && (
                              <button
                                onClick={() => handleDelete(expense.id)}
                                disabled={deletingId === expense.id}
                                className="text-red-500 hover:text-red-700 disabled:opacity-50"
                              >
                                <svg
                                  className="w-5 h-5"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                  />
                                </svg>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Sub-expenses */}
                      {hasSubExpenses && isExpanded && (
                        <div className="border-t border-gray-200 bg-gray-50 p-4">
                          <div className="space-y-2">
                            {subExpenses.map((subExpense) => (
                              <div
                                key={subExpense.id}
                                className="flex items-center justify-between pl-6"
                              >
                                <div className="flex-1">
                                  <p className="text-sm font-medium text-gray-700">
                                    {subExpense.name}
                                  </p>
                                  {subExpense.notes && (
                                    <p className="text-xs text-gray-500 mt-1">
                                      {subExpense.notes}
                                    </p>
                                  )}
                                </div>
                                <div className="flex items-center gap-3">
                                  <p className="text-sm font-semibold text-gray-900">
                                    {CURRENCY_SYMBOLS[subExpense.currency]}
                                    {parseFloat(subExpense.amount).toFixed(2)}
                                  </p>
                                  {isOwner && (
                                    <button
                                      onClick={() =>
                                        handleDelete(subExpense.id)
                                      }
                                      disabled={deletingId === subExpense.id}
                                      className="text-red-500 hover:text-red-700 disabled:opacity-50"
                                    >
                                      <svg
                                        className="w-4 h-4"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth={2}
                                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                        />
                                      </svg>
                                    </button>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {Object.keys(groupedExpenses).length === 0 && isOwner && (
          <div className="text-center py-12">
            <svg
              className="w-16 h-16 text-gray-300 mx-auto mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <p className="text-gray-500 mb-4">No expenses yet</p>
            <button
              onClick={onAddExpense}
              className="px-6 py-3 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors"
            >
              Add Your First Expense
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
