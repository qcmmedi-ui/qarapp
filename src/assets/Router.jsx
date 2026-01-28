import Nav from '../components/Nav'
import { createBrowserRouter, Outlet } from 'react-router-dom'
import Home from '../components/Home'
import About from '../components/About'
import Service from '../components/Service'
import Skills from '../components/Skills'
import Login from '../components/Login'
import Signup from '../components/Signup'
import MyStudents from '../components/MyStudents'
import Reptile from './Reptile'

let router = createBrowserRouter([
    {
        path: "/",
        element: <div style={{ display: "flex" }}>
            <Nav />
            <div style={{ width: "calc(100% - 200px)" }}>
                <Outlet />
            </div>
        </div>,
        children: [
            {
                index: true,
                element: <>
                    <Home />
                    <About />
                    <Service />
                    <Skills />
                </>
            },
            {
                path: "/home",
                element: <>
                    <Home />
                    <Reptile/>
                </>
            },
            {
                path: "/about",
                element: <>
                    <About />
                </>
            },
            {
                path: "/services",
                element: <>
                    <Service />
                </>
            },
            {
                path: "/skills",
                element: <>
                    <Skills />
                </>
            },
            {
                path: "/trainee",
                element: <>
                    <MyStudents />
                </>
            },
            {
                path: "/signin",
                element: <>
                    <Login />
                </>
            },
            {
                path: "/signup",
                element: <>
                    <Signup />
                </>
            },
        ]
    },
])
export default router