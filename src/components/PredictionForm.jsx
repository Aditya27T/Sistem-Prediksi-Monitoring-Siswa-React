import { useState } from 'react';
import { predictStudent } from '../services/api';
import { useNavigate } from 'react-router-dom'; // Import Navigate

const PredictionForm = () => {
    const navigate = useNavigate(); // Hook untuk pindah halaman
    const [loading, setLoading] = useState(false);

    // State Data Form
    const [formData, setFormData] = useState({
        nama_siswa: "", school: "GP", sex: "F", age: 16, address: "U", 
        famsize: "GT3", Pstatus: "T", guardian: "mother", reason: "course",
        Medu: 4, Fedu: 4, Mjob: "teacher", Fjob: "other",
        traveltime: 1, internet: "yes", romantic: "no", famrel: 4, 
        freetime: 3, goout: 3, Dalc: 1, Walc: 1, health: 5, 
        activities: "yes", nursery: "yes",
        studytime: 2, failures: 0, schoolsup: "no", famsup: "yes", 
        paid: "yes", higher: "yes", absences: 0, G1: 15, G2: 15
    });

    const handleChange = (e) => {
        const { name, value, type } = e.target;
        const val = (type === 'number' || type === 'range') ? parseInt(value) || 0 : value;
        setFormData({ ...formData, [name]: val });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await predictStudent(formData);
            navigate('/result', { state: { result: response } });
            
        } catch (err) {
            alert("Gagal melakukan prediksi. Cek koneksi backend.");
        } finally {
            setLoading(false);
        }
    };

    const SelectInput = ({ label, name, options }) => (
        <div className="flex flex-col">
            <label className="text-sm font-semibold text-slate-600 mb-1">{label}</label>
            <select name={name} value={formData[name]} onChange={handleChange} className="p-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white">
                {options.map(o => <option key={o.val} value={o.val}>{o.label}</option>)}
            </select>
        </div>
    );

    const NumberInput = ({ label, name, min, max }) => (
        <div className="flex flex-col">
            <label className="text-sm font-semibold text-slate-600 mb-1">{label}</label>
            <input type="number" name={name} min={min} max={max} value={formData[name]} onChange={handleChange} className="p-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 outline-none text-sm" />
        </div>
    );

    const RangeInput = ({ label, name }) => (
        <div className="flex flex-col">
            <label className="text-sm font-semibold text-slate-600 mb-1 flex justify-between">
                <span>{label}</span>
                <span className="text-blue-600 font-bold">{formData[name]}</span>
            </label>
            <input type="range" name={name} min="1" max="5" value={formData[name]} onChange={handleChange} className="accent-blue-600 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer" />
            <div className="flex justify-between text-xs text-slate-400 mt-1"><span>Rendah (1)</span><span>Tinggi (5)</span></div>
        </div>
    );

    return (
        <div className="pb-20">
            {/* Header Form */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 mb-6">
                <h2 className="text-2xl font-bold text-slate-800">📝 Input Data Prediksi</h2>
                <p className="text-slate-500 text-sm">Masukkan data siswa baru untuk dianalisis oleh AI.</p>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                
                {/* A. IDENTITAS */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 col-span-full lg:col-span-1">
                    <h3 className="font-bold text-lg text-slate-700 mb-4 border-l-4 border-blue-500 pl-3">1. Identitas Siswa</h3>
                    <div className="space-y-4">
                        <div className="flex flex-col">
                            <label className="text-sm font-semibold text-slate-600 mb-1">Nama Siswa</label>
                            <input type="text" name="nama_siswa" value={formData.nama_siswa} onChange={handleChange} required className="p-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500 outline-none text-sm" placeholder="Contoh: Budi Santoso" />
                        </div>
                        <SelectInput label="Sekolah" name="school" options={[{val:'GP', label:'Gabriel Pereira'}, {val:'MS', label:'Mousinho'}]} />
                        <div className="grid grid-cols-2 gap-2">
                            <SelectInput label="Gender" name="sex" options={[{val:'F', label:'Wanita'}, {val:'M', label:'Pria'}]} />
                            <NumberInput label="Umur" name="age" min={15} max={22} />
                        </div>
                        <SelectInput label="Alamat" name="address" options={[{val:'U', label:'Kota (Urban)'}, {val:'R', label:'Desa (Rural)'}]} />
                        <SelectInput label="Status Ortu" name="Pstatus" options={[{val:'T', label:'Bersama'}, {val:'A', label:'Pisah'}]} />
                    </div>
                </div>

                {/* B. KELUARGA */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 col-span-full lg:col-span-1">
                    <h3 className="font-bold text-lg text-slate-700 mb-4 border-l-4 border-teal-500 pl-3">2. Latar Belakang</h3>
                    <div className="space-y-4">
                        <SelectInput label="Pekerjaan Ibu" name="Mjob" options={[{val:'teacher', label:'Guru'}, {val:'health', label:'Kesehatan'}, {val:'services', label:'PNS/Admin'}, {val:'at_home', label:'IRT'}, {val:'other', label:'Lainnya'}]} />
                        <SelectInput label="Pekerjaan Ayah" name="Fjob" options={[{val:'teacher', label:'Guru'}, {val:'health', label:'Kesehatan'}, {val:'services', label:'PNS/Admin'}, {val:'at_home', label:'Di Rumah'}, {val:'other', label:'Lainnya'}]} />
                        <div className="grid grid-cols-2 gap-2">
                            <SelectInput label="Pendidikan Ibu" name="Medu" options={[{val:0,label:'None'},{val:1,label:'SD'},{val:2,label:'SMP'},{val:3,label:'SMA'},{val:4,label:'S1/S2'}]} />
                            <SelectInput label="Pendidikan Ayah" name="Fedu" options={[{val:0,label:'None'},{val:1,label:'SD'},{val:2,label:'SMP'},{val:3,label:'SMA'},{val:4,label:'S1/S2'}]} />
                        </div>
                        <SelectInput label="Wali Murid" name="guardian" options={[{val:'mother', label:'Ibu'}, {val:'father', label:'Ayah'}, {val:'other', label:'Lainnya'}]} />
                    </div>
                </div>

                {/* C. GAYA HIDUP */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 col-span-full lg:col-span-1 row-span-2">
                    <h3 className="font-bold text-lg text-slate-700 mb-4 border-l-4 border-purple-500 pl-3">3. Gaya Hidup</h3>
                    <div className="space-y-5">
                        <RangeInput label="Konsumsi Alkohol (Weekend)" name="Walc" />
                        <RangeInput label="Konsumsi Alkohol (Harian)" name="Dalc" />
                        <RangeInput label="Frekuensi Keluar (Main)" name="goout" />
                        <RangeInput label="Waktu Luang" name="freetime" />
                        <RangeInput label="Hubungan Keluarga" name="famrel" />
                        <RangeInput label="Kesehatan" name="health" />
                        <div className="grid grid-cols-2 gap-2 pt-2">
                            <SelectInput label="Internet?" name="internet" options={[{val:'yes', label:'Ada'}, {val:'no', label:'Tidak'}]} />
                            <SelectInput label="Pacaran?" name="romantic" options={[{val:'yes', label:'Ya'}, {val:'no', label:'Tidak'}]} />
                        </div>
                    </div>
                </div>

                {/* D. AKADEMIK (PENTING) */}
                <div className="bg-blue-50 p-6 rounded-xl shadow-sm border border-blue-200 col-span-full lg:col-span-2">
                    <h3 className="font-bold text-lg text-blue-800 mb-4 border-l-4 border-blue-600 pl-3">4. Rekam Akademik (Penting)</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-4">
                            <div className="flex flex-col">
                                <label className="text-sm font-bold text-blue-700 mb-1">Nilai Sem 1 (G1)</label>
                                <input type="number" name="G1" min="0" max="20" value={formData.G1} onChange={handleChange} className="p-3 border-2 border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-lg font-bold text-center text-blue-900" />
                            </div>
                            <div className="flex flex-col">
                                <label className="text-sm font-bold text-blue-700 mb-1">Nilai Sem 2 (G2)</label>
                                <input type="number" name="G2" min="0" max="20" value={formData.G2} onChange={handleChange} className="p-3 border-2 border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-lg font-bold text-center text-blue-900" />
                            </div>
                        </div>
                        
                        <div className="space-y-4">
                            <NumberInput label="Jumlah Absen (Bolos)" name="absences" min={0} max={93} />
                            <SelectInput label="Gagal Sebelumnya" name="failures" options={[{val:0,label:'0 kali'}, {val:1,label:'1 kali'}, {val:2,label:'2 kali'}, {val:3,label:'3 kali'}]} />
                        </div>

                        <div className="space-y-4">
                            <SelectInput label="Waktu Belajar" name="studytime" options={[{val:1,label:'< 2 jam'}, {val:2,label:'2-5 jam'}, {val:3,label:'5-10 jam'}, {val:4,label:'> 10 jam'}]} />
                            <SelectInput label="Ingin Kuliah?" name="higher" options={[{val:'yes', label:'Ya, Ingin'}, {val:'no', label:'Tidak'}]} />
                            <SelectInput label="Les Tambahan?" name="paid" options={[{val:'yes', label:'Ya'}, {val:'no', label:'Tidak'}]} />
                        </div>
                    </div>
                </div>

                {/* BUTTON SUBMIT */}
                <div className="col-span-full mt-4">
                    <button type="submit" disabled={loading} className={`w-full py-4 rounded-xl text-white font-bold text-lg shadow-lg transition-all ${loading ? 'bg-slate-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 hover:shadow-blue-500/30'}`}>
                        {loading ? '⏳ Menganalisis Data...' : '🚀 PREDIKSI HASIL SEKARANG'}
                    </button>
                </div>

            </form>
        </div>
    );
};

export default PredictionForm;