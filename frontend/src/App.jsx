// import React from "react";
// import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
// import HomePage from "./pages/HomePage";
// import QuestionPage from "./pages/QuestionPage";

// function App() {
//   return (
//     <BrowserRouter>
//       <Routes>
//         <Route path="/" element={<HomePage />} />
//         <Route path="/question/:id" element={<QuestionPage />} />
//         <Route path="*" element={<Navigate to="/" replace />} />
//       </Routes>
//     </BrowserRouter>
//   );
// }

// export default App;

// import React, { useState, useEffect } from 'react';
// import CodeEditor from './components/CodeEditor'; // Your existing component
// import HintDisplay from './components/HintDisplay';

// function App() {
//   const [facialMetrics, setFacialMetrics] = useState(null);
//   const [currentQuestion, setCurrentQuestion] = useState(null);
//   const [currentCode, setCurrentCode] = useState('');
//   const [userId, setUserId] = useState('student-123'); // Replace with real user ID

//   // Listen for metrics from facial detection iframe
//   useEffect(() => {
//     const handleMessage = (event) => {
//       if (event.data.type === 'FACIAL_METRICS') {
//         setFacialMetrics(event.data.payload);
//       }
//     };

//     window.addEventListener('message', handleMessage);
//     return () => window.removeEventListener('message', handleMessage);
//   }, []);

//   return (
//     <div className="app">
//       {/* Your existing code editor */}
//       <CodeEditor
//         question={currentQuestion}
//         code={currentCode}
//         onCodeChange={setCurrentCode}
//       />

//       {/* Add HintDisplay - it will show hints when struggling */}
//       <HintDisplay
//         userId={userId}
//         questionId={currentQuestion?.id}
//         currentQuestion={currentQuestion}
//         currentCode={currentCode}
//         facialMetrics={facialMetrics}
//       />

//       {/* Hidden iframe with facial detection */}
//       <iframe 
//         src="/Facial_recog/video_monitoring_prototype.html"
//         style={{ display: 'none' }}
//         title="Facial Detection"
//       />
//     </div>
//   );
// }

// export default App;

import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import HomePage from "./pages/HomePage";
import QuestionPage from "./pages/QuestionPage";
import HintDisplay from './components/HintDisplay';

function App() {
  const [facialMetrics, setFacialMetrics] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [currentCode, setCurrentCode] = useState('');
  const [userId, setUserId] = useState('student-123');

  // Listen for metrics from facial detection
  useEffect(() => {
    const handleMessage = (event) => {
      if (event.data.type === 'FACIAL_METRICS') {
        setFacialMetrics(event.data.payload);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  return (
    <>
      {/* Your existing app */}
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/question/:id" element={<QuestionPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>

      {/* Add HintDisplay globally */}
      <HintDisplay
        userId={userId}
        questionId={currentQuestion?.id}
        currentQuestion={currentQuestion}
        currentCode={currentCode}
        facialMetrics={facialMetrics}
      />

      {/* Hidden iframe with facial detection */}
      <iframe 
        src="/Facial_recog/video_monitoring_prototype.html"
        style={{ display: 'none' }}
        title="Facial Detection"
      />
    </>
  );
}

export default App;