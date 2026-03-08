import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import axios from 'axios';
import { Send, Users, Hash, Paperclip, Smile } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const socket = io(API_URL);

const Chat = ({ user }) => {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [channel, setChannel] = useState('General');
    const messagesEndRef = useRef(null);

    const channels = ['General', 'Faculty Group', 'IT Department', 'Management', 'Student Board'];

    useEffect(() => {
        socket.emit('joinChannel', channel);
        fetchMessages(channel);

        const receiveMessageHandler = (msg) => {
            setMessages((prev) => [...prev, msg]);
        };

        socket.on('receiveMessage', receiveMessageHandler);
        return () => socket.off('receiveMessage', receiveMessageHandler);
    }, [channel]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const fetchMessages = async (ch) => {
        try {
            const res = await axios.get(`${API_URL}/api/messages/${ch}`);
            setMessages(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleSend = (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        socket.emit('sendMessage', {
            senderId: user._id,
            content: newMessage,
            channel
        });
        setNewMessage('');
    };

    return (
        <div className="flex h-[calc(100vh-8rem)] rounded-3xl overflow-hidden glass-panel border border-slate-700/50 shadow-2xl relative z-20">
            {/* Channels Sidebar */}
            <div className="w-72 bg-slate-900/90 border-r border-slate-700/50 flex flex-col backdrop-blur-md">
                <div className="p-4 border-b border-slate-700/50 flex items-center justify-between">
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                        <Users className="w-5 h-5 text-purple-400" />
                        Channels
                    </h2>
                </div>
                <div className="flex-1 overflow-y-auto p-3 space-y-1 custom-scrollbar">
                    {channels.map((ch) => (
                        <button
                            key={ch}
                            onClick={() => setChannel(ch)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${channel === ch
                                ? 'bg-gradient-to-r from-purple-600/30 to-indigo-600/10 text-white font-medium shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)]'
                                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                                }`}
                        >
                            <Hash className={`w-4 h-4 ${channel === ch ? 'text-purple-400' : 'text-slate-500'}`} />
                            <span className="truncate">{ch}</span>
                            {channel === ch && <span className="w-2 h-2 rounded-full bg-cyan-400 ml-auto animate-pulse"></span>}
                        </button>
                    ))}
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col bg-slate-900/60 backdrop-blur-md relative">
                {/* Chat Header */}
                <div className="h-16 px-6 border-b border-slate-700/50 flex items-center justify-between bg-slate-900/40">
                    <div className="flex items-center gap-3">
                        <Hash className="w-5 h-5 text-purple-400" />
                        <h3 className="font-bold text-lg text-white">{channel}</h3>
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-xs text-slate-400 border border-slate-700 flex items-center gap-1.5 ml-2 shadow-sm"><div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div> Online</span>
                    </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6 flex flex-col">
                    {messages.length === 0 ? (
                        <div className="flex-1 flex flex-col items-center justify-center text-slate-500 animate-fade-in text-center">
                            <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-4">
                                <Hash className="w-8 h-8 opacity-50 text-purple-400" />
                            </div>
                            <p>Welcome to the start of the <strong>#{channel}</strong> channel.</p>
                            <p className="text-sm mt-1">This is the beginning of your conversation.</p>
                        </div>
                    ) : (
                        messages.map((msg, idx) => {
                            const prevMsg = messages[idx - 1];
                            const isConsecutive = prevMsg && prevMsg.sender?._id === msg.sender?._id;
                            const isMine = msg.sender?._id === user._id;

                            return (
                                <div key={msg._id || idx} className={`flex gap-4 max-w-3xl ${isMine ? 'ml-auto' : ''} group animate-fade-in-up`}>
                                    {!isMine && (
                                        <div className="shrink-0 flex flex-col justify-end">
                                            {!isConsecutive ? (
                                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-purple-500/20 text-white font-bold border border-slate-700">
                                                    {msg.sender?.name?.charAt(0) || '?'}
                                                </div>
                                            ) : <div className="w-10" />}
                                        </div>
                                    )}

                                    <div className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                                        {!isConsecutive && !isMine && (
                                            <div className="flex items-baseline gap-2 mb-1.5 pl-1">
                                                <span className="font-semibold text-slate-200 text-[15px]">{msg.sender?.name || 'Unknown'}</span>
                                                <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-slate-800/80 text-slate-400 border border-slate-700/50">{msg.sender?.role}</span>
                                                <span className="text-[11px] text-slate-500 ml-1">
                                                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                        )}
                                        {(!isConsecutive && isMine) && (
                                            <div className="flex items-baseline gap-2 mb-1.5 pr-1">
                                                <span className="text-[11px] text-slate-500 mr-1">
                                                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                                <span className="font-semibold text-slate-200 text-[15px]">You</span>
                                            </div>
                                        )}

                                        <div className={`px-5 py-3 rounded-2xl shadow-sm text-[15px] leading-relaxed relative ${isMine
                                            ? 'bg-gradient-to-br from-purple-600 to-indigo-600 text-white rounded-tr-sm border border-purple-500/20 shadow-purple-900/20'
                                            : 'bg-slate-800/80 text-slate-200 rounded-tl-sm border border-slate-700 shadow-slate-900/20 backdrop-blur-sm'
                                            }`}>
                                            {msg.content}
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Block */}
                <div className="p-4 bg-slate-900/80 border-t border-slate-700/50 backdrop-blur-md">
                    <form onSubmit={handleSend} className="max-w-4xl mx-auto relative flex items-center gap-2">
                        <button type="button" className="shrink-0 p-3 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition">
                            <Paperclip className="w-5 h-5 -rotate-45" />
                        </button>
                        <div className="flex-1 bg-slate-800/80 border border-slate-700 rounded-full flex items-center pr-2 pl-4 focus-within:ring-1 focus-within:ring-purple-500 transition-all shadow-inner">
                            <input
                                type="text"
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                className="w-full bg-transparent border-none focus:outline-none text-white placeholder-slate-500 py-3"
                                placeholder={`Message #${channel}...`}
                            />
                            <button type="button" className="p-2 text-slate-400 hover:text-yellow-400 transition">
                                <Smile className="w-5 h-5" />
                            </button>
                        </div>
                        <button
                            type="submit"
                            disabled={!newMessage.trim()}
                            className="shrink-0 w-12 h-12 rounded-full bg-gradient-to-r from-cyan-500 to-purple-600 flex items-center justify-center text-white font-bold ml-1 hover:shadow-[0_0_15px_rgba(168,85,247,0.5)] transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                        >
                            <Send className="w-5 h-5 ml-1" />
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Chat;
