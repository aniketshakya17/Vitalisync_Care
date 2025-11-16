import { useEffect, useState } from 'react';
import { useJwtAuth } from '@/hooks/useJwtAuth';
import api from '@/api/client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, ShieldCheck, Trash2 } from 'lucide-react';

const AdminDashboard = () => {
  const { user } = useJwtAuth();
  const [doctors, setDoctors] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (user?.role === 'admin') {
      Promise.all([api.get('/users/doctors'), api.get('/users/patients')]).then(([d, p]) => {
        setDoctors(d.data.doctors || []);
        setPatients(p.data.patients || []);
      }).finally(() => setLoading(false));
    }
  }, [user]);

  const approve = async (userId: string) => {
    setBusyId(userId);
    try {
      await api.post(`/users/doctors/${userId}/approve`);
      setDoctors((prev) => prev.map((u) => (u._id === userId ? { ...u, isApproved: true } : u)));
    } finally {
      setBusyId(null);
    }
  };

  const removeUser = async (userId: string, type: 'doctor' | 'patient') => {
    setBusyId(userId);
    try {
      await api.delete(`/users/${userId}`);
      if (type === 'doctor') setDoctors((prev) => prev.filter((u) => u._id !== userId));
      else setPatients((prev) => prev.filter((u) => u._id !== userId));
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Doctors</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {doctors.length ? doctors.map((d) => (
              <div key={d._id} className="p-3 border rounded flex items-center justify-between">
                <div>
                  <div className="font-medium">{d.name} <span className="text-xs text-muted-foreground">({d.email})</span></div>
                  <div className="text-xs text-muted-foreground capitalize">
                    {(d.specialization || '').replace('_',' ')} • {d.isApproved ? 'Approved' : 'Pending'}
                  </div>
                </div>
                <div className="flex gap-2">
                  {!d.isApproved && (
                    <Button size="sm" onClick={() => approve(d._id)} disabled={busyId === d._id}>
                      <ShieldCheck className="h-4 w-4 mr-1" /> Approve
                    </Button>
                  )}
                  <Button size="sm" variant="destructive" onClick={() => removeUser(d._id, 'doctor')} disabled={busyId === d._id}>
                    <Trash2 className="h-4 w-4 mr-1" /> Delete
                  </Button>
                </div>
              </div>
            )) : <p className="text-sm text-muted-foreground">No doctors found</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Patients</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {patients.length ? patients.map((p) => (
              <div key={p._id} className="p-3 border rounded flex items-center justify-between">
                <div>
                  <div className="font-medium">{p.name} <span className="text-xs text-muted-foreground">({p.email})</span></div>
                </div>
                <Button size="sm" variant="destructive" onClick={() => removeUser(p._id, 'patient')} disabled={busyId === p._id}>
                  <Trash2 className="h-4 w-4 mr-1" /> Delete
                </Button>
              </div>
            )) : <p className="text-sm text-muted-foreground">No patients found</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;


