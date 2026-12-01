
import React, { useState, useEffect, useCallback } from 'react';
import { formatUk } from '../shared/time';
import PrivacyNotice from './components/PrivacyNotice';
import Organisers from './components/Organisers';
import { UserProfile } from './types';
import Header from './components/Header';
import Footer from './components/Footer';
import ProfileForm from './components/ProfileForm';
import { UserPlusIcon, CalendarDaysIcon, CheckCircleIcon } from './components/IconComponents';
import PricingTiers from './components/PricingTiers';
import Scheduling from './components/Scheduling';
import ProfileCard from './components/ProfileCard';

type View = 'welcome' | 'createProfile' | 'selectPlan' | 'scheduleConsultation' | 'applicationSubmitted';

interface PendingData {
    profile: Omit<UserProfile, 'id'>;
    password: string;
}

interface SelectedPlan {
    title: string;
    price: number;
}

const WelcomeView: React.FC<{ onStart: () => void }> = ({ onStart }) => (
    <div className="text-center py-8 sm:py-16 md:py-20 px-2 max-w-5xl mx-auto">
      <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-emerald-950 mb-4 sm:mb-6 leading-tight">
        A Personalized Path to <span className="text-emerald-700 underline decoration-emerald-250 decoration-wavy">Nikah</span>
      </h1>
      <p className="text-sm sm:text-base md:text-lg text-stone-600 max-w-2xl mx-auto mb-10 sm:mb-14 leading-relaxed px-3">
        Welcome to Zawaj Connect, a professional matchmaking service where modern technology meets traditional Islamic values. We provide a private, dignified, and guided experience to help you find your righteous spouse.
      </p>
      
      <div className="bg-white border border-stone-200 p-5 sm:p-10 rounded-2xl shadow-sm max-w-4xl mx-auto mb-12 sm:mb-16">
        <h2 className="text-xl sm:text-2xl font-bold text-emerald-950 mb-8 sm:mb-10 uppercase tracking-wider text-center">
            How It Works
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-10 text-center">
             <div className="flex flex-col items-center">
                <div className="bg-emerald-50 rounded-2xl p-4 mb-4 border border-emerald-100 flex items-center justify-center">
                    <UserPlusIcon className="w-8 h-8 text-emerald-600"/>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-stone-900 mb-2">1. Register Online</h3>
                <p className="text-stone-500 text-xs sm:text-sm leading-relaxed max-w-xs">
                    Submit your detailed profile and select a service plan to begin your journey with us.
                </p>
            </div>
            <div className="flex flex-col items-center">
                <div className="bg-emerald-50 rounded-2xl p-4 mb-4 border border-emerald-100 flex items-center justify-center">
                    <CalendarDaysIcon className="w-8 h-8 text-emerald-600"/>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-stone-900 mb-2">2. Schedule Consultation</h3>
                <p className="text-stone-500 text-xs sm:text-sm leading-relaxed max-w-xs">
                    Book a private video call with our team to discuss your preferences and goals in depth.
                </p>
            </div>
            <div className="flex flex-col items-center">
                <div className="bg-emerald-50 rounded-2xl p-4 mb-4 border border-emerald-100 flex items-center justify-center">
                    <CheckCircleIcon className="w-8 h-8 text-emerald-600"/>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-stone-900 mb-2">3. Receive Matches</h3>
                <p className="text-stone-500 text-xs sm:text-sm leading-relaxed max-w-xs">
                    We do the searching, presenting only hand-picked, compatible matches for your consideration.
                </p>
            </div>
        </div>
      </div>
      
      <div className="px-4">
        <button 
          onClick={onStart}
          className="w-full sm:w-auto bg-emerald-700 hover:bg-emerald-800 active:scale-98 text-white font-bold py-3.5 px-10 rounded-xl shadow-lg shadow-emerald-100 transition-all duration-200 text-base cursor-pointer select-none"
        >
          Start Your Application
        </button>
      </div>
    </div>
);

const ApplicationStatusView: React.FC<{ currentUser: UserProfile | null }> = ({ currentUser }) => {
     if (!currentUser) return null;
     
     const formatDate = formatUk;
     
     return (
       <div className="max-w-3xl mx-auto px-1 py-4">
         <div className="bg-white p-5 sm:p-8 rounded-2xl shadow-xl border border-stone-200 mb-8">
            <div className="text-center mb-6">
                <div className="inline-flex bg-emerald-100 text-emerald-850 p-3 rounded-full mb-3 shadow-inner">
                    <CheckCircleIcon className="w-8 h-8" />
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-emerald-950 mb-1.5">Application Complete!</h2>
                <p className="text-stone-500 text-xs sm:text-sm max-w-md mx-auto">JazakAllah Khair for trusting us. Here is a summary of your consultation and application. No payment has been taken.</p>
            </div>
            
            <div className="bg-emerald-50/40 border border-emerald-150 p-5 rounded-2xl text-center sm:text-left sm:flex justify-between items-center mb-6 gap-4">
                <div className="mb-4 sm:mb-0">
                    <h3 className="text-xs font-bold text-emerald-900 uppercase tracking-widest mb-1">Your Consultation is Booked</h3>
                    <p className="text-stone-800 text-sm sm:text-base font-semibold">
                        {currentUser.consultationSlot ? formatDate(currentUser.consultationSlot) : 'Not Scheduled'}
                    </p>
                    <p className="text-emerald-800 text-xs mt-1">Plan: <span className="font-bold">{currentUser.selectedPlanTitle}</span></p>
                </div>
                <div className="flex-shrink-0 text-center sm:text-right">
                    <p className="text-[10px] text-emerald-700 bg-emerald-100/60 border border-emerald-200 inline-block px-3 py-1 rounded-full font-bold uppercase tracking-wider">Confirmed</p>
                </div>
            </div>
            
            <div className="border-t border-stone-100 pt-6">
                <ProfileCard profile={currentUser} />
            </div>
         </div>
         
         <div className="bg-emerald-50/50 border border-emerald-100 p-6 sm:p-8 rounded-2xl text-center max-w-2xl mx-auto">
           <h2 className="text-lg sm:text-xl font-bold text-emerald-950 mb-2">What Happens Next?</h2>
           <p className="text-stone-600 text-xs sm:text-sm leading-relaxed max-w-xl mx-auto">
             Our team will email you before your consultation with a link to join the video call. If you need to change the time, just reply to that email. Your search for a spouse is a serious amanah (trust), and we are honored to walk this path with you.
           </p>
         </div>
       </div>
     );
};

const App: React.FC = () => {
  const path = window.location.pathname.replace(/\/+$/, '');
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [view, setView] = useState<View>('welcome');
  const [pendingData, setPendingData] = useState<PendingData | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<SelectedPlan | null>(null);
  const [aiBio, setAiBio] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/config').then(r => r.json()).then(c => setAiBio(!!c.aiBio)).catch(() => {});
    try {
      const savedUser = sessionStorage.getItem('currentUser');
      if (savedUser) {
        setCurrentUser(JSON.parse(savedUser));
        setView('applicationSubmitted');
      }
    } catch { /* storage unavailable */ }
  }, []);

  useEffect(() => { window.scrollTo(0, 0); }, [view]);

  const handleProfileSubmit = useCallback((profile: Omit<UserProfile, 'id'>, password: string) => {
    setPendingData({ profile, password });
    setView('selectPlan');
  }, []);

  const handlePlanSelected = useCallback((plan: SelectedPlan) => {
    setSelectedPlan(plan);
    setSubmitError(null);
    setView('scheduleConsultation');
  }, []);

  const handleScheduleConfirm = useCallback(async (slot: Date) => {
    if (!pendingData || !selectedPlan) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const response = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile: pendingData.profile,
          password: pendingData.password,
          plan: selectedPlan.title,
          slot: slot.toISOString(),
          consent: true,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Sorry, something went wrong. Please try again.');
      const finalProfile: UserProfile = { ...data.profile, id: data.id };
      setCurrentUser(finalProfile);
      try { sessionStorage.setItem('currentUser', JSON.stringify(finalProfile)); } catch { /* ignore */ }
      setPendingData(null);
      setSelectedPlan(null);
      setView('applicationSubmitted');
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : String(error));
    } finally {
      setSubmitting(false);
    }
  }, [pendingData, selectedPlan]);

  const handleLogout = useCallback(() => {
    try { sessionStorage.removeItem('currentUser'); } catch { /* ignore */ }
    setCurrentUser(null);
    setView('welcome');
    setPendingData(null);
    setSelectedPlan(null);
  }, []);

  const handleViewChange = useCallback((v: 'welcome' | 'applicationSubmitted') => {
    if (path) { window.location.href = '/'; return; }
    setView(v);
  }, [path]);

  let content: React.ReactNode;
  if (path === '/privacy') content = <PrivacyNotice />;
  else if (path === '/organisers') content = <Organisers />;
  else content = (
    <>
      {view === 'welcome' && <WelcomeView onStart={() => setView('createProfile')} />}
      {view === 'createProfile' && <ProfileForm onSubmit={handleProfileSubmit} existingProfile={pendingData?.profile} aiBioEnabled={aiBio} />}
      {view === 'selectPlan' && <PricingTiers onPlanSelected={handlePlanSelected} />}
      {view === 'scheduleConsultation' && <Scheduling onScheduleConfirm={handleScheduleConfirm} isSubmitting={submitting} error={submitError} />}
      {view === 'applicationSubmitted' && <ApplicationStatusView currentUser={currentUser} />}
    </>
  );

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col">
      <Header onViewChange={handleViewChange} isLoggedIn={!!currentUser && !path} onLogout={handleLogout}/>
      <main className="flex-grow container mx-auto px-4 py-8">{content}</main>
      <Footer />
    </div>
  );
};

export default App;
