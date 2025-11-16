import { useEffect, useState } from 'react';
import api from '@/api/client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Download } from 'lucide-react';

const PatientPrescriptions = () => {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [prescMap, setPrescMap] = useState<Record<string, any>>({});

  useEffect(() => {
    api.get('/appointments').then(({ data }) => {
      setAppointments(data.appointments || []);
    }).finally(() => setLoading(false));
  }, []);

  const loadPrescription = async (appointmentId: string) => {
    const { data } = await api.get(`/prescriptions/appointment/${appointmentId}`);
    setPrescMap((m) => ({ ...m, [appointmentId]: data.prescription || null }));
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
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Your Prescriptions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {appointments.length ? appointments.map((a) => (
              <div key={a._id} className="p-3 border rounded">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">Appointment {a._id}</div>
                    <div className="text-xs text-muted-foreground capitalize">Status: {a.status}</div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => loadPrescription(a._id)}>
                      Load
                    </Button>
                    {prescMap[a._id]?._id && (
                      <a href={`/api/prescriptions/${prescMap[a._id]._id}/pdf`} target="_blank" rel="noreferrer">
                        <Button size="sm">
                          <Download className="h-4 w-4 mr-1" /> PDF
                        </Button>
                      </a>
                    )}
                  </div>
                </div>
                {prescMap[a._id] && (
                  <div className="mt-3 text-sm">
                    {(prescMap[a._id].medications || []).map((m: any, i: number) => (
                      <div key={i} className="border rounded p-2 mb-2">
                        <div><strong>{m.name}</strong></div>
                        <div>Dosage: {m.dosage}</div>
                        <div>Frequency: {m.frequency}</div>
                        <div>Duration: {m.duration}</div>
                        {m.notes && <div>Notes: {m.notes}</div>}
                      </div>
                    ))}
                    {prescMap[a._id].advices && <div><strong>Advices:</strong> {prescMap[a._id].advices}</div>}
                  </div>
                )}
              </div>
            )) : <p className="text-sm text-muted-foreground">No appointments found</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PatientPrescriptions;


