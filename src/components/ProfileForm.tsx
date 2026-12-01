
import React, { useState } from 'react';
import { UserProfile, Gender, Sect, Religiosity, MaritalStatus } from '../types';
import { SparklesIcon } from './IconComponents';

const GENDER_OPTIONS = Object.values(Gender);
const SECT_OPTIONS = Object.values(Sect);
const RELIGIOSITY_OPTIONS = Object.values(Religiosity);
const MARITAL_STATUS_OPTIONS = Object.values(MaritalStatus);

interface ProfileFormProps {
  onSubmit: (profile: Omit<UserProfile, 'id'>, password: string) => void;
  existingProfile?: Omit<UserProfile, 'id'>;
  aiBioEnabled?: boolean;
}

const FormSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-white p-5 sm:p-7 rounded-2xl border border-stone-200 shadow-sm mb-6">
      <h3 className="text-lg sm:text-xl font-bold text-emerald-950 border-b border-stone-100 pb-3.5 mb-5">{title}</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {children}
      </div>
    </div>
  );

const FormField: React.FC<{ label: string; children: React.ReactNode; className?: string }> = ({ label, children, className }) => (
    <div className={className}>
      <label className="block text-xs sm:text-sm font-bold text-stone-600 mb-1.5 uppercase tracking-wider">{label}</label>
      {children}
    </div>
);

const ProfileForm: React.FC<ProfileFormProps> = ({ onSubmit, existingProfile, aiBioEnabled = false }) => {
  const [consent, setConsent] = useState(false);
  const [adult, setAdult] = useState(false);
  const [formData, setFormData] = useState({
    name: existingProfile?.name || '',
    age: existingProfile?.age || 25,
    gender: existingProfile?.gender || Gender.Female,
    email: existingProfile?.email || '',
    city: existingProfile?.city || '',
    country: existingProfile?.country || '',
    sect: existingProfile?.sect || Sect.Sunni,
    religiosity: existingProfile?.religiosity || Religiosity.Practicing,
    maritalStatus: existingProfile?.maritalStatus || MaritalStatus.Single,
    bio: existingProfile?.bio || '',
    preferences: existingProfile?.preferences || {
      ageRange: { min: 25, max: 35 },
      sect: [Sect.Sunni],
      religiosity: [Religiosity.Practicing],
      maritalStatus: [MaritalStatus.Single],
    },
    password: '',
    confirmPassword: '',
  });

  const [bioKeywords, setBioKeywords] = useState('');
  const [isGeneratingBio, setIsGeneratingBio] = useState(false);
  const [errors, setErrors] = useState<{ bio?: string; password?: string }>({});

  const countWords = (text: string) => {
    if (!text) return 0;
    return text.trim().split(/\s+/).filter(Boolean).length;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (name === 'password' || name === 'confirmPassword') {
        const { password, ...rest } = errors;
        setErrors(rest);
    }
    
    if (name === 'bio') {
        const wordCount = countWords(value);
        if (value.length > 0 && (wordCount < 20 || wordCount > 70)) {
            setErrors(prev => ({...prev, bio: 'Bio must be between 20 and 70 words.'}));
        } else {
            const { bio, ...rest } = errors;
            setErrors(rest);
        }
    }
  };

  const handlePreferenceChange = <K extends keyof UserProfile['preferences']>(
    key: K,
    value: UserProfile['preferences'][K]
  ) => {
    setFormData(prev => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        [key]: value,
      },
    }));
  };

  const handleGenerateBio = async () => {
    if (!bioKeywords) return;
    setIsGeneratingBio(true);
    try {
        const response = await fetch('/api/generate-bio', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ keywords: bioKeywords })
        });
        if (!response.ok) {
            throw new Error('Failed to generate bio.');
        }
        const data = await response.json();
        setFormData(prev => ({...prev, bio: data.bio}));
        const { bio, ...rest } = errors;
        setErrors(rest);
    } catch(err) {
        console.error(err);
        setErrors(prev => ({...prev, bio: 'Failed to generate bio. Please try again.'}));
    } finally {
        setIsGeneratingBio(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const wordCount = countWords(formData.bio);
    if (wordCount < 20 || wordCount > 70) {
        setErrors(prev => ({...prev, bio: `Bio must be between 20 and 70 words. (${wordCount} words)`}));
        return;
    }

    const isNewUser = !existingProfile;
    if (isNewUser || formData.password) {
        if (formData.password.length < 8) {
            setErrors(prev => ({...prev, password: 'Password must be at least 8 characters long.'}));
            return;
        }
        if (formData.password !== formData.confirmPassword) {
            setErrors(prev => ({...prev, password: 'Passwords do not match.'}));
            return;
        }
    }
      
    const { password, confirmPassword, ...profileData } = formData;
    const newProfile: Omit<UserProfile, 'id'> = {
      ...profileData,
      age: Number(formData.age),
    };
    onSubmit(newProfile, password);
  };

  const inputStyles = "w-full py-2.5 px-3.5 border border-stone-250 bg-stone-50/20 rounded-xl text-stone-805 font-medium text-sm sm:text-base focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 placeholder-stone-400 focus:outline-none transition-all duration-150";
  const bioWordCount = countWords(formData.bio);
  const isEditing = !!existingProfile;

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl mx-auto px-1">
      <h2 className="text-2xl sm:text-3xl font-bold text-emerald-950 mb-6 text-center">
        {isEditing ? 'Edit Your Profile' : 'Step 1: Create Your Profile'}
      </h2>
      
      <FormSection title="Account Information">
          <FormField label="Email Address">
              <input type="email" name="email" value={formData.email} onChange={handleChange} required className={inputStyles} autoComplete="email" readOnly={isEditing} />
          </FormField>
          <div className="hidden md:block" /> 
          <FormField label={isEditing ? 'New Password (optional)' : 'Password'}>
              <input type="password" name="password" value={formData.password} onChange={handleChange} required={!isEditing} className={`${inputStyles} ${errors.password ? 'border-red-500' : ''}`} minLength={8} autoComplete="new-password"/>
          </FormField>
          <FormField label={isEditing ? 'Confirm New Password' : 'Confirm Password'}>
              <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} required={!isEditing || !!formData.password} className={`${inputStyles} ${errors.password ? 'border-red-500' : ''}`} minLength={8} autoComplete="new-password"/>
          </FormField>
           {errors.password && <p className="text-red-600 text-xs md:col-span-2 -mt-2">{errors.password}</p>}
      </FormSection>

      <FormSection title="Personal Information">
        <FormField label="First Name">
          <input type="text" name="name" value={formData.name} onChange={handleChange} required className={inputStyles} />
        </FormField>
        <FormField label="Age">
          <input type="number" name="age" value={formData.age} onChange={handleChange} required className={inputStyles} min="18" max="99" />
        </FormField>
        <FormField label="Gender">
          <select name="gender" value={formData.gender} onChange={handleChange} className={inputStyles}>
            {GENDER_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
          </select>
        </FormField>
        <FormField label="City">
          <input type="text" name="city" value={formData.city} onChange={handleChange} required className={inputStyles} />
        </FormField>
        <FormField label="Country" className="md:col-span-2">
          <input type="text" name="country" value={formData.country} onChange={handleChange} required className={inputStyles} />
        </FormField>
      </FormSection>

      <FormSection title="Faith & Lifestyle">
        <FormField label="Sect">
            <select name="sect" value={formData.sect} onChange={handleChange} className={inputStyles}>
                {SECT_OPTIONS.filter(o => o !== Sect.NoPreference).map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
        </FormField>
        <FormField label="Religiosity">
            <select name="religiosity" value={formData.religiosity} onChange={handleChange} className={inputStyles}>
                {RELIGIOSITY_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
        </FormField>
         <FormField label="Marital Status" className="md:col-span-2">
            <select name="maritalStatus" value={formData.maritalStatus} onChange={handleChange} className={inputStyles}>
                {MARITAL_STATUS_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
         </FormField>
         
        <FormField label="About Me" className="md:col-span-2">
          <textarea 
            name="bio" 
            value={formData.bio} 
            onChange={handleChange} 
            rows={5} 
            required 
            className={`${inputStyles} ${errors.bio ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''} resize-none`}
            placeholder="Tell us about yourself, your values, and what you're looking for..."
            aria-invalid={!!errors.bio}
            aria-describedby="bio-helper"
          />
          <div id="bio-helper" className="flex justify-between items-start text-xs mt-1.5 px-0.5">
            {errors.bio ? (
                <p className="text-red-650 font-medium">{errors.bio}</p>
            ) : (
                <p className="text-stone-500">Sincere, warm and respectful bio between 20 and 70 words.</p>
            )}
            <p className={`font-semibold whitespace-nowrap pl-2 ${bioWordCount > 0 && (bioWordCount < 20 || bioWordCount > 70) ? 'text-red-600' : 'text-stone-600'}`}>
                {bioWordCount} / 70 words
            </p>
          </div>
          
          {aiBioEnabled && (
          <div className="mt-5 p-4 bg-emerald-50/50 border border-emerald-100 rounded-2xl">
            <p className="text-xs sm:text-sm font-bold text-emerald-950 mb-1">Need inspiration? (Uses Google Gemini AI)</p>
            <p className="text-[10px] sm:text-xs text-stone-500 mb-3 leading-relaxed">Do use your own words. If you do choose to use AI as a tool to inspire you, please read its output and write as yourself. Your keywords are sent to Google to create the draft.</p>
            <div className="flex flex-col sm:flex-row gap-2">
                <input 
                    type="text" 
                    value={bioKeywords} 
                    onChange={e => setBioKeywords(e.target.value)} 
                    placeholder="e.g., Kind, helpful, loves reading Quran, family-oriented" 
                    className={`${inputStyles} flex-grow`} 
                />
                <button 
                    type="button" 
                    onClick={handleGenerateBio} 
                    disabled={isGeneratingBio} 
                    className="bg-emerald-600 text-white font-bold px-5 py-2.5 rounded-xl hover:bg-emerald-700 disabled:bg-emerald-300 transition duration-150 active:scale-95 flex items-center justify-center gap-2 text-sm select-none cursor-pointer"
                >
                    <SparklesIcon className="w-4 h-4" />
                    {isGeneratingBio ? 'Creating...' : 'Generate'}
                </button>
            </div>
          </div>
          )}
        </FormField>
      </FormSection>

      <FormSection title="Partner Preferences">
         <FormField label="Preferred Age Range" className="md:col-span-2">
            <div className="flex items-center gap-3">
                <div className="relative flex-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] uppercase font-bold text-stone-400">Min</span>
                    <input type="number" value={formData.preferences.ageRange.min} onChange={(e) => handlePreferenceChange('ageRange', { ...formData.preferences.ageRange, min: +e.target.value })} className={`${inputStyles} pl-10`} />
                </div>
                <span className="text-stone-400 text-xs sm:text-sm font-bold uppercase">to</span>
                <div className="relative flex-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] uppercase font-bold text-stone-400">Max</span>
                    <input type="number" value={formData.preferences.ageRange.max} onChange={(e) => handlePreferenceChange('ageRange', { ...formData.preferences.ageRange, max: +e.target.value })} className={`${inputStyles} pl-10`} />
                </div>
            </div>
         </FormField>
         
         <FormField label="Preferred Sect" className="md:col-span-2">
            <div className="flex flex-wrap gap-2.5 mt-1.5">
                {SECT_OPTIONS.map(opt => {
                    const isSelected = formData.preferences.sect.includes(opt);
                    return (
                        <button
                            type="button"
                            key={opt}
                            onClick={() => {
                                const current = formData.preferences.sect;
                                const next = current.includes(opt)
                                    ? current.filter(x => x !== opt)
                                    : [...current, opt];
                                handlePreferenceChange('sect', next);
                            }}
                            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all duration-200 cursor-pointer select-none active:scale-95 ${
                                isSelected 
                                    ? 'bg-emerald-600 text-white border-emerald-650 shadow-sm' 
                                    : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                            }`}
                        >
                            {opt}
                        </button>
                    );
                })}
            </div>
         </FormField>
         
         <FormField label="Preferred Religiosity" className="md:col-span-2">
            <div className="flex flex-wrap gap-2.5 mt-1.5">
                {RELIGIOSITY_OPTIONS.map(opt => {
                    const isSelected = formData.preferences.religiosity.includes(opt);
                    return (
                        <button
                            type="button"
                            key={opt}
                            onClick={() => {
                                const current = formData.preferences.religiosity;
                                const next = current.includes(opt)
                                    ? current.filter(x => x !== opt)
                                    : [...current, opt];
                                handlePreferenceChange('religiosity', next);
                            }}
                            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all duration-200 cursor-pointer select-none active:scale-95 ${
                                isSelected 
                                    ? 'bg-emerald-600 text-white border-emerald-650 shadow-sm' 
                                    : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                            }`}
                        >
                            {opt}
                        </button>
                    );
                })}
            </div>
         </FormField>
         
         <FormField label="Preferred Marital Status" className="md:col-span-2">
            <div className="flex flex-wrap gap-2.5 mt-1.5">
                {MARITAL_STATUS_OPTIONS.map(opt => {
                    const isSelected = formData.preferences.maritalStatus.includes(opt);
                    return (
                        <button
                            type="button"
                            key={opt}
                            onClick={() => {
                                const current = formData.preferences.maritalStatus;
                                const next = current.includes(opt)
                                    ? current.filter(x => x !== opt)
                                    : [...current, opt];
                                handlePreferenceChange('maritalStatus', next);
                            }}
                            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all duration-200 cursor-pointer select-none active:scale-95 ${
                                isSelected 
                                    ? 'bg-emerald-600 text-white border-emerald-650 shadow-sm' 
                                    : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                            }`}
                        >
                            {opt}
                        </button>
                    );
                })}
            </div>
         </FormField>
      </FormSection>
      

      <div className="bg-white p-5 sm:p-7 rounded-2xl border border-stone-200 shadow-sm mb-6 space-y-4 text-sm text-stone-700">
        <label className="flex gap-3 items-start">
          <input type="checkbox" required checked={adult} onChange={e => setAdult(e.target.checked)} className="mt-1 w-4 h-4 accent-emerald-700" />
          <span>I confirm I am 18 or over and seeking marriage.</span>
        </label>
        <label className="flex gap-3 items-start">
          <input type="checkbox" required checked={consent} onChange={e => setConsent(e.target.checked)} className="mt-1 w-4 h-4 accent-emerald-700" />
          <span>
            I consent to Zawaj Connect storing and using my details, including my religious beliefs, to provide the matchmaking service, as described in the{' '}
            <a href="/privacy" target="_blank" rel="noopener" className="text-emerald-700 underline">privacy notice</a>. I can withdraw consent and ask for my data to be deleted at any time.
          </span>
        </label>
      </div>

      <div className="text-center mt-10">
        <button type="submit" className="w-full max-w-sm bg-emerald-700 hover:bg-emerald-800 active:scale-98 text-white font-bold py-3.5 px-12 rounded-xl shadow-lg transition-all duration-200 select-none text-base cursor-pointer">
          {isEditing ? 'Save and Update' : 'Save and Continue'}
        </button>
      </div>
    </form>
  );
};

export default ProfileForm;
