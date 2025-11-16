import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { JwtAuthProvider } from "./contexts/JwtAuthContext";
import Index from "./pages/Index";
import Login from "./pages/Login";
import PatientSignup from "./pages/PatientSignup";
import DoctorSignup from "./pages/DoctorSignup";
import PatientDashboard from "./pages/PatientDashboard";
import DoctorDashboard from "./pages/DoctorDashboard";
import DoctorsPage from "./pages/DoctorsPage";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminDashboard from "./pages/AdminDashboard";
import DoctorPrescription from "./pages/DoctorPrescription";
import PatientPrescriptions from "./pages/PatientPrescriptions";
import PatientTriage from "./pages/PatientTriage";
import PatientForm from "./pages/PatientForm.jsx";
import TopNav from "./components/TopNav";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <JwtAuthProvider>
          <TopNav />
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/patient-signup" element={<PatientForm />} />
            <Route path="/doctor-signup" element={<DoctorSignup />} />
            <Route path="/doctors" element={<DoctorsPage />} />
            <Route
              path="/patient-dashboard"
              element={
                <ProtectedRoute roles={["patient"]}>
                  <PatientDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/doctor-dashboard"
              element={
                <ProtectedRoute roles={["doctor"]}>
                  <DoctorDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/doctor-prescription"
              element={
                <ProtectedRoute roles={["doctor"]}>
                  <DoctorPrescription />
                </ProtectedRoute>
              }
            />
            <Route
              path="/patient-prescriptions"
              element={
                <ProtectedRoute roles={["patient"]}>
                  <PatientPrescriptions />
                </ProtectedRoute>
              }
            />
            <Route
              path="/patient-triage"
              element={
                <ProtectedRoute roles={["patient","doctor","admin"]}>
                  <PatientTriage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/patient-form"
              element={
                <ProtectedRoute roles={["patient","doctor","admin"]}>
                  <PatientForm />
                </ProtectedRoute>
              }
            />
            {/* Redirect legacy/typo path to login */}
            <Route path="/patientform" element={<Navigate to="/login" replace />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route
              path="/admin-dashboard"
              element={
                <ProtectedRoute roles={["admin"]}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </JwtAuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
