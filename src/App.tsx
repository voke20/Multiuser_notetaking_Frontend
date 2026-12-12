import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Login from './Pages/Auth/LoginPage'
import Register from './Pages/Auth/RegisterPage'
import Dashboard from './Pages/Dashbard/Dashboard'
import ProtectedRoute from './Components/ProtectedRoute/ProtectedRoute'
import MyNotes from './Pages/Notes/MyNote/MyNotes'
import CreateNote from './Pages/Notes/CreateNote/CreateNote'
import EditNote from './Pages/Notes/EditNote/EditNote'
import SharedNotes from './Pages/Notes/SharedNotes/SharedNotes'
import Files from './Pages/FilesUpload/FilesUpload'
import SendEmail from './Pages/SendEmail/SendEmail'
import ViewNote from './Pages/Notes/ViewNotes/ViewNote'
import Statistics from './Pages/Statictics/Statictics'
import PinnedNotes from './Pages/Notes/PinnedNotes/PinnedNotes'

function App() {
  return (
    <Router>
      <Routes>
        {/* Auth Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Routes */}
        <Route path="/" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />

        <Route path="/notes" element={
          <ProtectedRoute>
            <MyNotes />
          </ProtectedRoute>
        } />

        {/* <Route path="/" element={
          <ProtectedRoute>
            <EditNote />
          </ProtectedRoute>
        } /> */}

        <Route path="/files" element={
          <ProtectedRoute>
            <Files />
          </ProtectedRoute>
        } />

        <Route path="/notes/shared" element={
          <ProtectedRoute>
            <SharedNotes />
          </ProtectedRoute>
        } />

        <Route path="/notes/edit/:id" element={
          <ProtectedRoute>
            <EditNote />
          </ProtectedRoute>
        } />

        <Route path="/notes/create" element={
          <ProtectedRoute>
            <CreateNote />
          </ProtectedRoute>
        } />

        <Route path="/notes/:id" element={
          <ProtectedRoute>
            <ViewNote />
          </ProtectedRoute>
        } />

        <Route path="/notes/sendemail" element={
          <ProtectedRoute>
            <SendEmail />
          </ProtectedRoute>
        } />

        <Route path="/notes/statistics" element={
          <ProtectedRoute>
            <Statistics />
          </ProtectedRoute>
        } />

        <Route path="/notes/pinned" element={
          <ProtectedRoute>
            <PinnedNotes />
          </ProtectedRoute>
        } />
      </Routes>

      
    </Router>
  );
}

export default App;
