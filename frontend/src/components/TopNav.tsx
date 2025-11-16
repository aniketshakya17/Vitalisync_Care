import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import { useJwtAuth } from "@/hooks/useJwtAuth";

export default function TopNav() {
  const { user, logout } = useJwtAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="sticky top-0 bg-white/90 backdrop-blur shadow-sm border-b z-30">
      <div className="max-w-7xl mx-auto flex flex-wrap gap-3 justify-between items-center px-6 py-3">
        <h1 className="text-xl font-semibold cursor-pointer" onClick={() => navigate("/")}>
          VitaliSync Care
        </h1>

        <div className="flex flex-wrap gap-2 items-center text-sm">
          <Button
            variant={isActive("/") ? "default" : "ghost"}
            size="sm"
            onClick={() => navigate("/")}
          >
            Home
          </Button>
          <Button
            variant={isActive("/patient-signup") ? "default" : "ghost"}
            size="sm"
            onClick={() => navigate("/patient-signup")}
          >
            Patient Form
          </Button>
          <Button
            variant={isActive("/patient-triage") ? "default" : "ghost"}
            size="sm"
            onClick={() => navigate("/patient-triage")}
          >
            Triage
          </Button>
          {/* Doctors dropdown with specializations */}
          <div className="relative group">
            <Button
              variant={isActive("/doctors") ? "default" : "ghost"}
              size="sm"
              onClick={() => navigate("/doctors")}
            >
              Doctors
            </Button>
            <div className="hidden group-hover:block absolute right-0 mt-2 w-64 rounded-xl border bg-white shadow-lg z-40">
              <div className="px-4 py-3 border-b text-xs font-semibold text-slate-600">
                Available Doctors &amp; Specializations
              </div>
              <div className="max-h-80 overflow-auto py-2 text-xs text-slate-700">
                <div className="px-4 py-1">
                  <span className="font-semibold">Cardiology</span> – heart-related issues, chest pain, high BP, irregular heartbeat.
                </div>
                <div className="px-4 py-1">
                  <span className="font-semibold">Pulmonology</span> – breathing problems, low SpO₂, asthma, lung infections.
                </div>
                <div className="px-4 py-1">
                  <span className="font-semibold">Neurology</span> – dizziness, seizures, fainting, stroke-like symptoms.
                </div>
                <div className="px-4 py-1">
                  <span className="font-semibold">General Medicine</span> – fever, common infections, weakness, minor illnesses.
                </div>
                <div className="px-4 py-1">
                  <span className="font-semibold">Gastroenterology</span> – stomach pain, vomiting, digestion issues.
                </div>
                <div className="px-4 py-1">
                  <span className="font-semibold">Orthopedics</span> – fractures, joint pain, muscle injuries.
                </div>
                <div className="px-4 py-1">
                  <span className="font-semibold">Emergency Medicine</span> – severe trauma, multiple abnormal vitals.
                </div>
                <div className="px-4 py-1">
                  <span className="font-semibold">Ophthalmology</span> – eye pain, irritation, blurred vision.
                </div>
                <div className="px-4 py-1">
                  <span className="font-semibold">ENT</span> – throat pain, ear infections, sinus issues.
                </div>
                <div className="px-4 py-1">
                  <span className="font-semibold">Pediatrics</span> – child and newborn care.
                </div>
                <div className="px-4 py-1 pb-2">
                  <span className="font-semibold">Dermatology</span> – skin issues, rashes, allergies.
                </div>
              </div>
            </div>
          </div>
          <Button
            variant={isActive("/patient-dashboard") ? "default" : "ghost"}
            size="sm"
            onClick={() => navigate("/patient-dashboard")}
          >
            Patient
          </Button>
          <Button
            variant={isActive("/patient-prescriptions") ? "default" : "ghost"}
            size="sm"
            onClick={() => navigate("/patient-prescriptions")}
          >
            Prescriptions
          </Button>

          {user ? (
            <Button variant="outline" size="sm" onClick={logout}>
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          ) : (
            <Button
              variant={isActive("/login") ? "default" : "outline"}
              size="sm"
              onClick={() => navigate("/login")}
            >
              Login
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
}
