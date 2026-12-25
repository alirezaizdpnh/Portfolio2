import React from 'react';
import { Header } from '../components/public/Header';
import { HeroSection } from '../components/public/HeroSection';
import { CaseStudiesSection } from '../components/public/CaseStudiesSection';
import { AboutSection } from '../components/public/AboutSection';
import { Footer } from '../components/public/Footer';

export const HomePage: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <main className="flex-1">
        <HeroSection />
        <CaseStudiesSection />
        <AboutSection />
      </main>
      <Footer />
    </div>
  );
};
