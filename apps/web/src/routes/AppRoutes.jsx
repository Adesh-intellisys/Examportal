import AdminOrdersPayments from "../components/admin/adminpayment.jsx";

const pageByPath = {
  "/": "Payments",
  "/payments": "Payments",
  "/admin/payments": "Payments",
  "/admin/orders-payments": "Payments",
  "/admin/coupons": "Coupons",
};

export default function AppRoutes() {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  const initialNav = pageByPath[path] ?? "Payments";

  return <AdminOrdersPayments initialNav={initialNav} />;
}
