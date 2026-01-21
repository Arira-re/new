import { HelmetProvider } from "react-helmet-async";
import { BrowserRouter as Router } from "react-router-dom";
import { AuthProvider } from "@/contexts/auth/AuthProvider";
import MainRoutes from "@/routes/MainRoutes";

function App() {
  return (
    <HelmetProvider>
      <Router>
        <AuthProvider>
          <MainRoutes />
        </AuthProvider>
      </Router>
    </HelmetProvider>
  );
}

export default App;