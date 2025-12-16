import { useEffect, useState } from 'react';
import { getStudents, deleteStudent, getStudentDetail, updateStudent } from '../services/api';
import Swal from 'sweetalert2';

const StudentTable = () => {
    // --- STATE UTAMA ---
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    // --- STATE SORTING & PAGINATION ---
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(5);
    const [sortConfig, setSortConfig] = useState({ key: 'id_siswa', direction: 'desc' });
    // --- STATE MODAL (EDIT & DETAIL) ---
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [selectedId, setSelectedId] = useState(null);
    const [formData, setFormData] = useState(null);
    const [loadingData, setLoadingData] = useState(false);

    // 1. FETCH DATA AWAL
    const fetchData = async () => {
        setLoading(true);
        try {
            const data = await getStudents();
            setStudents(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // 2. LOGIC SORTING (PENGURUTAN)
    const handleSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    // 3. LOGIC FILTERING (PENCARIAN)
    const filteredStudents = students.filter(s =>
        s.nama_siswa.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // 4. LOGIC SORTING DATA (EKSEKUSI)
    const sortedStudents = [...filteredStudents].sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
            return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
            return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
    });

    // 5. LOGIC PAGINATION (PEMBAGIAN HALAMAN)
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentStudents = sortedStudents.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(sortedStudents.length / itemsPerPage);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    // --- BUTTON ACTIONS ---

    // A. HAPUS
    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: 'Apakah Anda yakin?',
            text: "Data siswa ini akan dihapus permanen dan tidak bisa dikembalikan!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444', 
            cancelButtonColor: '#64748b',
            confirmButtonText: 'Ya, Hapus Data!',
            cancelButtonText: 'Batal'
        });

        if (result.isConfirmed) {
            try {
                await deleteStudent(id);
                Swal.fire(
                    'Terhapus!',
                    'Data siswa telah berhasil dihapus.',
                    'success'
                );
                fetchData();
            } catch (err) {
                Swal.fire(
                    'Gagal!',
                    'Terjadi kesalahan saat menghapus data.',
                    'error'
                );
            }
        }
    };

    // B. AMBIL DATA DETAIL (Untuk View & Edit)
    const fetchDetailData = async (id) => {
        setLoadingData(true);
        try {
            const detail = await getStudentDetail(id);
            setFormData(detail);
            setSelectedId(id);
            return true;
        } catch (error) {
            alert("Gagal mengambil detail data.");
            return false;
        } finally {
            setLoadingData(false);
        }
    };

    const openEditModal = async (id) => {
        if (await fetchDetailData(id)) setIsEditModalOpen(true);
    };

    const openDetailModal = async (id) => {
        if (await fetchDetailData(id)) setIsDetailModalOpen(true);
    };

    // C. SIMPAN EDIT
    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            await updateStudent(selectedId, formData);
            
            // GANTI ALERT BIASA DENGAN INI:
            Swal.fire({
                icon: 'success',
                title: 'Berhasil Diupdate!',
                text: 'Data siswa dan hasil analisis AI telah diperbarui.',
                timer: 2000, // Otomatis tutup dalam 2 detik
                showConfirmButton: false
            });

            setIsEditModalOpen(false);
            fetchData();
        } catch (error) {
            // GANTI ALERT ERROR:
            Swal.fire({
                icon: 'error',
                title: 'Gagal Update',
                text: 'Terjadi kesalahan pada server.'
            });
        }
    };

    const handleFormChange = (e) => {
        const { name, value, type } = e.target;
        const val = (type === 'number') ? parseInt(value) || 0 : value;
        setFormData({ ...formData, [name]: val });
    };

    // --- HELPER UI ---
    const SortIcon = ({ column }) => {
        if (sortConfig.key !== column) return <span className="text-slate-300 ml-1">⇅</span>;
        return sortConfig.direction === 'asc' ? <span className="text-blue-500 ml-1">↑</span> : <span className="text-blue-500 ml-1">↓</span>;
    };

    return (
        <div className="space-y-6 relative pb-10">
            {/* --- HEADER & SEARCH --- */}
            <div className="flex flex-col md:flex-row justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-slate-100 gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Database Siswa</h2>
                    <p className="text-slate-500 text-sm">Total: {filteredStudents.length} Siswa Terdaftar</p>
                </div>
                <div className="relative w-full md:w-auto">
                    <input
                        type="text"
                        placeholder="Cari nama siswa..."
                        className="pl-10 pr-4 py-2 w-full border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                        value={searchTerm}
                        onChange={e => { setSearchTerm(e.target.value); setCurrentPage(1); }} // Reset ke hal 1 saat search
                    />
                    <span className="absolute left-3 top-2.5 text-slate-400">🔍</span>
                </div>
            </div>

            {/* --- TABEL DATA --- */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50 text-slate-600 uppercase text-xs font-semibold tracking-wider select-none">
                            <tr>
                                <th onClick={() => handleSort('nama_siswa')} className="p-4 border-b cursor-pointer hover:bg-slate-100">Nama Siswa <SortIcon column="nama_siswa" /></th>
                                <th onClick={() => handleSort('school')} className="p-4 border-b cursor-pointer hover:bg-slate-100">Sekolah <SortIcon column="school" /></th>
                                <th onClick={() => handleSort('age')} className="p-4 border-b cursor-pointer hover:bg-slate-100">Info <SortIcon column="age" /></th>
                                <th onClick={() => handleSort('probabilitas')} className="p-4 border-b cursor-pointer hover:bg-slate-100">Hasil Analisis <SortIcon column="probabilitas" /></th>
                                <th className="p-4 border-b text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm divide-y divide-slate-100">
                            {loading ? (
                                <tr><td colSpan="5" className="p-6 text-center text-slate-500">⏳ Memuat data...</td></tr>
                            ) : currentStudents.length === 0 ? (
                                <tr><td colSpan="5" className="p-6 text-center text-slate-400">Data tidak ditemukan.</td></tr>
                            ) : (
                                currentStudents.map((siswa) => (
                                    <tr key={siswa.id_siswa} className="hover:bg-slate-50 transition-colors">
                                        <td className="p-4 font-bold text-slate-800">{siswa.nama_siswa}</td>
                                        <td className="p-4 text-slate-600">{siswa.school === 'GP' ? 'Gabriel Pereira' : 'Mousinho'}</td>
                                        <td className="p-4 text-slate-600 flex items-center gap-2">
                                            <span className={`px-2 py-0.5 rounded text-xs ${siswa.sex === 'F' ? 'bg-pink-100 text-pink-600' : 'bg-blue-100 text-blue-600'}`}>{siswa.sex}</span>
                                            {siswa.age} th
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2">
                                                <div className={`w-2 h-2 rounded-full ${siswa.hasil_prediksi === 'Lulus' ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                                                <span className={`font-bold ${siswa.hasil_prediksi === 'Lulus' ? 'text-emerald-700' : 'text-red-700'}`}>
                                                    {siswa.hasil_prediksi}
                                                </span>
                                                <span className="text-xs text-slate-400">({Math.round(siswa.probabilitas)}%)</span>
                                            </div>
                                        </td>
                                        <td className="p-4 text-center">
                                            <div className="flex justify-center gap-2">
                                                {/* TOMBOL LIHAT DETAIL */}
                                                <button onClick={() => openDetailModal(siswa.id_siswa)} className="p-2 bg-slate-100 text-slate-600 rounded hover:bg-slate-200" title="Lihat Detail">
                                                    👁️
                                                </button>
                                                {/* TOMBOL EDIT */}
                                                <button onClick={() => openEditModal(siswa.id_siswa)} className="p-2 bg-blue-50 text-blue-600 rounded hover:bg-blue-100 border border-blue-200" title="Edit Data">
                                                    ✏️
                                                </button>
                                                {/* TOMBOL HAPUS */}
                                                <button onClick={() => handleDelete(siswa.id_siswa)} className="p-2 bg-red-50 text-red-600 rounded hover:bg-red-100 border border-red-200" title="Hapus Permanen">
                                                    🗑️
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* --- PAGINATION CONTROLS --- */}
                {filteredStudents.length > itemsPerPage && (
                    <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
                        <span className="text-xs text-slate-500">
                            Menampilkan {indexOfFirstItem + 1} - {Math.min(indexOfLastItem, filteredStudents.length)} dari {filteredStudents.length} data
                        </span>
                        <div className="flex gap-1">
                            <button
                                onClick={() => paginate(currentPage - 1)}
                                disabled={currentPage === 1}
                                className="px-3 py-1 rounded border bg-white disabled:opacity-50 text-sm hover:bg-slate-100"
                            >
                                Prev
                            </button>
                            {[...Array(totalPages)].map((_, i) => (
                                <button
                                    key={i}
                                    onClick={() => paginate(i + 1)}
                                    className={`px-3 py-1 rounded border text-sm font-bold ${currentPage === i + 1 ? 'bg-blue-600 text-white border-blue-600' : 'bg-white hover:bg-slate-100'}`}
                                >
                                    {i + 1}
                                </button>
                            ))}
                            <button
                                onClick={() => paginate(currentPage + 1)}
                                disabled={currentPage === totalPages}
                                className="px-3 py-1 rounded border bg-white disabled:opacity-50 text-sm hover:bg-slate-100"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* --- MODAL LIHAT DETAIL (READ ONLY) --- */}
            {isDetailModalOpen && formData && (
                <div className="fixed inset-0 bg-slate-900/60 z-50 flex justify-center items-center p-4 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
                        <div className="bg-slate-50 p-6 border-b flex justify-between items-center sticky top-0 z-10">
                            <div>
                                <h3 className="text-xl font-bold text-slate-800">📄 Detail Data Siswa</h3>
                                <p className="text-xs text-slate-500">ID: {selectedId} • {formData.nama_siswa}</p>
                            </div>
                            <button onClick={() => setIsDetailModalOpen(false)} className="bg-white p-2 rounded-full shadow hover:bg-slate-100">✕</button>
                        </div>

                        <div className="p-8 space-y-8">
                            {/* Section 1: Profil Utama */}
                            <div className="flex items-start gap-6">
                                <div className={`w-24 h-24 rounded-full flex items-center justify-center text-4xl shadow-inner ${formData.sex === 'F' ? 'bg-pink-100' : 'bg-blue-100'}`}>
                                    {formData.sex === 'F' ? '👩‍🎓' : '👨‍🎓'}
                                </div>
                                <div className="flex-1 grid grid-cols-2 gap-4">
                                    <div><label className="text-xs text-slate-400 uppercase font-bold">Nama Lengkap</label><p className="font-semibold text-lg">{formData.nama_siswa}</p></div>
                                    <div><label className="text-xs text-slate-400 uppercase font-bold">Sekolah</label><p className="font-semibold">{formData.school === 'GP' ? 'Gabriel Pereira' : 'Mousinho'}</p></div>
                                    <div><label className="text-xs text-slate-400 uppercase font-bold">Usia</label><p className="font-semibold">{formData.age} Tahun</p></div>
                                    <div><label className="text-xs text-slate-400 uppercase font-bold">Alamat</label><p className="font-semibold">{formData.address === 'U' ? 'Perkotaan' : 'Pedesaan'}</p></div>
                                </div>
                            </div>

                            <hr className="border-slate-100" />

                            {/* Section 2: Grid Data Lengkap */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {/* Keluarga */}
                                <div className="bg-orange-50 p-4 rounded-lg border border-orange-100">
                                    <h4 className="font-bold text-orange-800 mb-3 text-sm border-b border-orange-200 pb-1">👪 Keluarga</h4>
                                    <ul className="text-sm space-y-2 text-slate-700">
                                        <li className="flex justify-between"><span>Pekerjaan Ayah:</span> <b>{formData.Fjob}</b></li>
                                        <li className="flex justify-between"><span>Pekerjaan Ibu:</span> <b>{formData.Mjob}</b></li>
                                        <li className="flex justify-between"><span>Status Ortu:</span> <b>{formData.Pstatus === 'T' ? 'Bersama' : 'Pisah'}</b></li>
                                        <li className="flex justify-between"><span>Wali:</span> <b>{formData.guardian}</b></li>
                                    </ul>
                                </div>

                                {/* Gaya Hidup */}
                                <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
                                    <h4 className="font-bold text-purple-800 mb-3 text-sm border-b border-purple-200 pb-1">🎮 Gaya Hidup</h4>
                                    <ul className="text-sm space-y-2 text-slate-700">
                                        <li className="flex justify-between"><span>Waktu Luang:</span> <b>{formData.freetime}/5</b></li>
                                        <li className="flex justify-between"><span>Sering Keluar:</span> <b>{formData.goout}/5</b></li>
                                        <li className="flex justify-between"><span>Alkohol (Wknd):</span> <b>{formData.Walc}/5</b></li>
                                        <li className="flex justify-between"><span>Kesehatan:</span> <b>{formData.health}/5</b></li>
                                    </ul>
                                </div>

                                {/* Akademik */}
                                <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                                    <h4 className="font-bold text-blue-800 mb-3 text-sm border-b border-blue-200 pb-1">📚 Akademik</h4>
                                    <ul className="text-sm space-y-2 text-slate-700">
                                        <li className="flex justify-between"><span>Waktu Belajar:</span> <b>{formData.studytime} (Kurang Dari 5 jam)</b></li>
                                        <li className="flex justify-between"><span>Gagal (Failures):</span> <b>{formData.failures}x</b></li>
                                        <li className="flex justify-between"><span>Absensi:</span> <b>{formData.absences} hari</b></li>
                                        <li className="flex justify-between"><span>Ingin Kuliah:</span> <b>{formData.higher === 'yes' ? 'Ya' : 'Tidak'}</b></li>
                                    </ul>
                                </div>
                            </div>

                            {/* Section 3: Nilai & Prediksi */}
                            <div className="bg-slate-900 text-white p-6 rounded-xl flex justify-between items-center">
                                <div>
                                    <p className="text-slate-400 text-xs uppercase font-bold">Performa Akademik</p>
                                    <div className="flex gap-6 mt-2">
                                        <div className="text-center"><span className="text-2xl font-bold text-blue-400">{formData.G1}</span><p className="text-xs text-slate-500">Sem 1</p></div>
                                        <div className="text-center"><span className="text-2xl font-bold text-blue-400">{formData.G2}</span><p className="text-xs text-slate-500">Sem 2</p></div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs text-slate-400 uppercase font-bold mb-1">Status Prediksi AI</p>
                                    <span className={`px-4 py-2 rounded-lg font-bold text-lg ${formData.G1 + formData.G2 > 20 ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}`}>
                                        {formData.G1 + formData.G2 > 20 ? 'LULUS' : 'BERISIKO'}*
                                    </span>
                                    <p className="text-[10px] text-slate-500 mt-1">*Berdasarkan riwayat prediksi terakhir</p>
                                </div>
                            </div>
                        </div>

                        <div className="p-6 border-t bg-slate-50 flex justify-end">
                            <button onClick={() => setIsDetailModalOpen(false)} className="px-6 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg font-bold">Tutup</button>
                        </div>
                    </div>
                </div>
            )}

            {isEditModalOpen && formData && (
                <div className="fixed inset-0 bg-black/50 z-50 flex justify-center items-center p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white z-10">
                            <h3 className="text-xl font-bold text-slate-800">✏️ Edit Data Siswa</h3>
                            <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
                        </div>
                        <form onSubmit={handleUpdate} className="p-6 space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2">
                                    <label className="text-xs font-bold text-slate-500 uppercase">Nama Siswa</label>
                                    <input type="text" name="nama_siswa" value={formData.nama_siswa} onChange={handleFormChange} className="w-full p-2 border rounded" />
                                </div>
                                <div className="col-span-2 bg-blue-50 p-4 rounded-lg border border-blue-100">
                                    <p className="text-blue-800 font-bold mb-3 text-sm">Update Akademik (Pemicu Analisis)</p>
                                    <div className="grid grid-cols-3 gap-4">
                                        <div><label className="text-xs font-bold text-blue-600">Nilai Sem 1</label><input type="number" name="G1" min="0" max="20" value={formData.G1} onChange={handleFormChange} className="w-full p-2 border border-blue-300 rounded text-center font-bold" /></div>
                                        <div><label className="text-xs font-bold text-blue-600">Nilai Sem 2</label><input type="number" name="G2" min="0" max="20" value={formData.G2} onChange={handleFormChange} className="w-full p-2 border border-blue-300 rounded text-center font-bold" /></div>
                                        <div><label className="text-xs font-bold text-blue-600">Absensi</label><input type="number" name="absences" min="0" max="93" value={formData.absences} onChange={handleFormChange} className="w-full p-2 border border-blue-300 rounded text-center" /></div>
                                    </div>
                                </div>
                                {/* Input Edit Tambahan */}
                                <div><label className="text-xs text-slate-500">Study Time</label><input type="number" name="studytime" min="1" max="4" value={formData.studytime} onChange={handleFormChange} className="w-full p-2 border rounded" /></div>
                                <div><label className="text-xs text-slate-500">Failures</label><input type="number" name="failures" min="0" max="4" value={formData.failures} onChange={handleFormChange} className="w-full p-2 border rounded" /></div>
                            </div>
                            <div className="pt-4 border-t flex gap-3">
                                <button type="button" onClick={() => setIsEditModalOpen(false)} className="flex-1 py-3 border border-slate-300 rounded-lg text-slate-600 font-bold hover:bg-slate-50">Batal</button>
                                <button type="submit" className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 shadow-lg">Simpan & Hitung Ulang</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StudentTable;