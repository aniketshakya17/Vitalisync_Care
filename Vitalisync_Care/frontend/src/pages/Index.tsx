import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Heart, Users, Calendar, Shield, Activity, Stethoscope } from "lucide-react";
import { motion } from "framer-motion";

import { Variants } from "framer-motion";

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.25, 0.1, 0.25, 1.0] } },
};

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-hero opacity-10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24">
          <motion.div
            className="text-center space-y-8"
            initial="hidden"
            animate="show"
            variants={fadeUp}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full shadow-sm">
              <Heart className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium text-primary">Trusted Healthcare Platform</span>
            </div>

            <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight">
              Your Health,{' '}
              <span className="bg-gradient-hero bg-clip-text text-transparent drop-shadow-sm">
                Our Priority
              </span>
            </h1>

            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Connect with healthcare professionals, manage appointments, and access secure medical records — all in one platform.
            </p>

            <motion.div
              className="flex flex-col sm:flex-row gap-4 justify-center pt-4"
              variants={fadeUp}
              transition={{ delay: 0.2 }}
            >
              <Button variant="hero" size="lg" onClick={() => navigate('/patient-signup')} className="rounded-xl">
                <Users className="mr-2 h-5 w-5" />
                Register as Patient
              </Button>
              <Button variant="outline" size="lg" onClick={() => navigate('/doctor-signup')} className="rounded-xl">
                <Stethoscope className="mr-2 h-5 w-5" />
                Register as Doctor
              </Button>
            </motion.div>

            <motion.div variants={fadeUp} transition={{ delay: 0.3 }}>
              <Button variant="ghost" onClick={() => navigate('/login')} className="text-base">
                Already have an account? Sign in
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-card/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div className="text-center mb-12" initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}>
            <h2 className="text-3xl font-bold mb-4">Why Choose Us?</h2>
            <p className="text-muted-foreground">Comprehensive healthcare management made simple</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[{
              icon: <Calendar className="h-6 w-6 text-primary" />, title: "Easy Appointments", desc: "Book appointments with specialists quickly based on your needs.", bg: "bg-primary/10"
            }, {
              icon: <Activity className="h-6 w-6 text-secondary" />, title: "Smart Matching", desc: "Get AI-powered doctor recommendations tailored to your condition.", bg: "bg-secondary/10"
            }, {
              icon: <Shield className="h-6 w-6 text-accent" />, title: "Secure & Private", desc: "Your medical data is encrypted and protected with enterprise-grade security.", bg: "bg-accent/10"
            }].map((item, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                transition={{ delay: 0.1 * i }}
              >
                <Card className="shadow-card border-2 hover:border-primary/50 hover:shadow-xl transition-all rounded-2xl p-2">
                  <CardHeader>
                    <div className={`h-12 w-12 ${item.bg} rounded-xl flex items-center justify-center mb-4`}>{item.icon}</div>
                    <CardTitle>{item.title}</CardTitle>
                    <CardDescription>{item.desc}</CardDescription>
                  </CardHeader>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <Card className="bg-gradient-card shadow-xl border-2 rounded-2xl">
              <CardContent className="pt-10 pb-10 space-y-6">
                <h2 className="text-3xl font-bold">Ready to Get Started?</h2>
                <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                  Join patients and healthcare professionals who trust our platform for better, faster care.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                  <Button variant="default" size="lg" className="rounded-xl" onClick={() => navigate('/patient-signup')}>
                    Get Started as Patient
                  </Button>
                  <Button variant="secondary" size="lg" className="rounded-xl" onClick={() => navigate('/doctor-signup')}>
                    Join as Doctor
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Index;
