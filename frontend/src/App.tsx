import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { RuleProvider } from '@/context/RuleContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { MyRequestsPage } from '@/pages/MyRequestsPage';
import { ApprovalsPage } from '@/pages/ApprovalsPage';
import { ReportsPage } from '@/pages/ReportsPage';
import { AdminDashboardPage } from '@/pages/AdminDashboardPage';
import { SubmitRequestPage } from '@/pages/SubmitRequestPage';
import { Toaster } from '@/components/ui/sonner';
import { GlobalBackground } from '@/components/GlobalBackground';
import '@/App.css';

function App() {
  return (
    <AuthProvider>
      <RuleProvider>
        <BrowserRouter>
          <GlobalBackground />
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route
                path="my-requests"
                element={
                  <ProtectedRoute allowedRoles={['employee', 'manager']}>
                    <MyRequestsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="submit-request"
                element={
                  <ProtectedRoute allowedRoles={['employee', 'manager']}>
                    <SubmitRequestPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="approvals"
                element={
                  <ProtectedRoute allowedRoles={['manager', 'admin']}>
                    <ApprovalsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="reports"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <ReportsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />
            </Route>

            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </BrowserRouter>
        <Toaster position="top-right" richColors closeButton offset={16} />
      </RuleProvider>
    </AuthProvider>
  );
}

export default App;
