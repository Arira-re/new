import { HelmetProvider } from "react-helmet-async";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom"; import Layout from "./layout/Layout";
import MainRoutes from "./routes/MainRoutes";
// import AuthRoutes from "./routes/AuthRoutes";

function App() {
  return (
    <HelmetProvider>
      <Router>
        <Routes>
          <Route path="/*" element={<Layout><MainRoutes /></Layout>} />
          {/* AuthはLayoutをどうするか */}
          {/* <Route path="/auth/*" element={<AuthRoutes />} /> */}
        </Routes>
      </Router>
    </HelmetProvider>
  );
}

export default App;