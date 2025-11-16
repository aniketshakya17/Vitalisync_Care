import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '@/api/client';
import { useJwtAuth } from '@/hooks/useJwtAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/hooks/use-toast';
import { Loader2, Heart, Activity, Eye, Droplet, Stethoscope, ArrowRight } from 'lucide-react';

const healthProblems = [
  { id: 'blood_pressure', label: 'Blood Pressure', icon: Activity, specialization: 'cardiologist' },
  { id: 'diabetes', label: 'Diabetes', icon: Droplet, specialization: 'endocrinologist' },
  { id: 'knee_joint_pain', label: 'Knee/Joint Pain', icon: Activity, specialization: 'orthopedic' },
  { id: 'eye_problems', label: 'Eye Problems', icon: Eye, specialization: 'ophthalmologist' },
  { id: 'heart_issues', label: 'Heart Issues', icon: Heart, specialization: 'cardiologist' },
  { id: 'general_checkup', label: 'General Checkup', icon: Stethoscope, specialization: 'general_physician' },
];

const PatientSignup = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const { register } = useJwtAuth();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    phone: '',
    age: '',
    gender: '',
  });
  const [selectedProblems, setSelectedProblems] = useState<string[]>([]);
  const [otherProblem, setOtherProblem] = useState('');
  const [suggestedDoctors, setSuggestedDoctors] = useState<any[]>([]);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (selectedProblems.length === 0) {
      toast({
        title: 'Please select at least one health concern',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);

    try {
      await register({ name: formData.fullName, email: formData.email, password: formData.password, role: 'patient' });
      // Create patient profile
      await api.post('/patients/profile', {
        phone: formData.phone || null,
        age: formData.age ? parseInt(formData.age) : null,
        gender: formData.gender || null,
      });

      // Fetch suggested doctors (basic example)
      const specializations = selectedProblems
        .map(problem => healthProblems.find(p => p.id === problem)?.specialization)
        .filter((spec, index, self) => spec && self.indexOf(spec) === index);
      const doctorsResp = await api.get('/users/doctors');
      const doctors = (doctorsResp.data?.doctors || []).filter((d: any) => !specializations.length || specializations.includes(d.specialization));
      setSuggestedDoctors(doctors.slice(0, 3));

      toast({
        title: 'Account created successfully!',
        description: 'Here are some doctors that can help you.',
      });

      setStep(3);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to create account',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleProblem = (problemId: string) => {
    setSelectedProblems(prev =>
      prev.includes(problemId)
        ? prev.filter(p => p !== problemId)
        : [...prev, problemId]
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl shadow-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold bg-gradient-hero bg-clip-text text-transparent">
            Patient Registration
          </CardTitle>
          <CardDescription>
            {step === 1 && 'Create your account to get started'}
            {step === 2 && 'Tell us about your health concerns'}
            {step === 3 && 'Recommended doctors for you'}
          </CardDescription>
          {step === 1 && (
            <p className="text-sm text-muted-foreground pt-2">
              Already have an account?{' '}
              <Link to="/login" className="text-primary hover:underline font-medium">
                Sign in
              </Link>
            </p>
          )}
        </CardHeader>
        <CardContent>
          {step === 1 && (
            <form onSubmit={(e) => { e.preventDefault(); setStep(2); }} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="John Doe"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="john@example.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="••••••••"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone (Optional)</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+1234567890"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="age">Age (Optional)</Label>
                  <Input
                    id="age"
                    type="number"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    placeholder="30"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="gender">Gender (Optional)</Label>
                <Input
                  id="gender"
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  placeholder="Male/Female/Other"
                />
              </div>
              <Button type="submit" className="w-full">
                Next <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleSignup} className="space-y-6">
              <div className="space-y-4">
                <Label className="text-base">Select your health concerns:</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {healthProblems.map((problem) => {
                    const Icon = problem.icon;
                    return (
                      <div
                        key={problem.id}
                        className={`flex items-center space-x-3 p-4 rounded-lg border-2 transition-all ${
                          selectedProblems.includes(problem.id)
                            ? 'border-primary bg-primary/5'
                            : 'border-border hover:border-primary/50'
                        }`}
                      >
                        <Checkbox
                          checked={selectedProblems.includes(problem.id)}
                          onCheckedChange={() => toggleProblem(problem.id)}
                        />
                        <Icon className="h-5 w-5 text-primary" />
                        <Label className="cursor-pointer flex-1" onClick={() => toggleProblem(problem.id)}>
                          {problem.label}
                        </Label>
                      </div>
                    );
                  })}
                  <div
                    className={`flex items-center space-x-3 p-4 rounded-lg border-2 transition-all ${
                      selectedProblems.includes('other')
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <Checkbox
                      checked={selectedProblems.includes('other')}
                      onCheckedChange={() => toggleProblem('other')}
                    />
                    <Stethoscope className="h-5 w-5 text-primary" />
                    <Label className="cursor-pointer flex-1" onClick={() => toggleProblem('other')}>
                      Other
                    </Label>
                  </div>
                </div>

                {selectedProblems.includes('other') && (
                  <div className="space-y-2">
                    <Label htmlFor="otherProblem">Please describe your concern</Label>
                    <Textarea
                      id="otherProblem"
                      value={otherProblem}
                      onChange={(e) => setOtherProblem(e.target.value)}
                      placeholder="Describe your health concern..."
                      rows={3}
                    />
                  </div>
                )}
              </div>

              <div className="flex gap-3">
                <Button type="button" variant="outline" onClick={() => setStep(1)} className="flex-1">
                  Back
                </Button>
                <Button type="submit" disabled={loading} className="flex-1">
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating Account...
                    </>
                  ) : (
                    'Complete Signup'
                  )}
                </Button>
              </div>
            </form>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <h3 className="text-xl font-semibold text-primary">Recommended Doctors</h3>
                <p className="text-muted-foreground">Based on your health concerns</p>
              </div>

              {suggestedDoctors.length > 0 ? (
                <div className="space-y-4">
                  {suggestedDoctors.map((doctor) => (
                    <Card key={doctor._id || doctor.id} className="border-2 hover:border-primary/50 transition-colors">
                      <CardContent className="pt-6">
                        <div className="flex justify-between items-start">
                          <div className="space-y-1">
                            <h4 className="font-semibold text-lg">Dr. {String(doctor.name || doctor._id).slice(0, 8)}</h4>
                            <p className="text-sm text-muted-foreground capitalize">
                              {(doctor.specialization || '').replace('_', ' ')}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-primary">₹{doctor.consultation_fee || 0}</p>
                            <p className="text-xs text-muted-foreground">Consultation Fee</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground">No doctors available at the moment.</p>
              )}

              <Button onClick={() => navigate('/patient-dashboard')} className="w-full" variant="hero">
                Go to Dashboard
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PatientSignup;
