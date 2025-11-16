import { useState } from 'react';
import api from '@/api/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Plus, Trash2 } from 'lucide-react';

const DoctorPrescription = () => {
  const [appointmentId, setAppointmentId] = useState('');
  const [advices, setAdvices] = useState('');
  const [medications, setMedications] = useState([{ name: '', dosage: '', frequency: '', duration: '' }]);
  const [saving, setSaving] = useState(false);

  const addMed = () => setMedications((m) => [...m, { name: '', dosage: '', frequency: '', duration: '' }]);
  const removeMed = (idx: number) => setMedications((m) => m.filter((_, i) => i !== idx));
  const editMed = (idx: number, field: string, value: string) => {
    setMedications((m) => m.map((it, i) => i === idx ? { ...it, [field]: value } : it));
  };

  const save = async () => {
    setSaving(true);
    try {
      await api.post('/prescriptions', { appointmentId, medications, advices });
      setAdvices('');
      setMedications([{ name: '', dosage: '', frequency: '', duration: '' }]);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Create/Update Prescription</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm">Appointment ID</label>
            <Input value={appointmentId} onChange={(e) => setAppointmentId(e.target.value)} placeholder="Enter appointment ID" />
          </div>
          <div className="space-y-2">
            <label className="text-sm">Medications</label>
            <div className="space-y-3">
              {medications.map((m, idx) => (
                <div key={idx} className="grid grid-cols-5 gap-2 items-center">
                  <Input placeholder="Name" value={m.name} onChange={(e) => editMed(idx, 'name', e.target.value)} />
                  <Input placeholder="Dosage" value={m.dosage} onChange={(e) => editMed(idx, 'dosage', e.target.value)} />
                  <Input placeholder="Frequency" value={m.frequency} onChange={(e) => editMed(idx, 'frequency', e.target.value)} />
                  <Input placeholder="Duration" value={m.duration} onChange={(e) => editMed(idx, 'duration', e.target.value)} />
                  <Button variant="destructive" size="icon" onClick={() => removeMed(idx)}><Trash2 className="h-4 w-4" /></Button>
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={addMed}><Plus className="h-4 w-4 mr-1" /> Add medication</Button>
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm">Advices</label>
            <Textarea value={advices} onChange={(e) => setAdvices(e.target.value)} rows={3} />
          </div>
          <Button onClick={save} disabled={saving || !appointmentId}>
            {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
            Save Prescription
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default DoctorPrescription;


