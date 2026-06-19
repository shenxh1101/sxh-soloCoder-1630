import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Dashboard from "@/pages/Dashboard";
import Customers from "@/pages/Customers";
import CustomerDetail from "@/pages/Customers/Detail";
import OrderList from "@/pages/Orders";
import OrderDetail from "@/pages/Orders/Detail";
import NewOrder from "@/pages/Orders/New";
import Statistics from "@/pages/Statistics";
import Settings from "@/pages/Settings";
import FollowUp from "@/pages/FollowUp";
import Layout from "@/components/Layout";

export default function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/customers/:id" element={<CustomerDetail />} />
          <Route path="/orders" element={<OrderList />} />
          <Route path="/orders/new" element={<NewOrder />} />
          <Route path="/orders/:id" element={<OrderDetail />} />
          <Route path="/statistics" element={<Statistics />} />
          <Route path="/follow-up" element={<FollowUp />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </Layout>
    </Router>
  );
}
