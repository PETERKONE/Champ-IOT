import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Common/Navbar.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Sensors from './pages/Sensors.jsx';

function App() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Barre de navigation */}
      <Navbar />

      {/* Contenu des pages */}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/sensors" element={<Sensors />} />

          {/* Routes non encore implémentées : redirection vers la page d'accueil */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
