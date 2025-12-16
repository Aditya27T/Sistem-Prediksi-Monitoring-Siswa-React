import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useEffect } from 'react';

const PredictionResult = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const result = location.state?.result;

    useEffect(() => {
        if (!result) {
            navigate('/input');
        }
    }, [result, navigate]);

    if (!result) return null;

    const isLulus = result.prediksi_label === 'Lulus';

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-fade-in-up">
            
            {/* 1. HEADER HASIL UTAMA */}
            <div className={`text-center p-10 rounded-2xl shadow-xl text-white ${isLulus ? 'bg-gradient-to-r from-emerald-500 to-teal-600' : 'bg-gradient-to-r from-red-500 to-pink-600'}`}>
                <h2 className="text-xl opacity-90 uppercase tracking-widest font-semibold mb-2">Hasil Analisis Siswa</h2>
                <h1 className="text-5xl font-extrabold mb-4">{result.prediksi_label}</h1>
                <div className="inline-block bg-white/20 backdrop-blur-sm px-6 py-2 rounded-full text-lg font-bold">
                    Probabilitas Keberhasilan: {result.probabilitas}%
                </div>
                <p className="mt-6 text-lg italic max-w-2xl mx-auto opacity-90">
                    "{result.pesan}"
                </p>
            </div>

            {/* 2. IDENTITAS SISWA (Ringkasan) */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <h3 className="text-lg font-bold text-slate-700 mb-4 flex items-center gap-2">
                    Profil Siswa
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div className="bg-slate-50 p-3 rounded">
                        <span className="block text-slate-400 text-xs font-bold uppercase">Nama</span>
                        <span className="font-semibold text-slate-800">{result.nama}</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded">
                        <span className="block text-slate-400 text-xs font-bold uppercase">Status</span>
                        <span className="font-semibold text-slate-800">{result.status}</span>
                    </div>
                    {/* Kita bisa ambil data lain dari raw_data */}
                    <div className="bg-slate-50 p-3 rounded">
                        <span className="block text-slate-400 text-xs font-bold uppercase">Sekolah</span>
                        <span className="font-semibold text-slate-800">{result.raw_data?.school === 'GP' ? 'Gabriel Pereira' : 'Mousinho'}</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded">
                        <span className="block text-slate-400 text-xs font-bold uppercase">Gender</span>
                        <span className="font-semibold text-slate-800">{result.raw_data?.sex === 'F' ? 'Wanita' : 'Pria'}</span>
                    </div>
                </div>
            </div>

            {/* 3. VISUALISASI PREPROCESSING (Syarat Dosen) */}
            <div className="bg-slate-900 rounded-xl shadow-lg overflow-hidden border border-slate-700">
                <div className="bg-slate-800 p-4 border-b border-slate-700 flex justify-between items-center">
                    <h3 className="text-white font-bold flex items-center gap-2">
                        🤖 AI Logic Inspector <span className="text-xs bg-blue-600 px-2 py-0.5 rounded text-white ml-2">Random Forest</span>
                    </h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-700">
                    {/* Kiri: Data Mentah */}
                    <div className="p-6">
                        <h4 className="text-blue-400 font-mono text-xs uppercase mb-3 font-bold">Input Data (Human Readable)</h4>
                        <div className="h-64 overflow-y-auto custom-scrollbar">
                            <pre className="text-xs font-mono text-slate-300 leading-relaxed">
                                {JSON.stringify(result.raw_data, null, 2)}
                            </pre>
                        </div>
                    </div>

                    {/* Kanan: Data Matang */}
                    <div className="p-6 bg-black/20">
                        <h4 className="text-emerald-400 font-mono text-xs uppercase mb-3 font-bold">Encoded Data (Machine Readable)</h4>
                        <div className="h-64 overflow-y-auto custom-scrollbar">
                            <pre className="text-xs font-mono text-emerald-500 leading-relaxed">
                                {JSON.stringify(result.processed_data, null, 2)}
                            </pre>
                        </div>
                    </div>
                </div>
                <div className="bg-slate-950 p-3 text-center text-xs text-slate-500">
                    *Kolom kanan menunjukkan bagaimana data teks dikonversi menjadi angka (Encoding) dan dinormalisasi (Scaling) agar bisa dibaca model AI.
                </div>
            </div>

            {/* 4. TOMBOL NAVIGASI */}
            <div className="flex gap-4 justify-center pt-6">
                <Link 
                    to="/input" 
                    className="px-8 py-3 bg-white border border-slate-300 text-slate-700 font-bold rounded-xl hover:bg-slate-50 shadow-sm transition-all"
                >
                    ⬅Input Data Lagi
                </Link>
                <Link 
                    to="/data" 
                    className="px-8 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-lg hover:shadow-blue-500/30 transition-all"
                >
                    Lihat Database Siswa
                </Link>
            </div>
        </div>
    );
};

export default PredictionResult;