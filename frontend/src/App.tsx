import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from '../pages/Dashboard';
import Blog from '../pages/Blog';
import Contact from '../pages/Contact';
import Tickets from '../pages/Tickets';
import AnnouncementBoard from '../pages/AnnouncementBoard';
import GlobalStyle from '../styles/GlobalStyle';
import { I18nextProvider } from 'react-i18next';
import i18n from '../i18n';



import LocaleSwitcher from '../components/LocaleSwitcher';
import { UserProvider } from '../components/UserContext';
import NotificationToast from '../components/NotificationToast';

const App: React.FC = () => (
  <I18nextProvider i18n={i18n}>
    <UserProvider>
      <GlobalStyle />
      <Router>
        <NotificationToast />
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'1rem 2rem',background:'#fff',borderBottom:'1px solid #eee'}}>
          <div style={{fontWeight:'bold',fontSize:'1.2rem'}}>Pantheon Admin Portal</div>
          <LocaleSwitcher />
        </div>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/tickets" element={<Tickets />} />
          <Route path="/announcements" element={<AnnouncementBoard />} />
        </Routes>
      </Router>
    </UserProvider>
  </I18nextProvider>
);

export default App;
