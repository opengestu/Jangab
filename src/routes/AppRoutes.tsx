
import React from "react";
import { Routes, Route } from "react-router-dom";
import { SafeSuspense } from "./SafeSuspense";
import { LoadingFallback } from "./LoadingFallback";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

// Lazy load components
import Index from '@/pages/Index';
import Home from '../pages/Home';
const Login = React.lazy(() => import("@/pages/Login"));
const Register = React.lazy(() => import("@/pages/Register"));
const ForgotPassword = React.lazy(() => import("@/pages/ForgotPassword"));
const ResetPassword = React.lazy(() => import("@/pages/ResetPassword"));
import Dashboard from '@/pages/Dashboard';
const CompanyDashboard = React.lazy(() => import('@/pages/CompanyDashboard'));
const TeacherDashboard = React.lazy(() => import('@/pages/TeacherDashboard'));
const AdminDashboard = React.lazy(() => import('@/pages/AdminDashboard'));
const LearningStyleDiagnostic = React.lazy(() => import("@/pages/LearningStyleDiagnostic"));
import EducationalResources from '@/pages/EducationalResources';
const Simulations = React.lazy(() => import("@/pages/practice/Simulations"));
const Settings = React.lazy(() => import("@/pages/Settings"));
const SimulationView = React.lazy(() => import("@/pages/practice/SimulationView"));
const NotFound = React.lazy(() => import("@/pages/NotFound"));

export const AppRoutes = () => {
  return (
    <SafeSuspense fallback={<LoadingFallback />}>
      <Routes>
  <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/diagnostic" element={<LearningStyleDiagnostic />} />
        <Route path="/learning-style-diagnostic" element={<LearningStyleDiagnostic />} />
  <Route path="/dashboard" element={<Dashboard />} />
  <Route path="/company-dashboard" element={<CompanyDashboard />} />
  <Route path="/teacher-dashboard" element={<TeacherDashboard />} />
  <Route path="/admin-dashboard" element={<AdminDashboard />} />
  <Route path="/educational-resources" element={<EducationalResources />} />
  <Route path="/simulations" element={<Simulations />} />
    <Route path="/settings" element={<Settings />} />
    <Route path="/practice/simulation/:id" element={<SimulationView />} />
    <Route path="*" element={<NotFound />} />
      </Routes>
    </SafeSuspense>
  );
};
