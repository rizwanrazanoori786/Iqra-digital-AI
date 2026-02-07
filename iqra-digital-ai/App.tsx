
import React, { useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useLocation, useNavigationType } from 'react-router-dom';
import Home from './pages/Home';
import Chat from './pages/Chat';
import ToolRunner from './pages/ToolRunner';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import Legal from './pages/Legal';
import FAQ from './pages/FAQ';
import Pricing from './pages/Pricing';
import AllTools from './pages/AllTools';
import PrimeSuite from './pages/PrimeSuite';
import { LanguageProvider } from './contexts/LanguageContext';

// Helper component to handle Scroll Restoration
const ScrollHandler = () => {
  const location = useLocation();
  const navType = useNavigationType();

  useEffect(() => {
    // If it's a new push (user clicked a link), scroll to top.
    // If it's a POP (back button), the browser handles restoration natively,
    // so we do NOTHING here, preserving the scroll position.
    if (navType !== "POP") {
      window.scrollTo(0, 0);
    }
  }, [location, navType]);

  return null;
};

const App: React.FC = () => {
  return (
    <LanguageProvider>
      <Router>
        <ScrollHandler />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/tool/:toolId" element={<ToolRunner />} />
          
          {/* Route for listing all tools */}
          <Route path="/tools" element={<AllTools />} />
          {/* Route for Prime Suite */}
          <Route path="/prime-suite" element={<PrimeSuite />} />
          
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/legal" element={<Legal />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/saved" element={<Navigate to="/profile" replace />} />
          <Route path="/history" element={<Navigate to="/profile" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </LanguageProvider>
  );
};

export default App;
