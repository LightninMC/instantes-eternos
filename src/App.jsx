import React, { useState, useEffect, useRef } from 'react';
import { Heart, Calendar, MapPin, Camera, Pause, Play, X, Grid, Layers, Sparkles, Lock, Unlock, MessageCircleHeart, CheckSquare, Trash2, Plus, PenTool, Printer, SkipForward, Paperclip, Loader, Edit2, Save } from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, onSnapshot, query, orderBy, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';

// --- CONFIGURACIÓN ---
const START_DATE = '2025-08-08'; 
const SECRET_CODE = '0808'; 

// --- TUS LLAVES DE FIREBASE (YA PUESTAS) ---
const firebaseConfig = {
  apiKey: "AIzaSyB2eZPVLfG0tXVkbwNDRhMlHxnT7bDyxHQ",
  authDomain: "abigallery-e7842.firebaseapp.com",
  projectId: "abigallery-e7842",
  storageBucket: "abigallery-e7842.firebasestorage.app",
  messagingSenderId: "450810804640",
  appId: "1:450810804640:web:b5b53391a55c17be430cc5"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = "abigallery-e7842";

const PLAYLIST = [
  { title: "Nuestra Canción", src: "https://cdn.pixabay.com/audio/2022/02/07/audio_182f7b8d0d.mp3" },
  { title: "Vibra de Domingo", src: "https://cdn.pixabay.com/audio/2022/03/10/audio_c8c8a73467.mp3" },
  { title: "Roadtrip Juntos", src: "https://cdn.pixabay.com/audio/2022/05/27/audio_1808fbf07a.mp3" }
];

// --- UTILIDAD DE COMPRESIÓN DE FOTOS ---
const compressImage = (file) => {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = new Image();
            img.src = event.target.result;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const MAX_WIDTH = 1024;
                const MAX_HEIGHT = 1024;
                let width = img.width;
                let height = img.height;

                if (width > height) {
                    if (width > MAX_WIDTH) {
                        height *= MAX_WIDTH / width;
                        width = MAX_WIDTH;
                    }
                } else {
                    if (height > MAX_HEIGHT) {
                        width *= MAX_HEIGHT / height;
                        height = MAX_HEIGHT;
                    }
                }
                
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
                resolve(dataUrl);
            };
        };
    });
};

// --- DECORACIONES VISUALES ---
const WashiTape = ({ className, color = "#e8e0d5" }) => (
  <div className={`absolute h-6 w-20 opacity-90 mix-blend-multiply pointer-events-none z-20 ${className}`} style={{
    backgroundColor: color,
    maskImage: 'url(data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjUwIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxwYXRoIGQ9Ik0wLDAgTDIwMCwwIEwyMDAsNTAgTDAsNTAgWiIgZmlsbD0iYmxhY2siLz48L3N2Zz4=)', 
    backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100' height='100' filter='url(%23noise)' opacity='0.15'/%3E%3C/svg%3E")`,
    transform: 'rotate(-2deg)',
    boxShadow: '1px 1px 2px rgba(0,0,0,0.1)'
  }}></div>
);

const Clothespin = ({ className }) => (
    <div className={`absolute z-30 pointer-events-none drop-shadow-sm ${className}`}>
        <svg width="20" height="40" viewBox="0 0 20 40" fill="none">
            <rect x="4" y="0" width="4" height="30" rx="1" fill="#D4A373" />
            <rect x="12" y="0" width="4" height="30" rx="1" fill="#D4A373" />
            <rect x="2" y="10" width="16" height="4" rx="1" fill="#A8784E" />
            <rect x="2" y="28" width="16" height="2" rx="1" fill="#A8784E" opacity="0.5"/>
        </svg>
    </div>
);

const StringConnector = ({ className, flip = false }) => (
    <svg className={`absolute top-0 w-24 h-24 pointer-events-none z-0 ${className}`} viewBox="0 0 100 100" style={{ transform: flip ? 'scaleX(-1)' : 'none' }}>
        <path d="M0,0 Q50,60 100,20" fill="none" stroke="#A8A29E" strokeWidth="1" strokeDasharray="3 2" />
    </svg>
);

// --- COMPONENTES DE VISTA ---
const MasonryItem = ({ memory, onClick }) => (
  <div onClick={() => onClick(memory)} className="break-inside-avoid mb-8 cursor-pointer group relative px-2">
    <div className="bg-white p-3 pb-8 shadow-[0_4px_20px_rgba(0,0,0,0.08)] hover:shadow-[0_12px_30px_rgba(0,0,0,0.15)] transition-all duration-300 transform hover:-translate-y-1 hover:rotate-1 rounded-sm border border-stone-100">
        <div className="aspect-auto overflow-hidden bg-stone-100 mb-4 relative grayscale-[10%] group-hover:grayscale-0 transition-all duration-500">
            <img src={memory.src} alt={memory.title} className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-yellow-900/10 mix-blend-multiply opacity-20 pointer-events-none"></div>
        </div>
        <div className="px-2 text-center">
            <h3 className="font-handwriting text-xl text-stone-800 opacity-90 transform -rotate-1">{memory.title}</h3>
            <p className="text-[10px] text-stone-400 uppercase tracking-widest mt-2 font-sans">{memory.date}</p>
        </div>
    </div>
    {/* Cinta visual aleatoria */}
    {Math.random() > 0.5 && <WashiTape className="-top-3 left-1/2 -translate-x-1/2 rotate-2" color="#e8d5d5" />}
  </div>
);

const HangingPolaroidItem = ({ memory, index, onClick }) => {
    const isLeft = index % 2 === 0;
    return (
        <div className={`flex w-full mb-24 relative ${isLeft ? 'flex-row' : 'flex-row-reverse'}`}>
            <div className="w-5/12 flex justify-center relative">
                <StringConnector className={`text-stone-300 ${isLeft ? '-right-10 top-4' : '-left-10 top-4'}`} flip={!isLeft} />
                <div onClick={() => onClick(memory)} className={`relative z-10 bg-white p-3 pb-10 shadow-lg transform transition-transform duration-500 hover:scale-105 hover:z-20 cursor-pointer w-48 md:w-64 rotate-${isLeft ? '2' : '-2'} hover:rotate-0`}>
                    <Clothespin className="-top-4 left-1/2 -translate-x-1/2" />
                    <div className="aspect-[4/5] overflow-hidden bg-stone-100 mb-3 filter sepia-[0.15]"><img src={memory.src} className="w-full h-full object-cover" /></div>
                    <div className="text-center"><p className="font-handwriting text-stone-700 text-lg">{memory.date}</p></div>
                </div>
            </div>
            <div className="w-2/12 flex justify-center relative">
                <div className="h-[140%] w-0.5 border-l-2 border-dashed border-stone-300 absolute top-0"></div>
                <div className="sticky top-1/2 -translate-y-1/2 z-20 w-2 h-2 bg-stone-400 rounded-full"></div>
            </div>
            <div className="w-5/12 flex flex-col justify-center p-4 md:p-8">
                <h3 className="text-2xl md:text-3xl font-serif text-stone-800 leading-none mb-4 italic">{memory.title}</h3>
                <p className="text-sm text-stone-500 leading-relaxed font-light font-serif">"{memory.description}"</p>
                <div className="mt-4 flex items-center gap-1 text-xs text-rose-400 uppercase tracking-widest"><MapPin size={10}/> {memory.location}</div>
            </div>
        </div>
    );
};

// --- MODALES ---
const ViewModal = ({ memory, onClose, isAuthenticated, onEdit, onDelete }) => {
  if (!memory) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#F5F5F0]/95 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-4xl rounded-sm shadow-2xl relative flex flex-col md:flex-row overflow-hidden max-h-[90vh]">
        <button onClick={onClose} className="absolute top-4 right-4 bg-black/10 hover:bg-black/20 text-stone-800 p-2 rounded-full z-20 transition"><X size={20}/></button>
        
        <div className="w-full md:w-2/3 bg-stone-100 flex items-center justify-center bg-zinc-900">
            <img src={memory.src} className="max-w-full max-h-[60vh] md:max-h-full object-contain" />
        </div>
        
        <div className="w-full md:w-1/3 p-8 flex flex-col bg-white overflow-y-auto relative">
            <div className="mb-6">
                <h2 className="text-3xl font-serif text-stone-800 italic mb-2">{memory.title}</h2>
                <div className="w-10 h-1 bg-rose-400 mb-4"></div>
                <div className="flex flex-col gap-2 text-xs text-stone-400 uppercase tracking-widest font-medium">
                    <span className="flex items-center gap-2"><Calendar size={12}/> {memory.date}</span>
                    <span className="flex items-center gap-2"><MapPin size={12}/> {memory.location}</span>
                </div>
            </div>
            
            <p className="text-stone-600 leading-loose text-lg font-serif">
                {memory.description}
            </p>
            
            <div className="mt-auto pt-8 flex gap-2">
                <button className="flex-1 py-3 border border-stone-200 text-stone-500 rounded-full hover:bg-rose-50 hover:border-rose-200 hover:text-rose-500 transition flex justify-center items-center gap-2 text-sm uppercase tracking-wide">
                    <Heart size={16}/> Me encanta
                </button>
                
                {/* Botones de Admin (Solo si está autenticado) */}
                {isAuthenticated && (
                    <div className="flex gap-2">
                        <button 
                            onClick={() => onEdit(memory)} 
                            className="p-3 border border-stone-200 text-stone-400 rounded-full hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-500 transition" 
                            title="Editar"
                        >
                            <Edit2 size={16}/>
                        </button>
                        <button 
                            onClick={() => onDelete(memory.id)} 
                            className="p-3 border border-stone-200 text-stone-400 rounded-full hover:bg-red-50 hover:border-red-200 hover:text-red-500 transition" 
                            title="Eliminar"
                        >
                            <Trash2 size={16}/>
                        </button>
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

// NUEVO: MODAL DE EDICIÓN
const EditMemoryModal = ({ memory, onClose, onSave }) => {
    const [t, setT] = useState(memory.title);
    const [l, setL] = useState(memory.location);
    const [d, setD] = useState(memory.description);
    const [date, setDate] = useState(memory.date);
    const [saving, setSaving] = useState(false);

    const handleSave = async () => {
        setSaving(true);
        try {
            await onSave(memory.id, {
                title: t,
                location: l,
                description: d,
                date: date
            });
        } catch (err) { console.error(err); setSaving(false); }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/20 backdrop-blur-sm">
            <div className="bg-white p-0 w-full max-w-sm shadow-2xl rounded-sm overflow-hidden">
                <div className="relative aspect-video bg-stone-100 flex justify-center items-center overflow-hidden">
                    <img src={memory.src} className="w-full h-full object-cover opacity-80" />
                    <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                        <span className="text-white text-xs uppercase tracking-widest font-bold drop-shadow-md">Editando</span>
                    </div>
                    <button onClick={onClose} className="absolute top-4 right-4 bg-black/20 text-white p-1 rounded-full hover:bg-black/40"><X size={16}/></button>
                </div>
                <div className="p-6">
                    <h3 className="font-serif italic text-xl mb-4 text-center">Editar Detalles</h3>
                    <div className="space-y-4">
                        <input value={t} onChange={e=>setT(e.target.value)} placeholder="Título..." className="w-full p-2 border-b border-stone-200 focus:outline-none font-serif" />
                        
                        <div className="flex gap-2">
                            <input type="date" value={date} onChange={e=>setDate(e.target.value)} className="w-1/2 p-2 border-b border-stone-200 focus:outline-none font-sans text-sm text-stone-600" />
                            <input value={l} onChange={e=>setL(e.target.value)} placeholder="Lugar..." className="w-1/2 p-2 border-b border-stone-200 focus:outline-none font-sans text-sm" />
                        </div>

                        <textarea value={d} onChange={e=>setD(e.target.value)} placeholder="Nota..." className="w-full p-2 border-b border-stone-200 focus:outline-none resize-none font-serif italic text-sm h-24" />
                        
                        <button 
                            onClick={handleSave} 
                            disabled={saving}
                            className="w-full py-3 bg-indigo-600 text-white rounded-xl text-xs uppercase tracking-widest mt-2 hover:bg-indigo-700 transition flex items-center justify-center gap-2"
                        >
                            {saving ? <Loader className="animate-spin" size={14}/> : <><Save size={14}/> Guardar Cambios</>}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const AuthModal = ({ onClose, onAuthenticated }) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState(false);
  const handleSubmit = (e) => { e.preventDefault(); if (code === SECRET_CODE) { onAuthenticated(); onClose(); } else { setError(true); setTimeout(() => setError(false), 2000); } };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#F5F5F0]/90 backdrop-blur-sm">
      <div className="bg-white w-full max-w-sm p-10 text-center shadow-2xl rounded-sm relative border border-stone-100">
        <WashiTape className="-top-3 left-1/2 -translate-x-1/2" />
        <div className="w-12 h-12 bg-stone-50 rounded-full flex items-center justify-center mx-auto mb-6"><Lock size={20} className="text-stone-400"/></div>
        <h3 className="font-serif italic text-2xl text-stone-800 mb-6">Acceso Privado</h3>
        <form onSubmit={handleSubmit}>
          <input type="password" maxLength={4} className={`w-full text-center text-3xl bg-transparent border-b-2 font-serif focus:outline-none py-2 tracking-[0.5em] ${error ? 'border-rose-400 text-rose-500' : 'border-stone-200 text-stone-800 focus:border-stone-400'}`} placeholder="••••" value={code} onChange={(e) => setCode(e.target.value)} autoFocus />
        </form>
        <button onClick={onClose} className="mt-8 text-[10px] uppercase tracking-widest text-stone-400 hover:text-stone-600">Cancelar</button>
      </div>
    </div>
  );
};

const NoteModal = ({ onClose, notes, onAddNote }) => {
    const [currentNote, setCurrentNote] = useState("Cargando amor...");
    const [isWriting, setIsWriting] = useState(false);
    const [text, setText] = useState('');
    useEffect(() => {
        if (notes && notes.length > 0) { setCurrentNote(notes[Math.floor(Math.random() * notes.length)].text); } 
        else { setCurrentNote("El frasco está vacío. ¡Escribe algo!"); }
    }, [notes]);
    const handleSave = () => { if(text.trim()) { onAddNote(text); setIsWriting(false); setText(''); } };
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/10 backdrop-blur-sm">
            <div className="bg-[#fff9c4] p-8 w-full max-w-md shadow-lg relative rotate-1 border border-yellow-200/50" style={{boxShadow: '2px 2px 5px rgba(0,0,0,0.1)'}}>
                <button onClick={onClose} className="absolute top-2 right-2 opacity-30 hover:opacity-60"><X size={18}/></button>
                {!isWriting ? (
                    <div className="text-center font-handwriting py-4">
                        <h3 className="text-stone-500 text-xs uppercase tracking-widest mb-6 font-sans">Nota Rápida</h3>
                        <p className="text-3xl text-stone-800 leading-relaxed mb-8 transform -rotate-1">"{currentNote}"</p>
                        <div className="flex justify-center gap-6 font-sans">
                            <button onClick={onClose} className="text-xs font-bold uppercase hover:text-rose-500 transition">Cerrar</button>
                            <button onClick={() => setIsWriting(true)} className="text-xs font-bold uppercase text-stone-500 hover:text-stone-800 transition">Nueva</button>
                        </div>
                    </div>
                ) : (
                    <div className="font-handwriting">
                        <textarea autoFocus value={text} onChange={e=>setText(e.target.value)} className="w-full bg-transparent border-none focus:ring-0 h-32 resize-none text-2xl text-center placeholder:text-stone-400/50" placeholder="Escribe aquí..." />
                        <button onClick={handleSave} className="w-full mt-4 bg-stone-800/10 text-stone-800 py-2 rounded text-xs font-sans uppercase tracking-widest hover:bg-stone-800/20 transition">Pegar</button>
                    </div>
                )}
            </div>
        </div>
    );
};

const BucketListModal = ({ onClose, items, onToggle, onAdd, onDelete }) => {
    const [text, setText] = useState('');
    const addItem = (e) => { e.preventDefault(); if(text) { onAdd(text); setText(''); }};
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/10 backdrop-blur-sm">
             <div className="bg-white p-8 w-full max-w-md shadow-xl relative rounded-sm border border-stone-100">
                <div className="flex justify-between items-baseline mb-6 border-b border-stone-100 pb-2">
                    <h3 className="font-serif text-2xl italic text-stone-800">Planes Futuros</h3>
                    <button onClick={onClose}><X size={18} className="text-stone-400"/></button>
                </div>
                <div className="space-y-3 mb-6 max-h-[50vh] overflow-y-auto font-serif">
                    {items.map(i => (
                        <div key={i.id} className={`flex items-center gap-3 p-3 transition-colors group ${i.completed ? 'opacity-40' : 'hover:bg-stone-50'}`}>
                            <button onClick={() => onToggle(i)} className={`w-5 h-5 border border-stone-400 flex items-center justify-center ${i.completed ? 'bg-stone-800 border-stone-800 text-white' : ''}`}>{i.completed && <CheckSquare size={12}/>}</button>
                            <span className={`flex-1 ${i.completed ? 'line-through decoration-stone-400' : ''}`}>{i.text}</span>
                            <button onClick={() => onDelete(i.id)} className="text-stone-200 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition"><Trash2 size={14}/></button>
                        </div>
                    ))}
                    {items.length === 0 && <p className="text-center text-stone-300 italic">Aún no hay planes...</p>}
                </div>
                <form onSubmit={addItem} className="flex gap-2">
                    <input value={text} onChange={e=>setText(e.target.value)} className="flex-1 bg-stone-50 px-4 py-2 border-none focus:ring-1 focus:ring-stone-200 font-serif italic" placeholder="Nuevo plan..." />
                    <button type="submit" className="bg-stone-800 text-white p-2 hover:bg-black transition"><Plus size={20}/></button>
                </form>
             </div>
        </div>
    );
};

const UploadModal = ({ file, onClose, onSave }) => {
    const [t, setT] = useState('');
    const [l, setL] = useState('');
    const [d, setD] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]); // Estado para la fecha
    const [saving, setSaving] = useState(false);
    const src = URL.createObjectURL(file);

    const handleSave = async () => {
        setSaving(true);
        try {
            const compressedBase64 = await compressImage(file);
            onSave({
                title: t || 'Recuerdo',
                location: l,
                description: d,
                date: date, // Usar la fecha seleccionada
                src: compressedBase64 
            });
        } catch (err) { console.error(err); setSaving(false); }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/20 backdrop-blur-sm">
            <div className="bg-white p-0 w-full max-w-sm shadow-2xl rounded-sm overflow-hidden">
                <div className="relative aspect-square bg-stone-100">
                    <img src={src} className="w-full h-full object-cover" />
                    <button onClick={onClose} className="absolute top-4 right-4 bg-black/20 text-white p-1 rounded-full hover:bg-black/40"><X size={16}/></button>
                </div>
                <div className="p-6">
                    <h3 className="font-serif italic text-xl mb-4 text-center">Nuevo Recuerdo</h3>
                    <div className="space-y-4">
                        <input value={t} onChange={e=>setT(e.target.value)} placeholder="Título..." className="w-full p-2 border-b border-stone-200 focus:outline-none font-serif" />
                        
                        <div className="flex gap-2">
                            <input 
                                type="date" 
                                value={date} 
                                onChange={e=>setDate(e.target.value)} 
                                className="w-1/2 p-2 border-b border-stone-200 focus:outline-none font-sans text-sm text-stone-600" 
                            />
                            <input 
                                value={l} 
                                onChange={e=>setL(e.target.value)} 
                                placeholder="Lugar..." 
                                className="w-1/2 p-2 border-b border-stone-200 focus:outline-none font-sans text-sm" 
                            />
                        </div>

                        <textarea value={d} onChange={e=>setD(e.target.value)} placeholder="Nota..." className="w-full p-2 border-b border-stone-200 focus:outline-none resize-none font-serif italic text-sm h-20" />
                        
                        <button 
                            onClick={handleSave} 
                            disabled={saving}
                            className="w-full py-3 bg-stone-900 text-white rounded-xl text-xs uppercase tracking-widest mt-2 hover:bg-black transition flex items-center justify-center gap-2"
                        >
                            {saving ? <Loader className="animate-spin" size={14}/> : 'Colgar Foto'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const PrintLayout = ({ memories, daysTogether }) => (
    <div className="hidden print:block w-full bg-white text-black p-8">
      <div className="flex flex-col items-center justify-center min-h-[90vh] text-center border border-black p-10 mb-8">
        <h1 className="text-6xl font-serif mb-4">Abi & Yo</h1>
        <p className="text-xl italic font-serif text-gray-500 mb-8">Nuestra Historia</p>
        <div className="text-4xl font-bold font-serif">{daysTogether} Días</div>
      </div>
      <div className="columns-2 gap-8">
        {memories.map((memory) => (
          <div key={memory.id} className="break-inside-avoid mb-8 border p-2">
            <img src={memory.src} className="w-full h-auto grayscale mb-2" />
            <h3 className="font-serif text-lg font-bold">{memory.title}</h3>
            <p className="font-serif italic text-sm text-gray-600">{memory.description}</p>
            <p className="text-[10px] uppercase mt-2 text-gray-400">{memory.date}</p>
          </div>
        ))}
      </div>
    </div>
);

// --- APP PRINCIPAL ---
export default function App() {
  const [memories, setMemories] = useState([]);
  const [bucketList, setBucketList] = useState([]);
  const [loveNotes, setLoveNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('grid');
  const [selectedMemory, setSelectedMemory] = useState(null);
  const [uploadFile, setUploadFile] = useState(null);
  const [daysTogether, setDaysTogether] = useState(0);
  const [user, setUser] = useState(null); 
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [showBucketModal, setShowBucketModal] = useState(false);
  const [editingMemory, setEditingMemory] = useState(null); // Estado para editar
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const audioRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const diff = Math.ceil(Math.abs(new Date() - new Date(START_DATE)) / (1000 * 60 * 60 * 24));
    setDaysTogether(diff);
    audioRef.current = new Audio(PLAYLIST[0].src);
    const initAuth = async () => { try { await signInAnonymously(auth); } catch (error) { console.error("Auth error", error); } };
    initAuth();
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => { setUser(currentUser); });
    return () => { if (audioRef.current) audioRef.current.pause(); unsubscribeAuth(); };
  }, []);

  useEffect(() => {
    if (!user) return;
    const memoriesRef = collection(db, 'artifacts', appId, 'public', 'data', 'memories');
    const bucketRef = collection(db, 'artifacts', appId, 'public', 'data', 'bucketList');
    const notesRef = collection(db, 'artifacts', appId, 'public', 'data', 'loveNotes');
    const unsubMemories = onSnapshot(query(memoriesRef, orderBy('date', 'desc')), (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setMemories(data);
        setLoading(false);
    });
    const unsubBucket = onSnapshot(query(bucketRef, orderBy('createdAt', 'desc')), (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setBucketList(data);
    });
    const unsubNotes = onSnapshot(notesRef, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setLoveNotes(data);
    });
    return () => { unsubMemories(); unsubBucket(); unsubNotes(); };
  }, [user]);

  useEffect(() => {
    if(audioRef.current) { if(isPlaying) audioRef.current.play().catch(() => {}); else audioRef.current.pause(); }
  }, [isPlaying]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  const nextSong = () => {
      setCurrentSongIndex(prev => (prev + 1) % PLAYLIST.length);
      if(audioRef.current) { audioRef.current.src = PLAYLIST[(currentSongIndex + 1) % PLAYLIST.length].src; setIsPlaying(true); }
  };

  const handlePrint = () => window.print();
  const handleAddNote = async (text) => { if(user) await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'loveNotes'), { text, createdAt: serverTimestamp() }); };
  const handleAddBucketItem = async (text) => { if(user) await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'bucketList'), { text, completed: false, createdAt: serverTimestamp() }); };
  const handleToggleBucket = async (item) => { if(user) await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bucketList', item.id), { completed: !item.completed }); };
  const handleDeleteBucket = async (id) => { if(user) await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bucketList', id)); };
  
  const handleSaveNewMemory = async (memoryData) => { if(user) await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'memories'), { ...memoryData, createdAt: serverTimestamp() }); setUploadFile(null); };

  // --- NUEVAS FUNCIONES DE ADMIN ---
  const handleDeleteMemory = async (id) => {
      if(!user) return;
      if(window.confirm("¿Estás seguro que quieres eliminar este recuerdo?")) {
          await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'memories', id));
          setSelectedMemory(null);
      }
  };

  const handleUpdateMemory = async (id, updatedData) => {
      if(!user) return;
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'memories', id), updatedData);
      setEditingMemory(null);
      setSelectedMemory(null); // Cerrar para ver los cambios en la grid
  };

  const handleOpenEdit = (memory) => {
      setEditingMemory(memory);
      setSelectedMemory(null); // Cerramos el visor para abrir el editor
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] font-sans text-[#2c1810] pb-20 selection:bg-rose-100 overflow-x-hidden">
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] z-0" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='200' height='200' viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E")` }}></div>
      <input type="file" ref={fileInputRef} onChange={e => e.target.files[0] && setUploadFile(e.target.files[0])} accept="image/*" className="hidden" />

      <header className="relative h-[45vh] mb-12 flex flex-col items-center justify-center pb-12 overflow-hidden">
        <div className="absolute inset-0 z-0">
             <img src="https://images.unsplash.com/photo-1492138786289-d35ea832da43?q=80&w=2000&auto=format&fit=crop" className="w-full h-full object-cover opacity-80 blur-[2px] scale-105" />
             <div className="absolute inset-0 bg-[#FDFBF7]/60"></div>
             <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#FDFBF7]/20 to-[#FDFBF7]"></div>
        </div>
        <div className="relative z-10 flex flex-col items-center text-center px-4">
             <button onClick={() => !isAuthenticated && setShowAuthModal(true)} className="mb-6 bg-white/40 backdrop-blur-md px-4 py-1.5 rounded-full text-[10px] uppercase tracking-[0.3em] hover:bg-white transition flex items-center gap-2 border border-stone-300/50 shadow-sm">
                Abi & Yo {isAuthenticated ? <Unlock size={10} className="text-emerald-500"/> : <Lock size={10} className="text-stone-500"/>}
             </button>
             <h1 className="font-serif italic text-6xl md:text-8xl text-stone-800 mb-2 tracking-tight">Instantes</h1>
             <p className="text-stone-500 font-sans text-xs uppercase tracking-[0.2em]">Nuestra Historia • Desde 2025</p>
        </div>
      </header>

      <div className="sticky top-6 z-40 flex justify-center mb-16 px-4">
         <div className="bg-white/80 backdrop-blur-xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-white/60 rounded-full px-6 py-3 flex items-center gap-6">
            <div className="flex flex-col items-center border-r border-stone-200 pr-6 hidden md:flex"><span className="font-serif italic text-lg leading-none text-stone-800">{daysTogether}</span><span className="text-[8px] uppercase tracking-widest text-stone-400">Días</span></div>
            <div className="flex gap-6 text-stone-400">
                <button onClick={() => setView('grid')} className={`hover:text-stone-800 transition flex items-center gap-2 ${view === 'grid' ? 'text-stone-800' : ''}`}><Grid size={18}/> <span className="text-xs uppercase tracking-wider hidden sm:inline">Galería</span></button>
                <button onClick={() => setView('timeline')} className={`hover:text-stone-800 transition flex items-center gap-2 ${view === 'timeline' ? 'text-stone-800' : ''}`}><Layers size={18}/> <span className="text-xs uppercase tracking-wider hidden sm:inline">Historia</span></button>
            </div>
            {isAuthenticated && (
                <div className="flex gap-3 border-l border-stone-200 pl-6">
                    <button onClick={() => setShowNoteModal(true)} className="hover:text-rose-400 transition" title="Notas"><MessageCircleHeart size={18}/></button>
                    <button onClick={() => setShowBucketModal(true)} className="hover:text-indigo-400 transition" title="Planes"><CheckSquare size={18}/></button>
                    <button onClick={() => fileInputRef.current.click()} className="hover:text-stone-800 transition" title="Agregar"><Plus size={18}/></button>
                </div>
            )}
             <div className="flex items-center gap-2 pl-4 border-l border-stone-200">
                <button onClick={togglePlay} className="text-stone-800 hover:scale-110 transition">{isPlaying ? <Pause size={14} fill="currentColor"/> : <Play size={14} fill="currentColor"/>}</button>
                <button onClick={nextSong} className="text-stone-400 hover:text-stone-600"><SkipForward size={14}/></button>
             </div>
         </div>
      </div>

      <main className="max-w-6xl mx-auto px-4 min-h-[60vh] relative z-10 pb-20">
        {loading ? ( <div className="flex justify-center items-center h-40 opacity-50"><Loader className="animate-spin text-stone-400"/></div> ) : view === 'grid' ? (
            <>
                <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
                    {memories.map((memory) => (<MasonryItem key={memory.id} memory={memory} onClick={setSelectedMemory} />))}
                </div>
                {memories.length === 0 && (<div className="text-center py-20 opacity-50 font-serif italic"><p>Aún no hay fotos colgadas. <br/>¡Usa el botón + para empezar!</p></div>)}
            </>
        ) : (
            <div className="max-w-4xl mx-auto pt-8">
                {memories.map((memory, index) => (<HangingPolaroidItem key={memory.id} memory={memory} index={index} onClick={setSelectedMemory} />))}
                <div className="mt-24 text-center opacity-60"><div className="h-20 w-0.5 border-l-2 border-dashed border-stone-300 mx-auto -mt-20 mb-4"></div><Sparkles className="mx-auto mb-2 text-rose-300" /><span className="font-serif italic text-stone-500 text-lg">Continuará...</span></div>
            </div>
        )}
      </main>

      <footer className="py-10 text-center relative z-10">
         <button onClick={handlePrint} className="text-[10px] uppercase tracking-[0.2em] text-stone-400 hover:text-stone-600 transition flex items-center justify-center gap-2 mx-auto"><Printer size={12}/> Imprimir</button>
      </footer>

      {selectedMemory && (
        <ViewModal 
            memory={selectedMemory} 
            onClose={() => setSelectedMemory(null)} 
            isAuthenticated={isAuthenticated}
            onDelete={handleDeleteMemory}
            onEdit={handleOpenEdit}
        />
      )}
      
      {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} onAuthenticated={() => setIsAuthenticated(true)} />}
      {showNoteModal && <NoteModal onClose={() => setShowNoteModal(false)} notes={loveNotes} onAddNote={handleAddNote} />}
      {showBucketModal && <BucketListModal onClose={() => setShowBucketModal(false)} items={bucketList} onAdd={handleAddBucketItem} onToggle={handleToggleBucket} onDelete={handleDeleteBucket} />}
      {uploadFile && <UploadModal file={uploadFile} onClose={() => setUploadFile(null)} onSave={handleSaveNewMemory} />}
      
      {/* Modal de Editar */}
      {editingMemory && (
        <EditMemoryModal 
            memory={editingMemory} 
            onClose={() => setEditingMemory(null)} 
            onSave={handleUpdateMemory}
        />
      )}

      <PrintLayout memories={memories} daysTogether={daysTogether} />
    </div>
  );
}