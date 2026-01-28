import Register from "./pages/Register";
import Home from "./pages/Home";
import QRScan from "./pages/QRScan";
import Login from "./pages/Login";
import { BrowserRouter, Route, Router, Routes } from "react-router-dom";
import Nav from "./components/Nav";


export default function App() {
  return (
    <>
      <BrowserRouter>
        <Nav />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/scan" element={<QRScan />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}