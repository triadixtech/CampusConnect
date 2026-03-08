import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, LayoutDashboard, MessageSquare, Bell, FileText, Settings, Search, Menu, GraduationCap } from 'lucide-react';
import Chat from './Chat';

const Dashboard = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [activeTab, setActiveTab] = useState('chat');
    const [isSidebarOpen, setSidebarOpen] = useState(true);

    useEffect(() => {
        const stored = localStorage.getItem('user');
        if (!stored) {
            navigate('/');
        } else {
            setUser(JSON.parse(stored));
        }
    }, [navigate]);

    if (!user) return null;

    const handleLogout = () => {
        localStorage.removeItem('user');
        navigate('/');
    };

    return (
        <div className="flex h-screen bg-slate-900 overflow-hidden text-slate-200">
            {/* Sidebar Navigation */}
            <div className={`transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-20'} bg-slate-900 border-r border-slate-700 flex flex-col`}>
                <div className="h-20 flex items-center justify-between px-4 border-b border-slate-700">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-tr from-purple-500 to-indigo-500 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/30">
                            <span className="font-bold text-white text-xl">C</span>
                        </div>
                        {isSidebarOpen && <span className="font-bold text-lg text-white tracking-wide">CampusConnect</span>}
                    </div>
                    <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="text-slate-400 hover:text-white transition">
                        <Menu className="w-5 h-5" />
                    </button>
                </div>

                <nav className="flex-1 overflow-y-auto py-6 flex flex-col gap-2 px-3">
                    <NavItem icon={<LayoutDashboard />} label="Dashboard" isActive={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} isOpen={isSidebarOpen} />
                    <NavItem icon={<MessageSquare />} label="Messages Workspace" isActive={activeTab === 'chat'} onClick={() => setActiveTab('chat')} isOpen={isSidebarOpen} />
                    <NavItem icon={<Bell />} label="Announcements" isActive={activeTab === 'announcements'} onClick={() => setActiveTab('announcements')} isOpen={isSidebarOpen} />
                    <NavItem icon={<FileText />} label="Shared Resources" isActive={activeTab === 'files'} onClick={() => setActiveTab('files')} isOpen={isSidebarOpen} />
                </nav>

                <div className="p-4 border-t border-slate-700">
                    <div className={`flex items-center gap-3 ${!isSidebarOpen && 'justify-center'}`}>
                        <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center font-bold text-purple-400 border border-slate-600">
                            {user.name.charAt(0)}
                        </div>
                        {isSidebarOpen && (
                            <div className="flex-1 overflow-hidden">
                                <p className="text-sm font-medium text-white truncate">{user.name}</p>
                                <p className="text-xs text-slate-400 truncate">{user.role} - {user.department}</p>
                            </div>
                        )}
                        {isSidebarOpen && (
                            <button title="Logout" onClick={handleLogout} className="text-slate-400 hover:text-red-400 transition ml-auto">
                                <LogOut className="w-5 h-5" />
                            </button>
                        )}
                    </div>
                    {!isSidebarOpen && (
                        <button title="Logout" onClick={handleLogout} className="mt-4 w-full flex justify-center text-slate-400 hover:text-red-400 transition">
                            <LogOut className="w-5 h-5" />
                        </button>
                    )}
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col h-full bg-[#0a0f1c] relative">
                {/* Header */}
                <header className="h-20 bg-slate-900/50 backdrop-blur-md border-b border-slate-700 flex justify-between items-center px-8 shrink-0 z-10 sticky top-0">
                    <h2 className="text-xl font-semibold text-white capitalize">{activeTab.replace('-', ' ')}</h2>
                    <div className="flex items-center gap-5">
                        <div className="relative group">
                            <Search className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2 group-hover:text-purple-400 transition" />
                            <input type="text" placeholder="Search across campus..." className="bg-slate-800/80 border border-slate-700 focus:border-purple-500 rounded-full py-2 pl-10 pr-4 w-64 text-sm focus:outline-none transition focus:ring-1 focus:ring-purple-500 text-slate-200" />
                        </div>
                        <button className="relative w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition">
                            <Bell className="w-5 h-5" />
                            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full animate-ping"></span>
                        </button>
                    </div>
                </header>

                {/* Dynamic Content */}
                <div className="flex-1 overflow-y-auto no-scrollbar relative p-6">
                    {activeTab === 'chat' && <Chat user={user} />}
                    {activeTab === 'dashboard' && <WidgetView user={user} />}
                    {activeTab === 'announcements' && <Announcements />}
                    {activeTab === 'files' && <FilesModule />}
                </div>
            </div>
        </div>
    );
};

// Sub-components
const NavItem = ({ icon, label, isActive, onClick, isOpen }) => (
    <button
        onClick={onClick}
        className={`flex items-center gap-3 w-full p-3 rounded-xl transition ${isActive ? 'bg-gradient-to-r from-purple-600/20 to-indigo-600/10 text-purple-400 border border-purple-500/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            } ${!isOpen && 'justify-center'}`}
        title={label}
    >
        {React.cloneElement(icon, { className: `w-5 h-5 ${isActive && 'text-purple-400'}` })}
        {isOpen && <span className="font-medium">{label}</span>}
    </button>
);

const WidgetView = ({ user }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in-up">
        {/* Welcome Card */}
        <div className="col-span-1 md:col-span-2 lg:col-span-3 bg-gradient-to-br from-indigo-900/80 to-purple-900/40 rounded-3xl p-8 border border-purple-500/20 shadow-xl backdrop-blur-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-20 pointer-events-none">
                <GraduationCap className="w-48 h-48 text-purple-300" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">Welcome back, {user.name}! 👋</h1>
            <p className="text-slate-300 max-w-xl text-lg">You have <strong className="text-purple-400">3 new announcements</strong> and <strong className="text-cyan-400">5 unread messages</strong> since your last login.</p>
            <button className="mt-6 px-6 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg shadow-lg font-medium transition cursor-pointer z-10 relative">View Updates</button>
        </div>

        {/* Stat Widgets */}
        {['Active Students', 'Department Channels', 'Online Faculty'].map((item, i) => (
            <div key={i} className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-6 hover:border-purple-500/30 transition">
                <h3 className="text-slate-400 text-sm font-medium">{item}</h3>
                <p className="text-3xl font-bold text-white mt-3">{Math.floor(Math.random() * 500) + 50}</p>
                <div className="mt-4 h-1 w-full bg-slate-700 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-cyan-400 to-purple-500 rounded-full" style={{ width: `${Math.random() * 100}%` }}></div>
                </div>
            </div>
        ))}
    </div>
);

const Announcements = () => (
    <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold text-white">Institute Announcements</h2>
            <button className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition border border-slate-600">Filter Recent</button>
        </div>
        {[
            { title: 'Mid-Semester Exam Schedule Released', date: '2 hrs ago', type: 'important', content: 'The finalized schedule for the mid-semester examinations has been published. Please check the resources tab.' },
            { title: 'Campus Wi-Fi Maintenance Notice', date: '1 day ago', type: 'info', content: 'IT department will be conducting routine maintenance on the main campus network this Saturday from 2 AM to 5 AM.' }
        ].map((ann, i) => (
            <div key={i} className={`p-6 rounded-2xl border ${ann.type === 'important' ? 'bg-red-900/20 border-red-500/30' : 'bg-slate-800/40 border-slate-700'} backdrop-blur-sm transition hover:scale-[1.01]`}>
                <div className="flex items-center gap-3 mb-3">
                    {ann.type === 'important' && <span className="px-2.5 py-1 bg-red-500/20 text-red-400 text-xs font-bold rounded-lg uppercase tracking-wider backdrop-blur-md">High Priority</span>}
                    <span className="text-sm text-slate-400">{ann.date}</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{ann.title}</h3>
                <p className="text-slate-300 leading-relaxed">{ann.content}</p>
            </div>
        ))}
    </div>
);

const FilesModule = () => (
    <div className="flex items-center justify-center h-full flex-col text-slate-400 animate-pulse">
        <FileText className="w-16 h-16 mb-4 opacity-50" />
        <h2 className="text-xl font-medium">Document Vault</h2>
        <p className="mt-2 text-sm">Easily share and access PDFs, images, and notes (Coming in phase 2)</p>
    </div>
);

export default Dashboard;
