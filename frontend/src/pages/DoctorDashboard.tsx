import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useJwtAuth } from '@/hooks/useJwtAuth';
import api from '@/api/client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

import DoctorEmergencyPopup from '@/components/DoctorEmergencyPopup';
import AlertsPanel from '@/components/AlertsPanel';

import {
  Loader2,
  LogOut,
  Calendar,
  MapPin,
  Stethoscope,
  IndianRupee,
  Users,
  ShieldCheck
} from 'lucide-react';

import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';

/* -----------------------------------------------------------
   ✅ Premium Light Medical Dashboard — Option B+
   ----------------------------------------------------------- */

export default function DoctorDashboard() {
  const { user, logout } = useJwtAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState<any>(null);
  const [docProfile, setDocProfile] = useState<any>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [slots, setSlots] = useState<any[]>([]);

  const [slotStart, setSlotStart] = useState('');
  const [slotEnd, setSlotEnd] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  /* -----------------------------------------------------------
     ✅ Auth Redirect
     ----------------------------------------------------------- */
  useEffect(() => {
    if (!user || user.role !== 'doctor') navigate('/login');
  }, [user]);

  /* -----------------------------------------------------------
     ✅ Load doctor data
     ----------------------------------------------------------- */
  useEffect(() => {
    if (user) {
      fetchProfile();
      fetchSlots();
      fetchAppointments();
    }
  }, [user]);

  const fetchProfile = async () => {
    const me = await api.get('/users/me');
    setProfile(me.data.user);

    const prof = await api.get('/doctors/profile');
    setDocProfile(prof.data.profile);
  };

  const fetchSlots = async () => {
    const res = await api.get('/doctors/slots');
    setSlots(res.data.slots || []);
  };

  const fetchAppointments = async () => {
    const res = await api.get('/appointments');
    setAppointments(res.data.appointments || []);
  };

  /* -----------------------------------------------------------
     ✅ Slot CRUD
     ----------------------------------------------------------- */
  const addSlot = async () => {
    setSaving(true);
    try {
      await api.post('/doctors/slots', { start: slotStart, end: slotEnd });
      setSlotStart('');
      setSlotEnd('');
      fetchSlots();
    } finally {
      setSaving(false);
    }
  };

  const updateSlot = async (id: string, start: string, end: string) => {
    setSaving(true);
    try {
      await api.put(`/doctors/slots/${id}`, { start, end });
      fetchSlots();
    } finally {
      setSaving(false);
    }
  };

  const deleteSlot = async (id: string) => {
    setSaving(true);
    try {
      await api.delete(`/doctors/slots/${id}`);
      fetchSlots();
    } finally {
      setSaving(false);
    }
  };

  /* -----------------------------------------------------------
     ✅ Loading State
     ----------------------------------------------------------- */
  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  /* -----------------------------------------------------------
     ✅ Pending Approval
     ----------------------------------------------------------- */
  if (!profile.isApproved) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-sky-50 to-indigo-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md text-center shadow-lg">
          <CardHeader>
            <CardTitle>Account Pending Approval</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              Your doctor account is under review. You’ll be notified once it's approved.
            </p>
            <Button variant="outline" onClick={logout}>
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </CardContent>
        </Card>

        <AlertsPanel />
      </div>
    );
  }

  /* -----------------------------------------------------------
     ✅ Actual Dashboard
     ----------------------------------------------------------- */
  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f8fbff,45%,#eef5ff)]">
      <DoctorEmergencyPopup userId={user.userId} />

      <div className="max-w-7xl mx-auto px-6 py-10 space-y-10">
        {/* ✅ Live Alerts from Fog Node */}
        <AlertsPanel />

        {/* ✅ Profile Card */}
        <Card className="rounded-3xl shadow-sm border relative overflow-hidden">
          {/* Background gradient flare */}
          <div className="absolute inset-x-0 -top-20 h-40 bg-gradient-to-r from-sky-300/50 via-blue-400/40 to-indigo-300/40 blur-2xl" />

          <CardContent className="relative z-10 pt-8">
            <div className="flex flex-col lg:flex-row gap-8 lg:items-center">
              
              {/* ✅ Avatar with Hover Upload Overlay */}
              <div className="relative group w-fit mx-auto lg:mx-0">
                <Avatar className="h-32 w-32 rounded-full shadow-lg ring-4 ring-white">
                  <AvatarImage
                    src={docProfile?.avatarUrl || ''}
                    alt="Doctor"
                    className="object-cover"
                  />
                  <AvatarFallback className="text-3xl bg-gradient-to-br from-blue-300 to-cyan-300 text-white">
                    {profile?.name?.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>

                {/* Upload overlay */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center rounded-full cursor-pointer">
                  <label className="text-white text-xs bg-white/20 backdrop-blur px-3 py-1 rounded-md border border-white/40 cursor-pointer">
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const form = new FormData();
                        form.append("avatar", file);
                        setUploading(true);

                        try {
                          await api.post("/doctors/profile/avatar", form, {
                            headers: { "Content-Type": "multipart/form-data" }
                          });
                          fetchProfile();
                        } finally {
                          setUploading(false);
                        }
                      }}
                    />
                  </label>
                </div>
              </div>

              {/* ✅ Doctor Info */}
              <div className="flex-1">
                <h2 className="text-2xl font-bold">Dr. {profile.name}</h2>

                <div className="mt-2 space-y-1 text-slate-600">
                  <div className="flex items-center gap-2">
                    <Stethoscope className="h-4 w-4 text-blue-600" />
                    <span>{docProfile?.specialization || "General Physician"}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-blue-600" />
                    <span>{docProfile?.clinicAddress || "Clinic address not set"}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <IndianRupee className="h-4 w-4 text-blue-600" />
                    <span>Consultation Fee: ₹{docProfile?.consultationFee ?? 0}</span>
                  </div>
                </div>

                {docProfile?.bio && (
                  <p className="mt-3 text-sm text-slate-600 max-w-xl">{docProfile.bio}</p>
                )}

                {/* ✅ Stats */}
                <div className="mt-5 grid grid-cols-3 gap-4 max-w-xs">
                  <div className="rounded-xl border bg-white p-3 text-center shadow-sm">
                    <p className="text-xs text-slate-500">Today</p>
                    <p className="text-lg font-semibold">
                      {appointments.filter(a => a.status === "scheduled").length}
                    </p>
                  </div>

                  <div className="rounded-xl border bg-white p-3 text-center shadow-sm">
                    <p className="text-xs text-slate-500">Patients</p>
                    <p className="text-lg font-semibold">
                      {new Set(appointments.map(a => a.patientId)).size}
                    </p>
                  </div>

                  <div className="rounded-xl border bg-white p-3 text-center shadow-sm">
                    <p className="text-xs text-slate-500">Secure</p>
                    <div className="text-lg font-semibold flex justify-center items-center gap-1">
                      <ShieldCheck className="h-4 w-4 text-emerald-600" /> AES
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ✅ Appointments */}
        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-blue-600" />
              Your Appointments
            </CardTitle>
          </CardHeader>

          <CardContent>
            {appointments.length === 0 ? (
              <p className="text-muted-foreground">No appointments scheduled</p>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {appointments.map((a: any) => (
                  <div key={a._id} className="p-4 bg-white border rounded-xl shadow-sm">
                    <div className="flex justify-between">
                      <span className="font-medium">#{a._id.slice(-6)}</span>
                      <span
                        className={`text-xs px-2 py-1 rounded-full capitalize ${
                          a.status === "scheduled"
                            ? "bg-blue-50 text-blue-700"
                            : a.status === "completed"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {a.status}
                      </span>
                    </div>

                    {a?.patient?.name && (
                      <div className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                        <Users className="h-4 w-4" />
                        {a.patient.name}
                      </div>
                    )}

                    <div className="mt-1 text-xs text-slate-500">
                      {new Date(a?.time).toLocaleString()}
                    </div>

                    <div className="mt-2 text-sm text-slate-600">Fee: ₹{a.fee || 0}</div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* ✅ Slots Manager */}
        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <CardTitle>Manage Availability (Slots)</CardTitle>
          </CardHeader>

          <CardContent className="space-y-5">
            {/* Slot Input */}
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm">Start</label>
                <Input type="datetime-local" value={slotStart} onChange={(e) => setSlotStart(e.target.value)} />
              </div>
              <div>
                <label className="text-sm">End</label>
                <Input type="datetime-local" value={slotEnd} onChange={(e) => setSlotEnd(e.target.value)} />
              </div>
              <Button className="mt-6" disabled={!slotStart || !slotEnd || saving} onClick={addSlot}>
                {saving ? <Loader2 className="mr-2 w-4 h-4 animate-spin" /> : "Add Slot"}
              </Button>
            </div>

            {/* Slot List */}
            <div className="grid md:grid-cols-2 gap-3">
              {slots.length === 0 && (
                <p className="text-muted-foreground text-sm">No slots added</p>
              )}

              {slots.map((s: any) => (
                <div key={s._id} className="p-3 bg-white border rounded-xl flex justify-between items-center shadow-sm">
                  <div className="text-sm">
                    <p><b>From:</b> {new Date(s.start).toLocaleString()}</p>
                    <p><b>To:</b> {new Date(s.end).toLocaleString()}</p>
                    <p className="text-xs text-slate-500">
                      {s.isBooked ? "Booked" : "Available"}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" disabled={s.isBooked} onClick={() => updateSlot(s._id, s.start, s.end)}>Edit</Button>
                    <Button variant="destructive" size="sm" disabled={s.isBooked} onClick={() => deleteSlot(s._id)}>Delete</Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
