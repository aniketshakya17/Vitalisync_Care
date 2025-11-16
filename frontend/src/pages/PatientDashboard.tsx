import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useJwtAuth } from '@/hooks/useJwtAuth';
import api from '@/api/client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

import {
  Loader2,
  LogOut,
  Calendar,
  FileText,
  User,
  Search,
  Stethoscope,
  MapPin,
} from 'lucide-react';

import PatientEmergencyButton from '@/components/PatientEmergencyButton';

/* -----------------------------------------------------------------
 ✅ Premium Patient Dashboard — Same Style as Doctor (Option B+)
----------------------------------------------------------------- */

const PatientDashboard = () => {
  const { user, logout } = useJwtAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState<any>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [query, setQuery] = useState('');
  const [recommendedSpec, setRecommendedSpec] = useState<string | null>(null);

  const [selectedDoctor, setSelectedDoctor] = useState<any>(null);
  const [slots, setSlots] = useState<any[]>([]);
  const [booking, setBooking] = useState<string | null>(null);

  /* -----------------------------------------------------------
     Auth Redirect
  ----------------------------------------------------------- */
  useEffect(() => {
    if (!user || user.role !== 'patient') navigate('/login');
  }, [user]);

  /* -----------------------------------------------------------
     Fetch Basic Data
  ----------------------------------------------------------- */
  useEffect(() => {
    if (user) {
      fetchProfile();
      fetchAppointments();
    }
  }, [user]);

  // Read recommended specialization from localStorage (set after triage EMERGENCY)
  useEffect(() => {
    try {
      const spec = localStorage.getItem('recommended_specialization');
      if (spec) {
        setRecommendedSpec(spec);
        setQuery(spec);
        localStorage.removeItem('recommended_specialization');
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const fetchProfile = async () => {
    const res = await api.get('/users/me');
    setProfile(res.data.user);
  };

  const fetchAppointments = async () => {
    const res = await api.get('/appointments');
    setAppointments(res.data.appointments || []);
  };

  const searchDoctors = async () => {
    const res = await api.get('/users/doctors', { params: { q: query } });
    setDoctors(res.data.doctors || []);
  };

  const selectDoctor = async (doc: any) => {
    setSelectedDoctor(doc);
    const res = await api.get(`/appointments/doctor/${doc._id}/slots`);
    setSlots(res.data.slots || []);
  };

  const bookAppointment = async (slotId: string) => {
    setBooking(slotId);
    try {
      await api.post('/appointments', { doctorId: selectedDoctor._id, slotId });
      fetchAppointments();
      const updated = await api.get(`/appointments/doctor/${selectedDoctor._id}/slots`);
      setSlots(updated.data.slots || []);
    } finally {
      setBooking(null);
    }
  };

  /* -----------------------------------------------------------
     Loading
  ----------------------------------------------------------- */
  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f8fbff,45%,#eef5ff)]">

      <div className="max-w-7xl mx-auto px-6 py-10 space-y-10">

        {/* ✅ Profile Card with Light Gradient */}
        <Card className="relative overflow-hidden border rounded-3xl shadow-sm">
          <div className="absolute inset-x-0 -top-20 h-44 bg-gradient-to-r from-indigo-300/40 via-blue-300/40 to-sky-300/40 blur-2xl" />

          <CardContent className="relative pt-8 pb-6 z-10">
            <h2 className="text-2xl font-bold">Welcome, {profile.name}</h2>

            <div className="mt-2 text-slate-600 space-y-1">
              <p><b>Email:</b> {profile.email}</p>
            </div>

            <div className="mt-4">
              <PatientEmergencyButton userId={user.userId} />
            </div>
          </CardContent>
        </Card>

        {/* ✅ Upcoming Appointments */}
        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-blue-600" /> Upcoming Appointments
            </CardTitle>
          </CardHeader>

          <CardContent>
            {appointments.length === 0 ? (
              <p className="text-slate-500">No appointments scheduled</p>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {appointments.map((a: any) => (
                  <div key={a._id} className="p-4 bg-white border rounded-xl shadow-sm">
                    <p className="font-medium">#{a._id.slice(-5)}</p>

                    <p className="text-sm mt-1 text-slate-600 capitalize">
                      Status: {a.status}
                    </p>

                    {a?.doctor?.name && (
                      <p className="text-sm text-slate-600 mt-1 flex items-center gap-2">
                        <Stethoscope className="h-4 w-4" /> Dr. {a.doctor.name}
                      </p>
                    )}

                    <p className="text-xs text-slate-500 mt-1">
                      {new Date(a.time).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* ✅ Recommended doctors after emergency triage */}
        {recommendedSpec && (
          <Card className="rounded-2xl shadow-sm border border-blue-100 bg-blue-50/60">
            <CardHeader>
              <CardTitle className="text-sm">Recommended specialists for your recent emergency</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-slate-700 space-y-2">
              <p>
                Based on your last emergency check, we recommend consulting a <b>{recommendedSpec}</b> specialist. You
                can see matching doctors in the list below and book a slot directly.
              </p>
              <Button size="sm" onClick={searchDoctors}>
                Refresh recommended doctors below
              </Button>
            </CardContent>
          </Card>
        )}

        {/* ✅ Doctor Search + Booking */}
        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5 text-blue-600" /> Find Doctors & Book
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">

            {/* Search */}
            <div className="flex gap-2">
              <Input
                placeholder="Search doctor by name or specialization"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <Button onClick={searchDoctors}>Search</Button>
            </div>

            {/* Doctor Results */}
            {doctors.length > 0 && (
              <div className="space-y-3">
                {doctors.map((doc: any) => (
                  <div key={doc._id} className="p-4 border bg-white rounded-xl shadow-sm flex items-center justify-between">
                    <div>
                      <p className="font-medium">{doc.name}</p>
                      <p className="text-xs text-slate-500 capitalize flex items-center gap-1">
                        <Stethoscope className="h-4 w-4" />
                        {(doc.specialization || '').replace('_', ' ')}
                      </p>
                      {doc.clinicAddress && (
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                          <MapPin className="h-4 w-4" /> {doc.clinicAddress}
                        </p>
                      )}
                    </div>

                    <Button variant="outline" size="sm" onClick={() => selectDoctor(doc)}>
                      View Slots
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {/* Slots for Selected Doctor */}
            {selectedDoctor && (
              <div className="space-y-3 pt-4 border-t mt-4">
                <h3 className="font-semibold text-lg">
                  Available Slots – Dr. {selectedDoctor.name}
                </h3>

                {slots.length === 0 ? (
                  <p className="text-slate-500 text-sm">No available slots.</p>
                ) : (
                  <div className="grid md:grid-cols-2 gap-3">
                    {slots.map((slot: any) => (
                      <div key={slot._id} className="p-3 bg-white border rounded-xl shadow-sm flex justify-between items-center">
                        <p className="text-sm text-slate-600">
                          {new Date(slot.start).toLocaleString()} <br />
                          <span className="text-xs">to {new Date(slot.end).toLocaleString()}</span>
                        </p>

                        <Button
                          size="sm"
                          disabled={booking === slot._id}
                          onClick={() => bookAppointment(slot._id)}
                        >
                          {booking === slot._id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            'Book'
                          )}
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* ✅ Medical Records */}
        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-600" /> Medical Records
            </CardTitle>
          </CardHeader>

          <CardContent>
            <p className="text-slate-500">No medical records available</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PatientDashboard;
