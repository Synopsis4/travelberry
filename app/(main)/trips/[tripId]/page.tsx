"use client";

import { use, useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { TripHeader } from "@/components/trips/TripHeader";
import { ExpensesChart } from "@/components/trips/ExpensesChart";
import { ExpensesList } from "@/components/trips/ExpensesList";
import { AddExpenseModal } from "@/components/trips/AddExpenseModal";
import { EditTripModal } from "@/components/trips/EditTripModal";

interface TripData {
  trip: any;
  categories: any[];
  expenses: any[];
  summary: any[];
}

export default function TripPage({
  params,
}: {
  params: Promise<{ tripId: string }>;
}) {
  const { tripId } = use(params);
  const [tripData, setTripData] = useState<TripData | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showEditTrip, setShowEditTrip] = useState(false);

  useEffect(() => {
    loadTrip();
    checkOwnership();
  }, [tripId]);

  const checkOwnership = async () => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setIsOwner(false);
      return;
    }

    const { data: trip } = await supabase
      .from("user_trips")
      .select("user_id")
      .eq("id", tripId)
      .single();

    setIsOwner(trip?.user_id === user.id);
  };

  const loadTrip = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/trips/${tripId}`);
      const data = await response.json();

      if (response.ok) {
        setTripData(data);
      } else {
        console.error("Trip load error:", data.error);
      }
    } catch (error) {
      console.error("Trip load error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-500">Loading trip...</p>
      </div>
    );
  }

  if (!tripData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-500">Trip not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Trip Header */}
        <TripHeader
          trip={tripData.trip}
          isOwner={isOwner}
          onEdit={() => setShowEditTrip(true)}
          onUpdate={loadTrip}
        />

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          {/* Left Side - Expenses List */}
          <div className="lg:col-span-1">
            <ExpensesList
              expenses={tripData.expenses}
              categories={tripData.categories}
              isOwner={isOwner}
              onAddExpense={() => setShowAddExpense(true)}
              onUpdate={loadTrip}
            />
          </div>

          {/* Right Side - Chart */}
          <div className="lg:col-span-2">
            <ExpensesChart
              summary={tripData.summary}
              categories={tripData.categories}
            />
          </div>
        </div>
      </div>

      {/* Modals */}
      {showAddExpense && (
        <AddExpenseModal
          tripId={tripId}
          categories={tripData.categories}
          onClose={() => setShowAddExpense(false)}
          onSuccess={() => {
            loadTrip();
            setShowAddExpense(false);
          }}
        />
      )}

      {showEditTrip && (
        <EditTripModal
          trip={tripData.trip}
          onClose={() => setShowEditTrip(false)}
          onSuccess={() => {
            loadTrip();
            setShowEditTrip(false);
          }}
        />
      )}
    </div>
  );
}
