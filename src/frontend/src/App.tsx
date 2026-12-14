import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import { AuthProvider } from './contexts/AuthContext'

import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'

import Login from './views/Login'
import Register from './views/Register'
import Home from './views/Home'
import Users from './views/Users'
import Profile from './views/Profile'
import Addresses from './views/Addresses'
import Courses from './views/Courses'
import Enrollments from './views/Enrollments'
import Search from './views/Search'
import Chat from './views/Chat'

import './App.css'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="users" element={<Users />} />
              <Route path="profile" element={<Profile />} />
              <Route path="addresses" element={<Addresses />} />
              <Route path="courses" element={<Courses />} />
              <Route path="enrollments" element={<Enrollments />} />
              <Route path="search" element={<Search />} />
              <Route path="chat" element={<Chat />} />
            </Route>
          </Route>

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App