// アプリのエントリ（ルーター + 認証コンテキスト）
// - Router 配下に AuthProvider を置く（useNavigate を AuthContext 内で使うため）
// - Layout で共通のヘッダー/フッターを包み、MainRoutes にページルートを定義
import { HelmetProvider } from "react-helmet-async";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "./layout/MainLayout";
import MainRoutes from "./routes/MainRoutes";
import { AuthProvider } from "./contexts/AuthProvider";

function App() {
  return (
    <HelmetProvider>
      <Router>
        <AuthProvider>
          <Routes>
            <Route path="/*" element={<Layout><MainRoutes /></Layout>} />
          </Routes>
        </AuthProvider>
      </Router>
    </HelmetProvider>
  );
}

export default App;