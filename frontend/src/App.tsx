import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { FilterProvider } from './context/FilterContext';
import { Header } from './components/Header';
import { Dashboard } from './pages/Dashboard';
import { Sales } from './pages/Sales';
import { Analytics } from './pages/Analytics';
import { ProductMargin } from './pages/ProductMargin';

function App() {
  return (
    <Router>
      <FilterProvider>
        <div className="min-h-screen bg-white text-gray-900 transition-colors duration-300">
          <Header />
          <main className="max-w-7xl mx-auto px-4 py-8">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/sales" element={<Sales />} />
              <Route path="/margin" element={<ProductMargin />} />
              <Route path="/analytics" element={<Analytics />} />
            </Routes>
          </main>
        </div>
      </FilterProvider>
    </Router>
  );
}

export default App;
