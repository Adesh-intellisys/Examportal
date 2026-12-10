import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Results from "../pages/student/results/Results";
import MockTest from "../pages/student/mock-test/MockTest";


export default function AppRoutes() {
	return (
		<BrowserRouter>
			<Routes>
				<Route path="/" element={<Navigate to="/student/results" replace />} />
				<Route path="/student/results" element={<Results />} />
				<Route path="/student/mock-test" element={<MockTest />} />
				<Route path="*" element={<Navigate to="/student/results" replace />} />
			</Routes>
		</BrowserRouter>
	);
}

