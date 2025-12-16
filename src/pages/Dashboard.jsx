import { useEffect, useState } from 'react';
import { getDashboardStats } from '../services/api';
import { 
    PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, 
    BarChart, Bar, XAxis, YAxis, CartesianGrid 
} from 'recharts';

const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const data = await getDashboardStats();
                setStats(data);
            } catch (error) {
                console.error("Gagal ambil statistik:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) return <div className="text-center p-10 text-slate-500">⏳ Sedang memuat statistik...</div>;
    if (!stats) return <div className="text-center p-10 text-red-500">❌ Gagal memuat data dashboard.</div>;

    // DATA UNTUK GRAFIK
    const dataLulus = [
        { name: 'Lulus', value: stats.total_lulus },
        { name: 'Berisiko', value: stats.total_berisiko },
    ];
    
    const dataGender = [
        { name: 'Pria', value: stats.gender_m },
        { name: 'Wanita', value: stats.gender_f },
    ];

    const dataSekolah = [
        { name: 'Gabriel Pereira', siswa: stats.school_gp },
        { name: 'Mousinho', siswa: stats.school_ms },
    ];

    const COLORS_LULUS = ['#10b981', '#ef4444']; 
    const COLORS_GENDER = ['#3b82f6', '#ec4899']; // Biru & Pink

    return (
        <div className="space-y-6 animate-fade-in-up pb-10">
            {/* 1. HEADER RINGKASAN */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Overview Statistik Sekolah</h2>
                    <p className="text-slate-500 text-sm">Visualisasi seluruh metadata siswa dan hasil prediksi.</p>
                </div>
                <div className="text-right hidden md:block">
                    <p className="text-xs font-bold text-slate-400 uppercase">Total Database</p>
                    <p className="text-3xl font-bold text-blue-600">{stats.total_siswa} <span className="text-sm text-slate-500 font-normal">Siswa</span></p>
                </div>
            </div>

            {/* 2. KARTU INDIKATOR UTAMA (GRID 4) */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {/* Rata-rata Nilai */}
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-xl text-white shadow-lg shadow-blue-200">
                    <span className="text-blue-100 text-xs font-bold uppercase">Rata-rata Nilai (Akhir)</span>
                    <div className="flex items-end gap-2 mt-2">
                        <span className="text-4xl font-bold">{stats.rata_rata_g2}</span>
                        <span className="text-sm mb-1 opacity-80">/ 20</span>
                    </div>
                    <div className="mt-4 text-xs bg-white/20 inline-block px-2 py-1 rounded">Sem 1: {stats.rata_rata_g1}</div>
                </div>

                {/* Rasio Kelulusan */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                    <span className="text-slate-400 text-xs font-bold uppercase">Tingkat Kelulusan</span>
                    <div className="mt-2 text-3xl font-bold text-emerald-600">{stats.persentase_kelulusan}%</div>
                    <div className="w-full bg-slate-100 h-2 rounded-full mt-4 overflow-hidden">
                        <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${stats.persentase_kelulusan}%` }}></div>
                    </div>
                </div>

                 {/* Rata-rata Belajar */}
                 <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                    <span className="text-slate-400 text-xs font-bold uppercase">Rata-rata Waktu Belajar</span>
                    <div className="mt-2 text-3xl font-bold text-purple-600">{stats.avg_studytime}<span className="text-sm text-slate-400 font-normal"> / 4</span></div>
                    <p className="text-xs text-slate-400 mt-2">Skala 1 (Rendah) - 4 (Tinggi)</p>
                </div>

                {/* Rata-rata Absen */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                    <span className="text-slate-400 text-xs font-bold uppercase">Rata-rata Absensi</span>
                    <div className="mt-2 text-3xl font-bold text-orange-500">{stats.avg_absences}<span className="text-sm text-slate-400 font-normal"> hari</span></div>
                    <p className="text-xs text-slate-400 mt-2">Per siswa dalam satu periode</p>
                </div>
            </div>

            {/* 3. CHART SECTION (BARIS 1: HASIL & GENDER) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Grafik Prediksi (Pie) */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                    <h3 className="text-lg font-bold text-slate-700 mb-4 border-b pb-2">Prediksi Kelulusan</h3>
                    <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={dataLulus}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {dataLulus.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS_LULUS[index]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend verticalAlign="bottom" height={36}/>
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Grafik Gender (Pie) */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                    <h3 className="text-lg font-bold text-slate-700 mb-4 border-b pb-2">Demografi Gender</h3>
                    <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={dataGender}
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={80}
                                    dataKey="value"
                                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                >
                                    {dataGender.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS_GENDER[index]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend verticalAlign="bottom" height={36}/>
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* 4. CHART SECTION (BARIS 2: DATA SEKOLAH) */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <h3 className="text-lg font-bold text-slate-700 mb-4 border-b pb-2">Distribusi Asal Sekolah</h3>
                <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={dataSekolah}
                            layout="vertical"
                            margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                        >
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                            <XAxis type="number" />
                            <YAxis type="category" dataKey="name" width={100} />
                            <Tooltip cursor={{fill: 'transparent'}} />
                            <Bar dataKey="siswa" fill="#8884d8" barSize={40}>
                                {dataSekolah.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={index === 0 ? '#3b82f6' : '#6366f1'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;