import React from 'react';
import Hero from '../components/home/Hero';
import StatsSection from '../components/home/StatsSection';
import MissionsSection from '../components/home/MissionsSection';
import ServicesGrid from '../components/home/ServicesGrid';
import ProgramsSection from '../components/home/ProgramsSection';
import NewsSection from '../components/home/NewsSection';
import FloatingCTA from '../components/ui/FloatingCTA';

const HomePage: React.FC = () => {
  return (
    <>
      <Hero />
      <StatsSection />
      <MissionsSection />
      <ServicesGrid />
      <ProgramsSection />
      <NewsSection />
      <FloatingCTA />
    </>
  );
};

export default HomePage;
