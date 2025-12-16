import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Swal from 'sweetalert2';

const Layout = () => {
    const { logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const handleLogout = () => {
        Swal.fire({
            title: 'Keluar Sistem?',
            text: "Sesi Anda akan diakhiri.",
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Ya, Keluar',
            cancelButtonText: 'Batal'
        }).then((result) => {
            if (result.isConfirmed) {
                logout();
                navigate('/login');
            }
        });
    };

    const navItems = [
        { path: '/', label: 'Dashboard', icon: '' },
        { path: '/input', label: 'Input Data Siswa', icon: '' },
        { path: '/data', label: 'Database Siswa', icon: '' },
    ];

    return (
        <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
            {/* SIDEBAR */}
            <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col shadow-xl z-20">
                <div className="p-6 border-b border-slate-800 flex flex-col items-center justify-center bg-slate-950 text-center">
                    {/* NAMA FORMAL (Dibuat 2 baris agar rapi di sidebar) */}
                    <h1 className="text-lg font-bold text-white leading-tight">
                        SISTEM <span className="text-blue-500">PREDIKSI</span>
                    </h1>
                    <span className="text-xs text-slate-400 tracking-wider mt-1">MONITORING SISWA</span>
                </div>

                <nav className="flex-1 py-6 px-3 space-y-1">
                    {navItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <Link 
                                key={item.path}
                                to={item.path} 
                                className={`block px-4 py-3 rounded-lg transition-all duration-200 font-medium ${
                                    isActive 
                                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50 translate-x-1' 
                                    : 'hover:bg-slate-800 hover:text-white'
                                }`}
                            >
                                {item.label}
                            </Link>
                        )
                    })}
                </nav>

                <div className="p-4 border-t border-slate-800">
                    <button 
                        onClick={handleLogout} 
                        className="w-full py-2 px-4 bg-red-600/10 text-red-500 hover:bg-red-600 hover:text-white rounded-lg transition-colors text-sm font-semibold flex items-center justify-center gap-2"
                    >
                        Keluar Sistem
                    </button>
                </div>
            </aside>

            {/* MAIN CONTENT AREA */}
            <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
                {/* Header Atas */}
                <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shadow-sm z-10">
                    <h2 className="text-lg font-semibold text-slate-700">
                        {navItems.find(i => i.path === location.pathname)?.label || 'Panel Admin'}
                    </h2>
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">
                            A
                        </div>
                        <span className="text-sm font-medium text-slate-600">Administrator</span>
                    </div>
                </header>

                {/* Konten Halaman (Scrollable) */}
                <div className="flex-1 overflow-y-auto p-8 bg-slate-50 scroll-smooth">
                    <div className="max-w-7xl mx-auto">
                        <Outlet />
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Layout;