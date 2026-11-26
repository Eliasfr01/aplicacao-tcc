import { useState } from 'react';
import { useExperiment } from './experiment/ExperimentContext';
import ResearcherSetup from './pages/ResearcherSetup';
import Welcome from './pages/Welcome';
import Shop from './pages/Shop';
import Finished from './pages/Finished';
import ResearcherArea from './pages/ResearcherArea';

export default function App() {
  const { phase, missionIndex, startSession, acceptTerms } = useExperiment();
  const [showResearcher, setShowResearcher] = useState(false);

  if (showResearcher) {
    return <ResearcherArea onBack={() => setShowResearcher(false)} />;
  }

  switch (phase) {
    case 'setup':
      return <ResearcherSetup onStart={startSession} onOpenData={() => setShowResearcher(true)} />;
    case 'welcome':
      return <Welcome onAccept={acceptTerms} />;
    case 'finished':
      return <Finished onOpenResearcher={() => setShowResearcher(true)} />;
    default:
      // mission-card, shopping e survey: a loja é recriada a cada missão (RF09)
      return <Shop key={missionIndex} />;
  }
}
