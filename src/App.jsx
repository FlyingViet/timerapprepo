import React from 'react';
import Timer2 from './Pages/Timer2';
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import './App.css';

function App() {
  return (
    <Router>
      <div>
        <nav>
          <ul>
            <li><Link to="/Timer">Timers</Link></li>
          </ul>
        </nav>

        <Routes>
          <Route path="/Timer" element={<Timer2/>} />
          <Route path="*" element={<Timer2/>} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
