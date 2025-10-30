import { Routes, Route } from "react-router-dom";
import Home from "../pages/main/Home";
import About from "../pages/main/About";
import Contact from "../pages/main/Contact";
import Test from "../pages/main/Test";
import SignIn from "../pages/auth/Sign-in";
import SignUp from "../pages/auth/Sign-up";

function MainRoutes() {
    return (
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/test" element={<Test />} />
            {/* TestRoutes */}
            <Route path="/tsignin" element={<SignIn />} />
            <Route path="/tsignup" element={<SignUp />} />
        </Routes>
    );
}

export default MainRoutes;