import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function DoctorsPage() {
  const slots = ["9:00 AM", "10:30 AM", "2:00 PM", "4:30 PM", "6:00 PM"];

  const renderSlots = () => (
    <div className="mt-2 flex flex-wrap gap-2 text-xs">
      {slots.map((s) => (
        <span key={s} className="px-2 py-1 rounded-full border text-slate-700 bg-slate-50">
          {s}
        </span>
      ))}
    </div>
  );

  const renderConnectAndBook = () => (
    <>
      <div className="flex flex-wrap gap-2 mt-2">
        <Button variant="outline" size="sm">Connect Now (Chat)</Button>
        <Button variant="outline" size="sm">Video</Button>
        <Button variant="outline" size="sm">Voice</Button>
      </div>
      <div className="mt-3">
        <Button size="sm" className="rounded-full">Book Appointment</Button>
        {renderSlots()}
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f8fbff,45%,#eef5ff)] py-10">
      <div className="max-w-6xl mx-auto px-6 space-y-10">
        <header className="space-y-2">
          <h1 className="text-2xl font-bold">Doctors Directory</h1>
          <p className="text-sm text-slate-600">
            View all available specialists and book an appointment directly from this page. You can also
            connect instantly via chat, video or voice where available.
          </p>
        </header>

        {/* ❤️ Cardiology */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">❤️ Cardiology</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle>Dr. Arjun Mehra — Senior Cardiologist</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-slate-700">
                <p>⭐ 4.9 · 986 reviews · 18 years experience</p>
                <p className="text-emerald-600 font-medium">Availability: Available Today</p>
                <p>
                  Treats chest pain, high blood pressure, irregular heartbeat, post–heart attack care and
                  long‑standing cholesterol problems. Focuses on early identification of cardiac emergencies and
                  long‑term heart failure management.
                </p>
                {renderConnectAndBook()}
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle>Dr. Sneha Kulkarni — Consultant Interventional Cardiologist</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-slate-700">
                <p>⭐ 4.8 · 742 reviews · 14 years experience</p>
                <p className="text-emerald-600 font-medium">Availability: Online Now</p>
                <p>
                  Manages coronary artery disease, angina, valve disorders and patients with frequent palpitations or
                  suspected arrhythmias. Guides decisions on ECG, echocardiography and angiography and works closely
                  with the emergency team for acute cardiac events.
                </p>
                {renderConnectAndBook()}
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 🫁 Pulmonology */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">🫁 Pulmonology</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle>Dr. Rohan Sen — Senior Pulmonologist</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-slate-700">
                <p>⭐ 4.9 · 864 reviews · 16 years experience</p>
                <p className="text-emerald-600 font-medium">Availability: Available Today</p>
                <p>
                  Treats asthma, COPD, chronic bronchitis, long‑term smokers with breathlessness and patients with low
                  oxygen levels. Manages inhaler therapy, nebulization plans and non‑invasive ventilation for severe
                  lung disease and post‑infection breathlessness.
                </p>
                {renderConnectAndBook()}
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle>Dr. Meera D&apos;Souza — Consultant Chest Physician</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-slate-700">
                <p>⭐ 4.7 · 528 reviews · 12 years experience</p>
                <p className="text-amber-600 font-medium">Availability: Available Tomorrow</p>
                <p>
                  Focuses on lung infections, pneumonia, tuberculosis, chronic cough, sleep apnea and snoring‑related
                  problems. Helps patients interpret chest imaging and plan oxygen and CPAP use with long‑term
                  follow‑up.
                </p>
                {renderConnectAndBook()}
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 🧠 Neurology */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">🧠 Neurology</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle>Dr. Karan Varma — Senior Neurologist</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-slate-700">
                <p>⭐ 4.9 · 1,102 reviews · 19 years experience</p>
                <p className="text-emerald-600 font-medium">Availability: 24x7 (On‑call for emergencies)</p>
                <p>
                  Experienced in managing stroke symptoms, sudden weakness, seizures, recurrent severe headaches and
                  loss of consciousness. Also treats epilepsy, neuropathy, Parkinson’s disease and complex nerve
                  disorders, coordinating imaging and ICU care when required.
                </p>
                {renderConnectAndBook()}
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle>Dr. Nitya Rao — Consultant Neurologist</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-slate-700">
                <p>⭐ 4.8 · 689 reviews · 11 years experience</p>
                <p className="text-emerald-600 font-medium">Availability: Available Today</p>
                <p>
                  Manages migraine, chronic tension headaches, balance problems, tremors, nerve compression in the neck
                  and back and memory difficulties in older adults. Provides detailed explanations of test results and
                  long‑term medication plans.
                </p>
                {renderConnectAndBook()}
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 🩺 General Medicine */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">🩺 General Medicine</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle>Dr. Pranav Rao — Senior General Physician</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-slate-700">
                <p>⭐ 4.9 · 1,248 reviews · 20 years experience</p>
                <p className="text-emerald-600 font-medium">Availability: Available Today</p>
                <p>
                  First contact for fever, colds, body aches, mild chest discomfort, fatigue, diarrhea and routine
                  wellness concerns. Manages diabetes, early hypertension, cholesterol and thyroid issues and guides
                  when specialized care is needed.
                </p>
                {renderConnectAndBook()}
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle>Dr. Kavya Nair — Consultant Internal Medicine Specialist</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-slate-700">
                <p>⭐ 4.8 · 812 reviews · 13 years experience</p>
                <p className="text-emerald-600 font-medium">Availability: Online Now</p>
                <p>
                  Treats viral infections, urinary tract infections, anemia, vitamin deficiencies and lifestyle‑related
                  disorders. Experienced in managing patients with multiple chronic illnesses and preventing
                  hospitalizations.
                </p>
                {renderConnectAndBook()}
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 🍽️ Gastroenterology */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">🍽️ Gastroenterology</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle>Dr. Sidharth Arora — Senior Gastroenterologist</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-slate-700">
                <p>⭐ 4.9 · 768 reviews · 17 years experience</p>
                <p className="text-emerald-600 font-medium">Availability: Available Today</p>
                <p>
                  Manages acidity, gastritis, reflux, upper abdominal pain, pancreatitis, fatty liver disease and
                  unexplained weight loss. Guides when endoscopy or colonoscopy is necessary and designs diet‑based
                  treatment plans.
                </p>
                {renderConnectAndBook()}
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle>Dr. Ruchi Gupta — Consultant Gastroenterologist</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-slate-700">
                <p>⭐ 4.7 · 436 reviews · 10 years experience</p>
                <p className="text-amber-600 font-medium">Availability: Available Tomorrow</p>
                <p>
                  Treats irritable bowel syndrome, chronic constipation, recurring diarrhea, food intolerance and liver
                  enzyme abnormalities. Focuses on patient education about diet and long‑term monitoring of chronic
                  liver and bowel conditions.
                </p>
                {renderConnectAndBook()}
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 🦴 Orthopedics */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">🦴 Orthopedics</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle>Dr. Jatin Singh — Senior Orthopedic Surgeon</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-slate-700">
                <p>⭐ 4.8 · 954 reviews · 18 years experience</p>
                <p className="text-emerald-600 font-medium">Availability: Available Today</p>
                <p>
                  Handles fractures, joint dislocations, spine injuries, sports injuries and severe back or neck pain.
                  Decides between plaster and surgery and coordinates trauma stabilization after accidents.
                </p>
                {renderConnectAndBook()}
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle>Dr. Ananya Bose — Consultant Orthopedic &amp; Sports Medicine Specialist</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-slate-700">
                <p>⭐ 4.7 · 598 reviews · 11 years experience</p>
                <p className="text-amber-600 font-medium">Availability: Available Tomorrow</p>
                <p>
                  Treats knee pain, ligament tears, shoulder problems, early arthritis and overuse injuries in active
                  adults and athletes. Works closely with physiotherapists to design rehabilitation programs and
                  joint‑preservation strategies.
                </p>
                {renderConnectAndBook()}
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 🩸 Emergency Medicine */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">🩸 Emergency Medicine</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle>Dr. Vikram Kumar — Lead Emergency Physician</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-slate-700">
                <p>⭐ 5.0 · 1,302 reviews · 15 years experience</p>
                <p className="text-red-600 font-medium">Availability: 24x7</p>
                <p>
                  Leads resuscitation and stabilization in heart attacks, severe breathlessness, stroke, shock, major
                  trauma and multiple abnormal vital signs. Coordinates rapid diagnostics, ICU transfers and
                  involvement of specialist teams.
                </p>
                {renderConnectAndBook()}
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle>Dr. Leena Thomas — Emergency Medicine Consultant</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-slate-700">
                <p>⭐ 4.8 · 756 reviews · 12 years experience</p>
                <p className="text-emerald-600 font-medium">Availability: Online Now</p>
                <p>
                  Manages acute allergic reactions, high fever with confusion, uncontrolled bleeding and
                  post‑accident evaluations. Helps decide when a patient can safely go home and what warning signs to
                  monitor.
                </p>
                {renderConnectAndBook()}
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 👁️ Ophthalmology */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">👁️ Ophthalmology</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle>Dr. Dev Shah — Senior Eye Surgeon</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-slate-700">
                <p>⭐ 4.9 · 642 reviews · 16 years experience</p>
                <p className="text-emerald-600 font-medium">Availability: Available Today</p>
                <p>
                  Treats cataracts, glaucoma, diabetic eye disease, sudden vision changes, eye injuries and chemical
                  exposure. Performs detailed eye examinations and guides patients on surgery, lasers and long‑term eye
                  protection.
                </p>
                {renderConnectAndBook()}
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle>Dr. Priya Kulshreshtha — Consultant Ophthalmologist</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-slate-700">
                <p>⭐ 4.8 · 412 reviews · 10 years experience</p>
                <p className="text-amber-600 font-medium">Availability: Available Tomorrow</p>
                <p>
                  Focuses on dry eyes, allergic eye disease, computer vision syndrome and routine eye check‑ups.
                  Helps patients choose between glasses, contact lenses and other options and provides guidance on safe
                  screen use.
                </p>
                {renderConnectAndBook()}
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 👂 ENT */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">👂 ENT (Ear, Nose &amp; Throat)</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle>Dr. Mahir Iqbal — Senior ENT Specialist</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-slate-700">
                <p>⭐ 4.9 · 598 reviews · 17 years experience</p>
                <p className="text-emerald-600 font-medium">Availability: Available Today</p>
                <p>
                  Treats throat pain, tonsillitis, sinusitis, ear pain, hearing loss, vertigo and nosebleeds.
                  Evaluates chronic snoring, sleep‑related breathing issues and persistent hoarseness and advises when
                  surgery is required.
                </p>
                {renderConnectAndBook()}
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle>Dr. Shalini Verma — ENT and Head &amp; Neck Surgeon</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-slate-700">
                <p>⭐ 4.8 · 456 reviews · 12 years experience</p>
                <p className="text-amber-600 font-medium">Availability: Available Tomorrow</p>
                <p>
                  Manages chronic sinus problems, deviated nasal septum, ear discharge, tinnitus and neck swellings.
                  Provides both medical and surgical solutions and closely follows patients after procedures.
                </p>
                {renderConnectAndBook()}
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 👶 Pediatrics */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">👶 Pediatrics</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle>Dr. Rhea Sharma — Senior Pediatrician</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-slate-700">
                <p>⭐ 4.9 · 972 reviews · 15 years experience</p>
                <p className="text-emerald-600 font-medium">Availability: Available Today</p>
                <p>
                  Cares for newborns, infants and children, including vaccinations, growth assessments, fever, cough,
                  diarrhea and nutrition issues. Offers practical guidance for parents on safe medicines and home care.
                </p>
                {renderConnectAndBook()}
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle>Dr. Nikhil Desai — Consultant Pediatrician</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-slate-700">
                <p>⭐ 4.8 · 538 reviews · 11 years experience</p>
                <p className="text-amber-600 font-medium">Availability: Available Tomorrow</p>
                <p>
                  Focuses on childhood asthma, allergies, recurrent infections, anemia and school‑health concerns.
                  Helps families manage chronic pediatric conditions and supports long‑term follow‑up.
                </p>
                {renderConnectAndBook()}
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 🩺 Dermatology */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">🩺 Dermatology</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle>Dr. Himani Patel — Senior Dermatologist</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-slate-700">
                <p>⭐ 4.9 · 728 reviews · 14 years experience</p>
                <p className="text-emerald-600 font-medium">Availability: Available Today</p>
                <p>
                  Treats acne, hair loss, eczema, fungal infections, psoriasis, pigment changes and cosmetic skin
                  concerns. Designs stepwise treatment plans and explains safe use of creams, tablets and procedures.
                </p>
                {renderConnectAndBook()}
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle>Dr. Varun Menon — Consultant Dermatologist</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-slate-700">
                <p>⭐ 4.7 · 382 reviews · 9 years experience</p>
                <p className="text-amber-600 font-medium">Availability: Available Tomorrow</p>
                <p>
                  Manages urticaria, chronic itching, scalp disorders, nail infections and sexually transmitted skin
                  conditions. Focuses on identifying triggers, preventing recurrences and offering confidential
                  counselling.
                </p>
                {renderConnectAndBook()}
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="pt-4 border-t mt-8 text-sm text-slate-600">
          <h2 className="text-base font-semibold mb-1">How to use this page</h2>
          <p>
            Patients can either connect to a doctor instantly using the Connect Now options for quick guidance, or they
            can choose a convenient time slot and book a full consultation. Availability labels such as Online Now,
            Available Today, Tomorrow or 24x7 help you decide whether you need immediate support or a scheduled visit
            with the specialist.
          </p>
        </section>
      </div>
    </div>
  );
}
