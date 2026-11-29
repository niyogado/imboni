import React from 'react';
import HeroSection from '../../components/HeroSection';
import FeaturesSection from '../../components/FeaturesSection';
import AboutSection from '../../components/AboutSection';
import HowItWorksSection from '../../components/HowItWorksSection';
import ContactSection from '../../components/ContactSection';
import Footer from '../../components/Footer';

const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-white text-gray-900">
      <main>
        <HeroSection />
        <FeaturesSection />
        <AboutSection />
        <HowItWorksSection />
        <ContactSection />
        <Footer />
      </main>
    </div>
  );
};

export default LandingPage;