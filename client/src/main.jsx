import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import Homepage from './pages/homepage/Homepage.jsx';
import Signup from './pages/auth/signup/Signup.jsx';
import Signin from './pages/auth/signin/Signin.jsx';
import Dashboard from './pages/dashboard/Dashboard.jsx';
import ForgotPassword from './pages/auth/forgotPassword/ForgotPassword.jsx';
import ResetPassword from './pages/auth/resetPassword/ResetPassword.jsx';
import NotFound from './pages/notFound/NotFound.jsx';
import { LanguageProvider } from './contexts/LanguageContext.jsx';

const router = createBrowserRouter([
  {
    path: "/",
    element: <Homepage />,
  },
  {
    path: "/signup",
    element: <Signup />,
  },
  {
    path: "/signin",
    element: <Signin />,
  },
  {
    path: "/dashboard",
    element: <Dashboard />,
  },
  {
    path: "/forgot-password",
    element: <ForgotPassword />,
  },
  {
    path: "/reset-password",
    element: <ResetPassword />,
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <LanguageProvider>
      <RouterProvider router={router} />
    </LanguageProvider>
  </StrictMode>,
)
