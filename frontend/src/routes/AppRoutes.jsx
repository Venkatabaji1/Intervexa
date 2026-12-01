import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import MainLayout from '../layouts/MainLayout';
import DashboardLayout from '../layouts/DashboardLayout';

// Route Guards
import ProtectedRoute from './ProtectedRoute';
import PublicOnlyRoute from './PublicOnlyRoute';

// Public Pages
import Home from '../pages/Home';
import Features from '../pages/Features';
import About from '../pages/About';
import Login from '../pages/Login';
import Register from '../pages/Register';

// Authenticated Pages
import Dashboard from '../pages/Dashboard';
import Preparation from '../pages/Preparation';
import MockInterview from '../pages/MockInterview';
import ResumeAnalyzer from '../pages/ResumeAnalyzer';
import AIAssistant from '../pages/AIAssistant';
import Analytics from '../pages/Analytics';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Pages */}
      <Route
        path="/"
        element={
          <MainLayout>
            <Home />
          </MainLayout>
        }
      />
      <Route
        path="/features"
        element={
          <MainLayout>
            <Features />
          </MainLayout>
        }
      />
      <Route
        path="/about"
        element={
          <MainLayout>
            <About />
          </MainLayout>
        }
      />

      {/* Guest Only Auth Pages */}
      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <MainLayout>
              <Login />
            </MainLayout>
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicOnlyRoute>
            <MainLayout>
              <Register />
            </MainLayout>
          </PublicOnlyRoute>
        }
      />

      {/* Authenticated Dashboard */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Dashboard />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      {/* Authenticated Interview Preparation Module */}
      <Route
        path="/preparation"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Preparation />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      {/* Authenticated AI Mock Interview Module */}
      <Route
        path="/mock-interview"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <MockInterview />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      {/* Authenticated AI Resume Analyzer Module */}
      <Route
        path="/resume-analyzer"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <ResumeAnalyzer />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      
      {/* Authenticated AI Interview Assistant Module */}
      <Route
        path="/ai-assistant"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <AIAssistant />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      {/* Authenticated Performance Analytics Module */}
      <Route
        path="/analytics"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Analytics />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Dashboard />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      {/* Fallback 404 Route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
