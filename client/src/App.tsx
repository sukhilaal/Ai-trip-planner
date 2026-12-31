import React, { useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { Layout } from "@/components/Layout";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { RunwaySplash } from "@/components/RunwaySplash";
import { LandingPage } from "@/pages/LandingPage";
import { LoginPage } from "@/pages/LoginPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { PlanTripPage } from "@/pages/PlanTripPage";
import { TripDetailsPage } from "@/pages/TripDetailsPage";
import { MyTripsPage } from "@/pages/MyTripsPage";
import { BuyCoinsPage } from "@/pages/BuyCoinsPage";
import { TransactionsPage } from "@/pages/TransactionsPage";
import { TravelGuidesPage } from "@/pages/TravelGuidesPage";
import { PackageDetailsPage } from "@/pages/PackageDetailsPage";
import { ProfilePage } from "@/pages/ProfilePage";
import { AdminDashboardPage } from "@/pages/AdminDashboardPage";
import { NotFoundPage } from "@/pages/NotFoundPage";

export const App: React.FC = () => {
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem("trip-ai-splash-seen") !== "1";
    } catch {
      return true;
    }
  });

  const handleFinishSplash = () => {
    try {
      sessionStorage.setItem("trip-ai-splash-seen", "1");
    } catch {
      // ignore storage errors
    }
    setShowSplash(false);
  };

  return (
    <AuthProvider>
      {showSplash && <RunwaySplash onFinish={handleFinishSplash} />}
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/coins" element={<BuyCoinsPage />} />
            <Route path="/guides" element={<TravelGuidesPage />} />
            <Route path="/guides/:id" element={<PackageDetailsPage />} />
            <Route
              path="/shared/:token"
              element={<TripDetailsPage isSharedView />}
            />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/plan"
              element={
                <ProtectedRoute>
                  <PlanTripPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/trips"
              element={
                <ProtectedRoute>
                  <MyTripsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/trips/:id"
              element={
                <ProtectedRoute>
                  <TripDetailsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/transactions"
              element={
                <ProtectedRoute>
                  <TransactionsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute adminOnly>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
