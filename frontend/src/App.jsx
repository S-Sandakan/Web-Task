import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/Home/HomePage';
import SalesOrderPage from './pages/SalesOrder/SalesOrderPage';
import PrintPage from './pages/Print/PrintPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="order/:id" element={<SalesOrderPage />} />
          <Route path="order/:id/print" element={<PrintPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
