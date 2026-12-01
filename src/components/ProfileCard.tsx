
import React from 'react';
import { UserProfile } from '../types';
import { PencilIcon } from './IconComponents';

interface ProfileCardProps {
  profile: UserProfile;
  matchScore?: number;
  isCurrentUser?: boolean;
  onEdit?: () => void;
}

const ProfileCard: React.FC<ProfileCardProps> = ({ profile, matchScore, isCurrentUser = false, onEdit }) => {
  const InfoPill: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <span className="inline-block bg-emerald-100 text-emerald-800 text-xs font-semibold mr-2 mb-2 px-2.5 py-1 rounded-full">
      {children}
    </span>
  );

  return (
    <div className="bg-white rounded-lg overflow-hidden shadow-lg border border-stone-200 hover:shadow-xl transition-shadow duration-300 w-full relative">
       {isCurrentUser && onEdit && (
         <button onClick={onEdit} className="absolute top-3 right-3 bg-white p-2 rounded-full shadow hover:bg-stone-100 transition">
           <PencilIcon className="w-5 h-5 text-emerald-700"/>
         </button>
       )}
      <div className="flex flex-col sm:flex-row items-center p-5">
        <div
          aria-hidden="true"
          className="w-24 h-24 sm:w-28 sm:h-28 flex-shrink-0 rounded-full bg-emerald-100 border-4 border-emerald-200 shadow-md flex items-center justify-center text-3xl font-bold text-emerald-800"
        >
          {profile.name.split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase()}
        </div>
        <div className="sm:ml-6 mt-4 sm:mt-0 text-center sm:text-left w-full">
          <div className="flex items-center justify-center sm:justify-start gap-4">
            <h3 className="text-2xl font-bold text-stone-800">{profile.name}, {profile.age}</h3>
             {matchScore !== undefined && (
                <div className="flex items-center gap-2 bg-amber-100 text-amber-800 font-bold text-sm px-3 py-1 rounded-full">
                    <span>{matchScore}% Match</span>
                </div>
            )}
          </div>
          <p className="text-stone-500 font-medium">{profile.city}, {profile.country}</p>
          <div className="mt-3 flex flex-wrap justify-center sm:justify-start">
            <InfoPill>{profile.sect}</InfoPill>
            <InfoPill>{profile.religiosity}</InfoPill>
            <InfoPill>{profile.maritalStatus}</InfoPill>
          </div>
        </div>
      </div>
      <div className="px-6 pb-5 pt-2">
        <p className="text-stone-600 text-sm leading-relaxed">{profile.bio}</p>
      </div>
    </div>
  );
};

export default ProfileCard;
