import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, User, Palette, Brain, Shield, Trash2,
  Save, Loader2, Check, AlertTriangle, BarChart2, Bookmark
} from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const MODELS = [
  { value: 'llama-3.3-70b-versatile', label: 'LLaMA 3.3 70B (Best)' },
  { value: 'llama-3.1-8b-instant', label: 'LLaMA 3.1 8B (Fast)' },
  { value: 'mixtral-8x7b-32768', label: 'Mixtral 8x7B' },
  { value: 'gemma2-9b-it', label: 'Gemma 2 9B' },
];

const FONT_SIZES = ['small', 'medium', 'large'];

function Section({ title, children }) {
  return (
    <div className="card p-6 space-y-4">
      <h3 className="font-semibold text-gray-900 dark:text-white text-sm">{title}</h3>
      {children}
    </div>
  );
}

function Toggle({ label, desc, value, onChange }) {
  return (
    <div className="flex items-center justify-between py-2">
      <div>
        <p className="text-sm text-gray-700 dark:text-gray-300 font-medium">{label}</p>
        {desc && <p className="text-xs text-gray-500 dark:text-gray-500 mt-0.5">{desc}</p>}
      </div>
      <button
        onClick={() => onChange(!value)}
        className={`relative inline-flex w-10 h-5 rounded-full transition-colors ${value ? 'bg-brand-600' : 'bg-gray-200 dark:bg-gray-700'}`}
      >
        <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${value ? 'translate-x-5' : ''}`} />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const { user, updateUser } = useAuth();
  const { theme, toggle: toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [profile, setProfile] = useState({ name: user?.name || '', avatar: user?.avatar || '' });
  const [prefs, setPrefs] = useState({
    defaultModel: 'llama-3.3-70b-versatile',
    fontSize: 'medium',
    sendOnEnter: true,
    showTimestamps: true,
    compactMode: false,
    systemPrompt: '',
    ...user?.preferences,
  });
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [stats, setStats] = useState(null);
  const [savedPrompts, setSavedPrompts] = useState([]);
  const [newPrompt, setNewPrompt] = useState({ title: '', content: '' });
  const [saving, setSaving] = useState('');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('profile');

  useEffect(() => {
    api.get('/user/stats').then(r => setStats(r.data)).catch(() => {});
    api.get('/user/prompts').then(r => setSavedPrompts(r.data.savedPrompts)).catch(() => {});
  }, []);

  const showSuccess = (msg) => { setSuccess(msg); setTimeout(() => setSuccess(''), 3000); };
  const showError = (msg) => { setError(msg); setTimeout(() => setError(''), 4000); };

  const saveProfile = async () => {
    setSaving('profile');
    try {
      const res = await api.patch('/user/profile', profile);
      updateUser(res.data.user);
      showSuccess('Profile updated!');
    } catch (e) { showError(e.response?.data?.error || 'Failed'); }
    finally { setSaving(''); }
  };

  const savePrefs = async () => {
    setSaving('prefs');
    try {
      const res = await api.patch('/user/preferences', prefs);
      updateUser(res.data.user);
      showSuccess('Preferences saved!');
    } catch (e) { showError(e.response?.data?.error || 'Failed'); }
    finally { setSaving(''); }
  };

  const changePassword = async () => {
    if (passwords.new !== passwords.confirm) return showError("Passwords don't match");
    if (passwords.new.length < 6) return showError('Password must be at least 6 chars');
    setSaving('password');
    try {
      await api.patch('/user/password', { currentPassword: passwords.current, newPassword: passwords.new });
      setPasswords({ current: '', new: '', confirm: '' });
      showSuccess('Password changed!');
    } catch (e) { showError(e.response?.data?.error || 'Failed'); }
    finally { setSaving(''); }
  };

  const savePrompt = async () => {
    if (!newPrompt.title || !newPrompt.content) return;
    try {
      const res = await api.post('/user/prompts', newPrompt);
      setSavedPrompts(res.data.savedPrompts);
      setNewPrompt({ title: '', content: '' });
      showSuccess('Prompt saved!');
    } catch (e) { showError('Failed to save prompt'); }
  };

  const deletePrompt = async (id) => {
    try {
      const res = await api.delete(`/user/prompts/${id}`);
      setSavedPrompts(res.data.savedPrompts);
    } catch (e) { showError('Failed to delete prompt'); }
  };

  const deleteAccount = async () => {
    if (deleteConfirm !== 'DELETE') return showError('Type DELETE to confirm');
    try {
      await api.delete('/user/account', { data: { password: passwords.current } });
      localStorage.clear();
      window.location.href = '/auth';
    } catch (e) { showError(e.response?.data?.error || 'Failed'); }
  };

  const TABS = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'ai', label: 'AI Settings', icon: Brain },
    { id: 'prompts', label: 'Saved Prompts', icon: Bookmark },
    { id: 'stats', label: 'Usage Stats', icon: BarChart2 },
    { id: 'security', label: 'Security', icon: Shield },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <button onClick={() => navigate('/')} className="btn-ghost p-1.5"><ArrowLeft className="w-4 h-4" /></button>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Settings</h1>
        </div>

        {/* Alerts */}
        {success && (
          <div className="mb-4 p-3 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 text-sm flex items-center gap-2">
            <Check className="w-4 h-4" /> {success}
          </div>
        )}
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" /> {error}
          </div>
        )}

        <div className="flex gap-6 flex-col md:flex-row">
          {/* Sidebar tabs */}
          <div className="md:w-48 shrink-0">
            <div className="space-y-1">
              {TABS.map(t => (
                <button key={t.id} onClick={() => setActiveTab(t.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    activeTab === t.id
                      ? 'bg-brand-600 text-white'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}>
                  <t.icon className="w-4 h-4" /> {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 space-y-4">

            {/* PROFILE */}
            {activeTab === 'profile' && (
              <Section title="Profile">
                <div className="flex items-center gap-4 pb-4 border-b border-gray-100 dark:border-gray-800">
                  <div className="w-16 h-16 rounded-full bg-brand-600 flex items-center justify-center text-white text-2xl font-bold">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">{user?.name}</p>
                    <p className="text-sm text-gray-500">{user?.email}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full mt-1 inline-block ${user?.role === 'admin' ? 'bg-brand-100 dark:bg-brand-900/30 text-brand-700' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'}`}>
                      {user?.role}
                    </span>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Display Name</label>
                    <input type="text" className="input-base" value={profile.name} onChange={e => setProfile({ ...profile, name: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Avatar URL</label>
                    <input type="url" className="input-base" placeholder="https://..." value={profile.avatar} onChange={e => setProfile({ ...profile, avatar: e.target.value })} />
                  </div>
                  <button onClick={saveProfile} disabled={saving === 'profile'} className="btn-primary">
                    {saving === 'profile' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    Save Profile
                  </button>
                </div>
              </Section>
            )}

            {/* APPEARANCE */}
            {activeTab === 'appearance' && (
              <Section title="Appearance">
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Theme</p>
                  <div className="flex gap-2">
                    {['dark', 'light'].map(t => (
                      <button key={t} onClick={() => theme !== t && toggleTheme()}
                        className={`flex-1 py-3 px-4 rounded-xl border-2 text-sm font-medium transition-all ${
                          theme === t ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20 text-brand-700 dark:text-brand-300' : 'border-gray-200 dark:border-gray-700'
                        }`}>
                        {t === 'dark' ? '🌙 Dark' : '☀️ Light'}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Font Size</p>
                  <div className="flex gap-2">
                    {FONT_SIZES.map(s => (
                      <button key={s} onClick={() => setPrefs({ ...prefs, fontSize: s })}
                        className={`flex-1 py-2 rounded-lg border text-sm capitalize transition-all ${prefs.fontSize === s ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20 text-brand-700' : 'border-gray-200 dark:border-gray-700'}`}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
                <Toggle label="Compact Mode" desc="Reduce spacing between messages" value={prefs.compactMode} onChange={v => setPrefs({ ...prefs, compactMode: v })} />
                <Toggle label="Show Timestamps" desc="Show time on each message" value={prefs.showTimestamps} onChange={v => setPrefs({ ...prefs, showTimestamps: v })} />
                <button onClick={savePrefs} disabled={saving === 'prefs'} className="btn-primary">
                  {saving === 'prefs' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Appearance
                </button>
              </Section>
            )}

            {/* AI SETTINGS */}
            {activeTab === 'ai' && (
              <Section title="AI Settings">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Default AI Model</label>
                  <select className="input-base" value={prefs.defaultModel} onChange={e => setPrefs({ ...prefs, defaultModel: e.target.value })}>
                    {MODELS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Custom System Prompt
                    <span className="text-gray-400 font-normal ml-1">(optional)</span>
                  </label>
                  <textarea
                    className="input-base min-h-[120px] resize-none text-xs font-mono"
                    placeholder="You are a helpful assistant that always responds in bullet points..."
                    value={prefs.systemPrompt}
                    onChange={e => setPrefs({ ...prefs, systemPrompt: e.target.value })}
                  />
                  <p className="text-xs text-gray-400 mt-1">This will be used as the system prompt for all new chats</p>
                </div>
                <Toggle label="Send on Enter" desc="Press Enter to send, Shift+Enter for new line" value={prefs.sendOnEnter} onChange={v => setPrefs({ ...prefs, sendOnEnter: v })} />
                <button onClick={savePrefs} disabled={saving === 'prefs'} className="btn-primary">
                  {saving === 'prefs' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save AI Settings
                </button>
              </Section>
            )}

            {/* SAVED PROMPTS */}
            {activeTab === 'prompts' && (
              <Section title="Saved Prompts">
                <div className="space-y-2 mb-4">
                  <input type="text" className="input-base" placeholder="Prompt title..." value={newPrompt.title} onChange={e => setNewPrompt({ ...newPrompt, title: e.target.value })} />
                  <textarea className="input-base min-h-[80px] resize-none text-sm" placeholder="Prompt content..." value={newPrompt.content} onChange={e => setNewPrompt({ ...newPrompt, content: e.target.value })} />
                  <button onClick={savePrompt} disabled={!newPrompt.title || !newPrompt.content} className="btn-primary">
                    <Save className="w-4 h-4" /> Save Prompt
                  </button>
                </div>
                {savedPrompts.length > 0 ? (
                  <div className="space-y-2">
                    {savedPrompts.map(p => (
                      <div key={p._id} className="flex items-start gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 dark:text-white">{p.title}</p>
                          <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{p.content}</p>
                        </div>
                        <button onClick={() => deletePrompt(p._id)} className="text-gray-400 hover:text-red-500 shrink-0">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-400 text-center py-4">No saved prompts yet</p>
                )}
              </Section>
            )}

            {/* STATS */}
            {activeTab === 'stats' && stats && (
              <Section title="Usage Statistics">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'Total Chats', value: stats.totalChats },
                    { label: 'Total Messages', value: stats.totalMessages },
                    { label: 'Tokens Used', value: stats.totalTokens?.toLocaleString() },
                    { label: 'Avg Msgs/Chat', value: stats.avgMessagesPerChat },
                  ].map(s => (
                    <div key={s.label} className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800 text-center">
                      <p className="text-2xl font-bold text-brand-600 dark:text-brand-400">{s.value || 0}</p>
                      <p className="text-xs text-gray-500 mt-1">{s.label}</p>
                    </div>
                  ))}
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Recent Chats</p>
                  {stats.recentChats?.map(c => (
                    <div key={c._id} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800 last:border-0">
                      <p className="text-sm text-gray-700 dark:text-gray-300 truncate">{c.title}</p>
                      <span className="text-xs text-gray-400 shrink-0 ml-2">{c.messages?.length} msgs</span>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-400">Member since {new Date(stats.memberSince).toLocaleDateString()}</p>
              </Section>
            )}

            {/* SECURITY */}
            {activeTab === 'security' && (
              <>
                <Section title="Change Password">
                  <div className="space-y-3">
                    {['current', 'new', 'confirm'].map(f => (
                      <div key={f}>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 capitalize">
                          {f === 'current' ? 'Current Password' : f === 'new' ? 'New Password' : 'Confirm New Password'}
                        </label>
                        <input type="password" className="input-base" value={passwords[f]} onChange={e => setPasswords({ ...passwords, [f]: e.target.value })} />
                      </div>
                    ))}
                    <button onClick={changePassword} disabled={saving === 'password'} className="btn-primary">
                      {saving === 'password' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
                      Change Password
                    </button>
                  </div>
                </Section>

                <Section title="Danger Zone">
                  <div className="p-4 rounded-xl border-2 border-red-200 dark:border-red-800 space-y-3">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                      <p className="text-sm text-red-600 dark:text-red-400">Deleting your account is permanent and cannot be undone. All chats will be deleted.</p>
                    </div>
                    <input type="text" className="input-base" placeholder='Type "DELETE" to confirm'
                      value={deleteConfirm} onChange={e => setDeleteConfirm(e.target.value)} />
                    <input type="password" className="input-base" placeholder="Enter your password"
                      value={passwords.current} onChange={e => setPasswords({ ...passwords, current: e.target.value })} />
                    <button onClick={deleteAccount} disabled={deleteConfirm !== 'DELETE'} className="btn-danger w-full">
                      <Trash2 className="w-4 h-4" /> Delete My Account
                    </button>
                  </div>
                </Section>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
