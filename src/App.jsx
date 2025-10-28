import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home'
import About from './pages/About';

function App() {

  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About/>}/>
          {/*
            <Route/>のかきかた
            path=""でホームページ上でのURLを設定
            element={</>}でimport名を記入
            importしないと表示がホワイトアウトすることがある
          */}
        </Routes>
      </Layout>
    </Router>
  );
}

export default App
