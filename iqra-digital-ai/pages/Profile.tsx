
import React from 'react';
import { Layout } from '../components/Layout';
import { User, Shield, CreditCard, LogOut, Moon } from 'lucide-react';
import { Link } from 'react-router-dom';

const Profile: React.FC = () => {
  return (
    <Layout>
      <div className="max-w-2xl mx-auto p-6 w-full">
        <h1 className="text-3xl font-bold text-white mb-8">My Profile</h1>
        
        {/* Profile Header */}
        <div className="glass-card p-6 rounded-3xl flex items-center gap-6 mb-8">
          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-emerald-500 to-gold-500 p-1">
            <div className="w-full h-full rounded-full bg-dark-900 flex items-center justify-center overflow-hidden">
               <User size={40} className="text-gray-300" />
            </div>
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Guest User</h2>
            <p className="text-gray-400 text-sm">guest@iqradigital.ai</p>
            <div className="mt-2 inline-flex items-center px-3 py-1 bg-gold-500/20 text-gold-400 rounded-full text-xs font-bold border border-gold-500/20">
              Free Plan
            </div>
          </div>
        </div>

        {/* Settings Sections */}
        <div className="space-y-4">
          <div className="glass-card rounded-2xl overflow-hidden">
            <Link to="/pricing" className="w-full p-4 flex items-center justify-between hover:bg-white/5 transition-colors">
              <div className="flex items-center gap-3 text-white">
                <CreditCard size={20} className="text-emerald-400" />
                <span>Subscription & Credits</span>
              </div>
              <span className="text-gray-500 text-sm">10 Credits left</span>
            </Link>
             <div className="h-px bg-white/5 mx-4"></div>
            <Link to="/legal" className="w-full p-4 flex items-center justify-between hover:bg-white/5 transition-colors">
              <div className="flex items-center gap-3 text-white">
                <Shield size={20} className="text-emerald-400" />
                <span>Privacy & Security</span>
              </div>
            </Link>
            <div className="h-px bg-white/5 mx-4"></div>
             <button className="w-full p-4 flex items-center justify-between hover:bg-white/5 transition-colors">
              <div className="flex items-center gap-3 text-white">
                <Moon size={20} className="text-emerald-400" />
                <span>Appearance</span>
              </div>
              <span className="text-gray-500 text-sm">Dark Mode</span>
            </button>
          </div>

          <button className="w-full p-4 rounded-2xl glass-card text-red-400 flex items-center justify-center gap-2 hover:bg-red-500/10 border border-red-500/20 transition-all">
            <LogOut size={20} />
            Sign Out
          </button>
        </div>

        <div className="mt-8 text-center text-gray-600 text-xs">
          <p>Iqra Digital AI v1.0.0</p>
          <p>Developed with ❤️ for the Community</p>
        </div>
      </div>
    </Layout>
  );
};

export default Profile;
