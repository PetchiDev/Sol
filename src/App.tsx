import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

import AuthPage from '@/features/auth/AuthPage'
import AppLayout from '@/layouts/AppLayout'
import { AuthWrapper } from '@/components/common/AuthWrapper'
import { UserDashboard } from '@/features/dashboard/UserDashboard'
import { AdminDashboard } from '@/features/dashboard/AdminDashboard'
import { BreathingExercise } from '@/features/exercises/BreathingExercise'
import { PacingTool } from '@/features/exercises/PacingTool'
import { PracticeModule } from '@/features/exercises/PracticeModule'
import { ProgressPage } from '@/features/dashboard/ProgressPage'

const queryClient = new QueryClient()

const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthWrapper>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<AuthPage />} />
            <Route path="/login" element={<AuthPage />} />
            <Route path="/register" element={<AuthPage />} />
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<UserDashboard />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/breathing" element={<BreathingExercise />} />
              <Route path="/pacing" element={<PacingTool />} />
              <Route path="/practice" element={<PracticeModule />} />
              <Route path="/progress" element={<ProgressPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthWrapper>
    </QueryClientProvider>
  )
}

export default App
