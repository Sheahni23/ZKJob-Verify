import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { Applicant } from './pages/Applicant';
import { Employer } from './pages/Employer';

const App: React.FC = () => {
  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/applicant" element={<Applicant />} />
          <Route path="/employer" element={<Employer />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
};

export default App;