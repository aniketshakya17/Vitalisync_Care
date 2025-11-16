import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "@/api/client";
import { useJwtAuth } from "@/hooks/useJwtAuth";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import { toast } from "@/hooks/use-toast";
import { Loader2, Camera } from "lucide-react";

const specializations = [
  { value: "cardiologist", label: "Cardiologist" },
  { value: "endocrinologist", label: "Endocrinologist" },
  { value: "orthopedic", label: "Orthopedic" },
  { value: "ophthalmologist", label: "Ophthalmologist" },
  { value: "general_physician", label: "General Physician" },
  { value: "other", label: "Other" },
];

export default function DoctorSignup() {
  const navigate = useNavigate();
  const { register } = useJwtAuth();

  const [loading, setLoading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    phone: "",
    specialization: "",
    qualification: "",
    experience: "",
    location: "",
    consultationFee: "",
  });

  /* ✅ Signup Handler */
  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // ✅ Step 1 — Auth
      await register({
        name: formData.fullName,
        email: formData.email,
        password: formData.password,
        role: "doctor",
      });

      // ✅ Step 2 — Doctor Profile
      await api.post("/doctors/profile", {
        specialization: formData.specialization,
        yearsOfExperience: Number(formData.experience) || 0,
        licenseNumber: formData.qualification,
        clinicAddress: formData.location,
        consultationFee: Number(formData.consultationFee) || 0,
        bio: "",
      });

      // ✅ Step 3 — Upload Avatar
      if (avatarFile) {
        const fd = new FormData();
        fd.append("avatar", avatarFile);
        await api.post("/doctors/profile/avatar", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      toast({
        title: "Registration Submitted 🎉",
        description: "Profile created. Awaiting admin approval.",
      });

      navigate("/login");
    } catch (err: any) {
      toast({
        title: "Error",
        description: err?.response?.data?.message || "Registration failed",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  /* ✅ Avatar Preview */
  const handlePhotoUpload = (file: File | null) => {
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-5 bg-[linear-gradient(180deg,#f8fbff,40%,#eef5ff)]">

      <Card className="w-full max-w-2xl rounded-3xl shadow-lg border overflow-hidden bg-white">

        {/* ✅ HEADER - Properly spaced */}
        <div className="relative h-48 bg-gradient-to-r from-sky-300/40 via-blue-400/40 to-indigo-300/40 flex flex-col items-center justify-center">
          <h2 className="text-3xl font-bold text-slate-800 tracking-tight drop-shadow-sm">
            Doctor Registration
          </h2>
          <p className="mt-1 text-sm text-slate-700">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-blue-700 font-medium underline underline-offset-2 hover:text-blue-900"
            >
              Sign in
            </Link>
          </p>
          <br></br><br></br>

          {/* ✅ Avatar perfectly centered */}
          <div className="absolute -bottom-14">
            <label className="relative cursor-pointer group">
              <div className="h-32 w-32 rounded-full border-4 border-white shadow-xl overflow-hidden bg-white">
                {avatarPreview ? (
                  <img src={avatarPreview} className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full bg-gradient-to-br from-blue-300 to-cyan-300 flex items-center justify-center text-white text-2xl font-semibold">
                    DR
                  </div>
                )}
              </div>

              {/* Hover upload overlay */}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center rounded-full">
                <Camera className="h-7 w-7 text-white" />
              </div>

              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handlePhotoUpload(e.target.files?.[0] || null)}
              />
            </label>
          </div>
        </div>

        {/* ✅ SPACE SO FORM DOES NOT TOUCH AVATAR */}
        <div className="mt-20"></div>

        <CardContent className="px-8 pb-10">

          {/* ✅ FORM */}
          <form onSubmit={handleSignup} className="space-y-5">

            {/* Full Name */}
            <div>
              <Label>Full Name</Label>
              <Input
                required
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              />
            </div>

            {/* Email + Password */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Email</Label>
                <Input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
              <div>
                <Label>Password</Label>
                <Input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
              </div>
            </div>

            {/* Phone + Specialization */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Phone</Label>
                <Input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>

              <div>
                <Label>Specialization</Label>
                <Select
                  value={formData.specialization}
                  onValueChange={(value) => setFormData({ ...formData, specialization: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select specialization" />
                  </SelectTrigger>
                  <SelectContent>
                    {specializations.map((spec) => (
                      <SelectItem key={spec.value} value={spec.value}>
                        {spec.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Qualification */}
            <div>
              <Label>Qualification</Label>
              <Input
                placeholder="MBBS, MD, etc."
                value={formData.qualification}
                onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                required
              />
            </div>

            {/* Experience + Location + Fee */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Experience (years)</Label>
                <Input
                  type="number"
                  value={formData.experience}
                  onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                />
              </div>
              <div>
                <Label>Location</Label>
                <Input
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                />
              </div>
              <div>
                <Label>Consultation Fee (₹)</Label>
                <Input
                  type="number"
                  value={formData.consultationFee}
                  onChange={(e) =>
                    setFormData({ ...formData, consultationFee: e.target.value })
                  }
                />
              </div>
            </div>

            {/* ✅ Submit Button */}
            <Button
              type="submit"
              className="w-full h-11 text-base rounded-xl mt-2"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin mr-2" />
                  Creating Account...
                </>
              ) : (
                "Register as Doctor"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
