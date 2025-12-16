import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import StudentTable from './pages/StudentTable';
import PredictionForm from './components/PredictionForm';
import PredictionResult from './pages/PredictionResult'; 

const PrivateRoute = ({ children }) => {
    const { user, loading } = useAuth();
    if (loading) return <div className="p-10 text-center">Memuat autentikasi...</div>;
    return user ? children : <Navigate to="/login" />;
};

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/login" element={<Login />} />
                    
                    <Route element={<PrivateRoute><Layout /></PrivateRoute>}>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/data" element={<StudentTable />} />
                        <Route path="/input" element={<PredictionForm />} />
                        <Route path="/result" element={<PredictionResult />} />
                    </Route>

                    <Route path="*" element={<Navigate to="/" />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;