
import React, { useState } from 'react';
import { CheckCircleIcon } from './IconComponents';
import { PLANS, Plan } from '../../shared/plans';

type TierData = Plan;
const tiers = PLANS;

interface PricingTiersProps {
  onPlanSelected: (plan: { title: string; price: number }) => void;
}

const PricingTiers: React.FC<PricingTiersProps> = ({ onPlanSelected }) => {
    const [selectedTier, setSelectedTier] = useState<TierData | null>(tiers.find(t => t.popular) || null);

    return (
        <div className="max-w-5xl mx-auto my-6 sm:my-10 px-1">
            <h2 className="text-2xl sm:text-3xl font-bold text-center text-emerald-950 mb-2 px-4">
                Step 2: Choose Your Service Plan
            </h2>
            <p className="text-center text-stone-600 mb-8 sm:mb-12 max-w-2xl mx-auto text-sm sm:text-base px-5">
                Select the plan that best suits your journey. Nothing is charged today: you only pay after your consultation, once you have decided to go ahead.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 mb-10 sm:mb-16">
                {tiers.map(tier => {
                    const isSelected = selectedTier?.title === tier.title;
                    return (
                        <div 
                            key={tier.title} 
                            onClick={() => setSelectedTier(tier)}
                            className={`relative border-2 rounded-2xl p-5 sm:p-6 lg:p-8 flex flex-col h-full transition-all duration-300 cursor-pointer select-none ${
                                isSelected 
                                    ? 'border-emerald-600 bg-white ring-4 ring-emerald-50 shadow-xl md:-translate-y-1' 
                                    : 'border-stone-200 bg-white shadow-xs hover:border-emerald-300 hover:shadow-md'
                            }`}
                        >
                            {tier.popular && (
                                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 text-center z-10">
                                    <span className="bg-emerald-600 text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-md whitespace-nowrap uppercase tracking-wider">
                                        Most Popular
                                    </span>
                                </div>
                            )}
                            <div className="text-center mt-2">
                                <h3 className="text-xl sm:text-2xl font-bold text-emerald-950">{tier.title}</h3>
                                <div className="my-4 flex items-baseline justify-center gap-1">
                                    <span className="text-3xl sm:text-4xl font-extrabold text-stone-900">£{tier.price}</span>
                                    <span className="text-stone-500 text-sm font-medium">one-time</span>
                                </div>
                                <p className="text-stone-600 text-xs sm:text-sm min-h-[48px] mb-6 leading-relaxed">
                                    {tier.description}
                                </p>
                            </div>
                            
                            <div className="border-t border-stone-100 my-4"></div>
                            
                            <ul className="space-y-3.5 mb-6 mt-auto">
                                {tier.features.map((feature, index) => (
                                    <li key={index} className="flex items-start">
                                        <CheckCircleIcon className="w-5 h-5 text-emerald-600 mr-2.5 flex-shrink-0 mt-0.5" />
                                        <span className="text-stone-600 text-xs sm:text-sm leading-relaxed">{feature}</span>
                                    </li>
                                ))}
                            </ul>
                            
                            <div className="mt-4">
                                <button
                                    type="button"
                                    className={`w-full py-2.5 px-4 rounded-xl font-bold text-sm transition-all duration-200 ${
                                        isSelected 
                                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white' 
                                            : 'bg-stone-50 hover:bg-stone-100 text-stone-700 border border-stone-200'
                                    }`}
                                >
                                    {isSelected ? 'Selected Plan' : 'Select Plan'}
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            {selectedTier && (
                <div className="max-w-md mx-auto bg-white p-5 sm:p-8 rounded-2xl shadow-xl border border-stone-200 text-center">
                    <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-4 mb-5 flex justify-between items-center">
                        <span className="text-stone-700 font-medium text-sm sm:text-base">{selectedTier.title}</span>
                        <span className="text-xl sm:text-2xl font-extrabold text-emerald-900">£{selectedTier.price}</span>
                    </div>
                    <p className="text-stone-600 text-xs sm:text-sm leading-relaxed mb-6">
                        <strong>No payment is taken now.</strong> If you choose to go ahead after your consultation, we will send you a payment link or invoice.
                    </p>
                    <button
                        onClick={() => onPlanSelected({ title: selectedTier.title, price: selectedTier.price })}
                        className="w-full bg-emerald-700 hover:bg-emerald-800 active:scale-98 text-white font-bold py-3.5 px-6 rounded-xl shadow-md transition-all duration-200 cursor-pointer"
                    >
                        Continue with {selectedTier.title}
                    </button>
                </div>
            )}
        </div>
    );
};

export default PricingTiers;
