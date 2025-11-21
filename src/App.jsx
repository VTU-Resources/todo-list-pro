import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Check, 
  Plus, 
  Calendar, 
  Home, 
  Settings, 
  BarChart3, 
  Trash2, 
  Clock, 
  Tag, 
  Flag, 
  X, 
  Moon, 
  Sun, 
  ChevronRight,
  Play,
  Pause,
  RotateCcw,
  Minus
} from 'lucide-react';

// --- Utilities ---

const generateId = () => Math.random().toString(36).substr(2, 9);

const formatDate = (dateString) => {
  if (!dateString) return '';
  const options = { month: 'short', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('en-US', options);
};

// --- Components ---

// 1. Progress Ring for Stats
const ProgressRing = ({ radius, stroke, progress, color }) => {
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center">
      <svg
        height={radius * 2}
        width={radius * 2}
        className="rotate-[-90deg] transition-all duration-500"
      >
        <circle
          stroke="currentColor"
          strokeOpacity="0.1"
          fill="transparent"
          strokeWidth={stroke}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        <circle
          stroke={color}
          fill="transparent"
          strokeWidth={stroke}
          strokeDasharray={circumference + ' ' + circumference}
          style={{ strokeDashoffset }}
          strokeLinecap="round"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
      </svg>
      <div className={`absolute text-xs font-black ${color.replace('bg-', 'text-')}`}>{Math.round(progress)}%</div>
    </div>
  );
};

// 2. Task Item Component
const TaskItem = ({ task, onToggle, onDelete, accentColor }) => {
  const priorityColors = {
    High: 'text-red-500 bg-red-500/10 border-red-500/20',
    Medium: 'text-orange-500 bg-orange-500/10 border-orange-500/20',
    Low: 'text-green-500 bg-green-500/10 border-green-500/20',
  };

  return (
    <div 
      className={`group relative flex items-start gap-3 p-5 rounded-2xl mb-3 transition-all duration-300 border-2 border-transparent hover:border-gray-100 dark:hover:border-gray-700 bg-white dark:bg-gray-800 shadow-sm active:scale-[0.98]`}
    >
      <button
        onClick={() => onToggle(task.id)}
        className={`mt-1 flex-shrink-0 h-7 w-7 rounded-full border-[3px] flex items-center justify-center transition-colors ${
          task.completed 
            ? `bg-${accentColor}-500 border-${accentColor}-500` 
            : 'border-gray-300 dark:border-gray-600'
        }`}
      >
        {task.completed && <Check size={16} className="text-white" strokeWidth={3} />}
      </button>

      <div className="flex-1 min-w-0">
        <h3 className={`text-lg font-bold text-gray-900 dark:text-white truncate transition-all tracking-tight ${
          task.completed ? 'line-through text-gray-400 dark:text-gray-500' : ''
        }`}>
          {task.title}
        </h3>
        <div className="flex items-center gap-2 mt-2 flex-wrap">
          {task.category && (
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 tracking-wide uppercase">
              {task.category}
            </span>
          )}
          {task.dueDate && (
            <span className={`text-[11px] font-bold flex items-center gap-1 px-2 py-1 rounded-lg bg-gray-50 dark:bg-gray-700/50 ${task.completed ? 'text-gray-400' : 'text-gray-500'}`}>
              <Calendar size={12} strokeWidth={2.5} />
              {formatDate(task.dueDate)}
            </span>
          )}
          {task.priority && (
            <span className={`text-[11px] font-bold px-2 py-1 rounded-lg border ${priorityColors[task.priority]} uppercase tracking-wide`}>
              {task.priority}
            </span>
          )}
        </div>
      </div>

      <button 
        onClick={() => onDelete(task.id)}
        className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 hover:text-red-500 p-2"
      >
        <Trash2 size={20} strokeWidth={2.5} />
      </button>
    </div>
  );
};

// 3. Main App Component
export default function App() {
  // -- State --
  const [activeTab, setActiveTab] = useState('home'); 
  const [showAddModal, setShowAddModal] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [accent, setAccent] = useState('orange'); 
  
  // Data
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('protasker-tasks');
    return saved ? JSON.parse(saved) : [
      { id: '1', title: 'Design Pro Interface', category: 'Work', priority: 'High', completed: false, dueDate: new Date().toISOString() },
      { id: '2', title: 'Gym Session', category: 'Health', priority: 'Medium', completed: true, dueDate: null },
    ];
  });

  const [newTask, setNewTask] = useState({ title: '', category: 'Personal', priority: 'Medium', dueDate: '' });

  // Focus Timer State
  const [timerActive, setTimerActive] = useState(false);
  const [focusDuration, setFocusDuration] = useState(25); // in minutes
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [focusMode, setFocusMode] = useState('Work'); 

  // -- Effects --
  useEffect(() => {
    localStorage.setItem('protasker-tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    let interval = null;
    if (timerActive && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft(t => t - 1), 1000);
    } else if (timeLeft === 0) {
      setTimerActive(false);
    }
    return () => clearInterval(interval);
  }, [timerActive, timeLeft]);

  // -- Handlers --
  const addTask = () => {
    if (!newTask.title.trim()) return;
    setTasks([{ ...newTask, id: generateId(), completed: false }, ...tasks]);
    setNewTask({ title: '', category: 'Personal', priority: 'Medium', dueDate: '' });
    setShowAddModal(false);
  };

  const toggleTask = (id) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  // Timer Handlers
  const adjustTime = (amount) => {
    if (timerActive) return;
    const newDuration = Math.max(1, Math.min(999, focusDuration + amount));
    setFocusDuration(newDuration);
    setTimeLeft(newDuration * 60);
  };

  const handleManualTimeChange = (e) => {
    if (timerActive) return;
    const val = e.target.value;
    
    // Allow empty string for typing, otherwise clamp
    if (val === '') {
        setFocusDuration('');
        return;
    }

    const num = parseInt(val, 10);
    if (!isNaN(num) && num > 0 && num <= 999) {
        setFocusDuration(num);
        setTimeLeft(num * 60);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // -- Computed --
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const progress = total === 0 ? 0 : (completed / total) * 100;
    return { total, completed, progress };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    return [...tasks].sort((a, b) => (a.completed === b.completed ? 0 : a.completed ? 1 : -1));
  }, [tasks]);

  // -- Styles --
  const accentColors = {
    violet: 'text-violet-500 bg-violet-500 border-violet-500',
    blue: 'text-blue-500 bg-blue-500 border-blue-500',
    emerald: 'text-emerald-500 bg-emerald-500 border-emerald-500',
    rose: 'text-rose-500 bg-rose-500 border-rose-500',
    orange: 'text-orange-500 bg-orange-500 border-orange-500', 
  };

  const accentText = {
    violet: 'text-violet-500',
    blue: 'text-blue-500',
    emerald: 'text-emerald-500',
    rose: 'text-rose-500',
    orange: 'text-orange-500',
  };
  
  const accentBg = {
    violet: 'bg-violet-500',
    blue: 'bg-blue-500',
    emerald: 'bg-emerald-500',
    rose: 'bg-rose-500',
    orange: 'bg-orange-500',
  };

  // -- Render Content based on Tab --
  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <div className="space-y-8 pb-28 pt-8 px-6">
            {/* Header */}
            <div className="flex justify-between items-end">
              <div>
                <p className="text-gray-500 dark:text-gray-400 text-sm font-bold uppercase tracking-widest mb-1">My Tasks</p>
                <h1 className="text-4xl font-black text-gray-900 dark:text-white tracking-tight">Today</h1>
              </div>
              <div className="flex items-center gap-3 bg-white dark:bg-gray-800 p-3 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700/50">
                <div className="text-right mr-1">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Daily Goal</div>
                  <div className={`text-xl font-black ${accentText[accent]}`}>{Math.round(stats.progress)}%</div>
                </div>
                <ProgressRing radius={26} stroke={5} progress={stats.progress} color={accent === 'violet' ? '#8b5cf6' : accent === 'blue' ? '#3b82f6' : accent === 'emerald' ? '#10b981' : accent === 'rose' ? '#f43f5e' : '#f97316'} />
              </div>
            </div>

            {/* Filter Chips */}
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
               {['All', 'Personal', 'Work', 'Urgent'].map(cat => (
                 <button key={cat} className={`px-6 py-2.5 rounded-full text-sm font-bold whitespace-nowrap transition-all active:scale-95 ${cat === 'All' ? `${accentBg[accent]} text-white shadow-lg shadow-${accent}-500/30` : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700'}`}>
                   {cat}
                 </button>
               ))}
            </div>

            {/* Tasks */}
            <div className="space-y-1">
              {filteredTasks.length === 0 ? (
                <div className="text-center py-20 opacity-60">
                  <div className={`w-24 h-24 mx-auto mb-6 rounded-3xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center ${accentText[accent]} shadow-inner`}>
                    <Check size={48} strokeWidth={3} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">All Caught Up!</h3>
                  <p className="text-gray-500 font-medium">No pending tasks for today.</p>
                </div>
              ) : (
                filteredTasks.map(task => (
                  <TaskItem 
                    key={task.id} 
                    task={task} 
                    onToggle={toggleTask} 
                    onDelete={deleteTask} 
                    accentColor={accent}
                  />
                ))
              )}
            </div>
          </div>
        );

      case 'focus':
        return (
          <div className="h-full flex flex-col items-center justify-center px-8 text-center relative">
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/5 pointer-events-none"></div>
            
            <div className={`mb-8 p-4 rounded-3xl ${accentBg[accent]} bg-opacity-10 backdrop-blur-sm border border-${accent}-500/20 transition-all duration-500 ${timerActive ? 'scale-90 opacity-50' : 'scale-100 opacity-100'}`}>
              <Clock size={48} className={accentText[accent]} strokeWidth={2.5} />
            </div>
            
            <h2 className={`text-3xl font-black text-gray-900 dark:text-white mb-3 tracking-tight transition-all duration-500 ${timerActive ? 'opacity-0 h-0 overflow-hidden mb-0' : 'opacity-100'}`}>{focusMode} Mode</h2>
            <p className={`text-gray-500 font-medium mb-12 max-w-xs leading-relaxed transition-all duration-500 ${timerActive ? 'opacity-0 h-0 overflow-hidden mb-0' : 'opacity-100'}`}>Set your time and stay laser-focused on your priority tasks.</p>
            
            {/* Timer Display with Controls */}
            <div className="relative mb-16 flex items-center justify-center gap-6 w-full">
              {/* Decrease Time - HIDDEN WHEN ACTIVE */}
               <button 
                onClick={() => adjustTime(-5)}
                disabled={timerActive}
                className={`p-3 rounded-2xl bg-gray-100 dark:bg-gray-800 text-gray-400 hover:text-gray-900 dark:hover:text-white transition-all duration-500 disabled:opacity-0 disabled:pointer-events-none ${timerActive ? 'w-0 p-0 overflow-hidden' : 'w-12'}`}
              >
                <Minus size={24} strokeWidth={3} />
              </button>

              {/* Editable Timer Display */}
              <div className={`font-black tracking-tighter tabular-nums ${accentText[accent]} drop-shadow-2xl flex items-baseline justify-center transition-all duration-500 ${timerActive ? 'scale-125' : 'scale-100'}`}>
                {timerActive ? (
                    <span className="text-7xl sm:text-8xl">{formatTime(timeLeft)}</span>
                ) : (
                    <div className="flex items-center">
                        <input 
                           type="number"
                           value={focusDuration}
                           onChange={handleManualTimeChange}
                           className={`text-7xl sm:text-8xl w-[1.8em] text-center bg-transparent border-b-4 border-transparent focus:border-${accent}-500 outline-none ${accentText[accent]} p-0 m-0 placeholder-transparent`}
                           placeholder="25"
                        />
                        <span className="text-2xl ml-1 opacity-50">m</span>
                    </div>
                )}
              </div>

              {/* Increase Time - HIDDEN WHEN ACTIVE */}
              <button 
                onClick={() => adjustTime(5)}
                disabled={timerActive}
                className={`p-3 rounded-2xl bg-gray-100 dark:bg-gray-800 text-gray-400 hover:text-gray-900 dark:hover:text-white transition-all duration-500 disabled:opacity-0 disabled:pointer-events-none ${timerActive ? 'w-0 p-0 overflow-hidden' : 'w-12'}`}
              >
                <Plus size={24} strokeWidth={3} />
              </button>
            </div>

            <div className="flex items-center gap-8">
              <button 
                onClick={() => {
                  setTimerActive(false);
                  const def = 25;
                  setFocusDuration(def);
                  setTimeLeft(def * 60);
                }}
                className="p-5 rounded-2xl bg-gray-200 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors active:scale-95"
              >
                <RotateCcw size={26} strokeWidth={2.5} />
              </button>
              
              <button 
                onClick={() => setTimerActive(!timerActive)}
                className={`h-24 w-24 rounded-3xl shadow-xl shadow-${accent}-500/30 transition-all active:scale-95 text-white ${accentBg[accent]} flex items-center justify-center`}
              >
                {timerActive ? <Pause size={42} fill="currentColor" /> : <Play size={42} fill="currentColor" className="ml-2" />}
              </button>
            </div>
            
            {/* Current setting indicator */}
            {!timerActive && (
              <p className="mt-8 text-xs font-bold uppercase tracking-widest text-gray-400 animate-pulse">
                Tap number to edit
              </p>
            )}
          </div>
        );
      
      case 'stats':
        return (
          <div className="space-y-8 pb-24 pt-8 px-6">
            <h1 className="text-3xl font-black text-gray-900 dark:text-white">Analytics</h1>
            
            <div className="grid grid-cols-2 gap-5">
              <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-lg border border-gray-100 dark:border-gray-700 flex flex-col justify-between h-40 relative overflow-hidden group">
                <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity ${accentText[accent]}`}>
                   <Check size={64} strokeWidth={4} />
                </div>
                <div className="text-sm text-gray-500 font-bold uppercase tracking-wider">Completed</div>
                <div className={`text-5xl font-black ${accentText[accent]}`}>{stats.completed}</div>
              </div>
              
              <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-lg border border-gray-100 dark:border-gray-700 flex flex-col justify-between h-40 relative overflow-hidden group">
                 <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 text-gray-400">
                   <Clock size={64} strokeWidth={4} />
                </div>
                <div className="text-sm text-gray-500 font-bold uppercase tracking-wider">Pending</div>
                <div className="text-5xl font-black text-gray-900 dark:text-white">{stats.total - stats.completed}</div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-lg border border-gray-100 dark:border-gray-700">
              <div className="flex justify-between items-center mb-6">
                 <h3 className="text-xl font-bold text-gray-900 dark:text-white">Completion Rate</h3>
                 <span className={`text-2xl font-black ${accentText[accent]}`}>{Math.round(stats.progress)}%</span>
              </div>
              <div className="h-6 w-full bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden p-1">
                <div 
                  className={`h-full ${accentBg[accent]} rounded-full shadow-sm transition-all duration-1000 ease-out relative`} 
                  style={{ width: `${stats.progress}%` }}
                >
                  <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'settings':
        return (
          <div className="space-y-8 pb-24 pt-8 px-6">
             <h1 className="text-3xl font-black text-gray-900 dark:text-white">Settings</h1>

             <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden">
               <div className="p-6 flex items-center justify-between border-b border-gray-100 dark:border-gray-700">
                 <div className="flex items-center gap-4">
                   <div className="p-3 rounded-2xl bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white">
                     {darkMode ? <Moon size={24} strokeWidth={2.5} /> : <Sun size={24} strokeWidth={2.5} />}
                   </div>
                   <span className="font-bold text-lg text-gray-900 dark:text-white">Dark Mode</span>
                 </div>
                 <button 
                   onClick={() => setDarkMode(!darkMode)}
                   className={`w-16 h-9 rounded-full transition-colors relative shadow-inner ${darkMode ? accentBg[accent] : 'bg-gray-300'}`}
                 >
                   <div className={`absolute top-1 w-7 h-7 bg-white rounded-full shadow-md transition-transform duration-300 ${darkMode ? 'translate-x-8' : 'translate-x-1'}`}></div>
                 </button>
               </div>
               
               <div className="p-6">
                  <div className="mb-4 font-bold text-lg text-gray-900 dark:text-white">Accent Theme</div>
                  <div className="flex gap-4 flex-wrap">
                    {Object.keys(accentBg).map(color => (
                      <button
                        key={color}
                        onClick={() => setAccent(color)}
                        className={`w-12 h-12 rounded-2xl ${accentBg[color]} flex items-center justify-center text-white transition-all shadow-lg shadow-${color}-500/30 ${accent === color ? 'scale-110 ring-4 ring-offset-2 dark:ring-offset-gray-800 ring-gray-300' : 'opacity-60 hover:opacity-100 hover:scale-105'}`}
                      >
                        {accent === color && <Check size={20} strokeWidth={4} />}
                      </button>
                    ))}
                  </div>
               </div>
             </div>

             <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-lg border border-gray-100 dark:border-gray-700 p-6">
               <div className="flex items-center gap-4 mb-2">
                 <div className={`p-2 rounded-xl ${accentBg[accent]} bg-opacity-10`}>
                    <Flag className={accentText[accent]} size={20} strokeWidth={3} />
                 </div>
                 <h3 className="font-bold text-lg text-gray-900 dark:text-white">Pro Features</h3>
               </div>
               <p className="text-sm text-gray-500 font-medium leading-relaxed">
                 You are running the updated Pro build. Local storage persistence enabled. High-contrast visibility enabled.
               </p>
             </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className={`${darkMode ? 'dark' : ''} h-screen w-full bg-gray-100 dark:bg-black transition-colors duration-300 flex flex-col overflow-hidden font-sans`}>
      {/* Mobile Container Constraint */}
      <div className="flex-1 w-full max-w-md mx-auto relative bg-gray-50 dark:bg-gray-900 shadow-2xl h-full overflow-hidden border-x border-gray-200 dark:border-gray-800">
        
        {/* Main Content Area */}
        <div className="h-full overflow-y-auto scrollbar-hide">
          {renderContent()}
        </div>

        {/* Floating Add Button & Bottom Bar */}
        <div className="absolute bottom-0 w-full z-20">
          
          {/* Gradient Fade */}
          <div className="h-12 bg-gradient-to-t from-white dark:from-gray-900 to-transparent w-full absolute -top-12 pointer-events-none"></div>

          {/* FAB - Centered & Larger - HIDDEN IN FOCUS MODE to prevent overlap */}
          {activeTab !== 'focus' && (
            <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 z-30 animate-in zoom-in duration-300">
              <button
                onClick={() => setShowAddModal(true)}
                className={`w-16 h-16 rounded-3xl ${accentBg[accent]} text-white shadow-2xl shadow-${accent}-500/50 flex items-center justify-center transition-transform hover:scale-105 active:scale-90 ring-4 ring-gray-50 dark:ring-gray-900`}
              >
                <Plus size={32} strokeWidth={3.5} />
              </button>
            </div>
          )}

          {/* Bottom Navigation */}
          <div className="w-full bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 pb-safe rounded-t-[30px] shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
            <div className="flex justify-between items-center px-6 h-20">
              
              <button 
                onClick={() => setActiveTab('home')}
                className={`flex flex-col items-center justify-center w-14 gap-1.5 transition-colors ${activeTab === 'home' ? accentText[accent] : 'text-gray-300 dark:text-gray-600 hover:text-gray-500'}`}
              >
                <Home size={26} strokeWidth={activeTab === 'home' ? 3 : 2.5} fill={activeTab === 'home' ? "currentColor" : "none"} fillOpacity={0.2} />
                {activeTab === 'home' && <span className="text-[10px] font-black tracking-wide">Home</span>}
              </button>

              <button 
                onClick={() => setActiveTab('focus')}
                className={`flex flex-col items-center justify-center w-14 gap-1.5 transition-colors ${activeTab === 'focus' ? accentText[accent] : 'text-gray-300 dark:text-gray-600 hover:text-gray-500'} mr-6`}
              >
                <Clock size={26} strokeWidth={activeTab === 'focus' ? 3 : 2.5} fill={activeTab === 'focus' ? "currentColor" : "none"} fillOpacity={0.2} />
                {activeTab === 'focus' && <span className="text-[10px] font-black tracking-wide">Focus</span>}
              </button>

              <button 
                onClick={() => setActiveTab('stats')}
                className={`flex flex-col items-center justify-center w-14 gap-1.5 transition-colors ${activeTab === 'stats' ? accentText[accent] : 'text-gray-300 dark:text-gray-600 hover:text-gray-500'} ml-6`}
              >
                <BarChart3 size={26} strokeWidth={activeTab === 'stats' ? 3 : 2.5} fill={activeTab === 'stats' ? "currentColor" : "none"} fillOpacity={0.2} />
                {activeTab === 'stats' && <span className="text-[10px] font-black tracking-wide">Stats</span>}
              </button>

              <button 
                onClick={() => setActiveTab('settings')}
                className={`flex flex-col items-center justify-center w-14 gap-1.5 transition-colors ${activeTab === 'settings' ? accentText[accent] : 'text-gray-300 dark:text-gray-600 hover:text-gray-500'}`}
              >
                <Settings size={26} strokeWidth={activeTab === 'settings' ? 3 : 2.5} fill={activeTab === 'settings' ? "currentColor" : "none"} fillOpacity={0.2} />
                {activeTab === 'settings' && <span className="text-[10px] font-black tracking-wide">Set</span>}
              </button>

            </div>
          </div>
        </div>

        {/* Add Task Modal Overlay - UPDATED to be Smaller & Popup */}
        {showAddModal && (
          <div className="absolute inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-gray-800 w-full max-w-xs rounded-[32px] p-6 shadow-2xl animate-in zoom-in-95 fade-in duration-200 border border-white/10">
              <div className="flex justify-between items-center mb-5">
                <h2 className="text-xl font-black text-gray-900 dark:text-white tracking-tight">New Task</h2>
                <button onClick={() => setShowAddModal(false)} className="p-2 bg-gray-100 dark:bg-gray-700 rounded-full text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                  <X size={18} strokeWidth={3} />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-1 block">Task Title</label>
                  <input 
                    type="text" 
                    placeholder="What's the mission?"
                    autoFocus
                    value={newTask.title}
                    onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                    className="w-full p-3 bg-gray-50 dark:bg-gray-900 border-2 border-transparent rounded-xl font-bold text-gray-900 dark:text-white placeholder-gray-400 focus:border-gray-200 dark:focus:border-gray-700 outline-none transition-all"
                  />
                </div>

                <div className="flex gap-3">
                  <div className="flex-1">
                     <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-1 block">Category</label>
                     <div className="relative">
                        <Tag className="absolute left-3 top-3.5 text-gray-400" size={14} strokeWidth={2.5} />
                        <select 
                          value={newTask.category}
                          onChange={(e) => setNewTask({...newTask, category: e.target.value})}
                          className="w-full pl-9 pr-3 py-3 bg-gray-50 dark:bg-gray-900 border-none rounded-xl text-sm font-bold text-gray-900 dark:text-white outline-none appearance-none"
                        >
                          <option>Personal</option>
                          <option>Work</option>
                          <option>Shopping</option>
                          <option>Health</option>
                        </select>
                     </div>
                  </div>
                  
                  <div className="flex-1">
                     <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-1 block">Priority</label>
                     <div className="relative">
                        <Flag className="absolute left-3 top-3.5 text-gray-400" size={14} strokeWidth={2.5} />
                        <select 
                          value={newTask.priority}
                          onChange={(e) => setNewTask({...newTask, priority: e.target.value})}
                          className="w-full pl-9 pr-3 py-3 bg-gray-50 dark:bg-gray-900 border-none rounded-xl text-sm font-bold text-gray-900 dark:text-white outline-none appearance-none"
                        >
                          <option>Low</option>
                          <option>Medium</option>
                          <option>High</option>
                        </select>
                     </div>
                  </div>
                </div>
                
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-1 block">Due Date</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-3.5 text-gray-400" size={14} strokeWidth={2.5} />
                    <input 
                      type="date"
                      value={newTask.dueDate}
                      onChange={(e) => setNewTask({...newTask, dueDate: e.target.value})}
                      className="w-full pl-9 pr-3 py-3 bg-gray-50 dark:bg-gray-900 border-none rounded-xl text-sm font-bold text-gray-900 dark:text-white outline-none appearance-none"
                    />
                  </div>
                </div>

                <button 
                  onClick={addTask}
                  className={`w-full py-4 rounded-xl font-black text-md text-white shadow-lg shadow-${accent}-500/20 mt-2 transform transition-all active:scale-95 hover:brightness-110 ${accentBg[accent]}`}
                >
                  Create Mission
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}