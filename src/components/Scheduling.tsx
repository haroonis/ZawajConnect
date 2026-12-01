
import React, { useState, useMemo, useEffect } from 'react';
import { CONSULTATION_TIMES } from '../../shared/plans';
import { ukDateTimeToUtc } from '../../shared/time';

interface SchedulingProps {
    onScheduleConfirm: (slot: Date) => void;
    isSubmitting?: boolean;
    error?: string | null;
}


const Scheduling: React.FC<SchedulingProps> = ({ onScheduleConfirm, isSubmitting = false, error }) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [selectedTime, setSelectedTime] = useState<string | null>(null);

    const [booked, setBooked] = useState<Set<string>>(new Set());
    useEffect(() => {
        fetch('/api/slots').then(r => r.ok ? r.json() : { slots: [] })
            .then(d => setBooked(new Set(d.slots)))
            .catch(() => {});
    }, [error]);

    const slotFor = (date: Date, time: string) =>
        ukDateTimeToUtc(date.getFullYear(), date.getMonth(), date.getDate(), time);
    const freeTimes = useMemo(() => {
        if (!selectedDate) return [];
        const earliest = Date.now() + 60 * 60 * 1000;
        return CONSULTATION_TIMES.filter(t => {
            const slot = slotFor(selectedDate, t);
            return slot.getTime() >= earliest && !booked.has(slot.toISOString());
        });
    }, [selectedDate, booked]);

    const firstDayOfMonth = useMemo(() => new Date(currentDate.getFullYear(), currentDate.getMonth(), 1), [currentDate]);
    const daysInMonth = useMemo(() => new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate(), [currentDate]);

    const handleDateSelect = (day: number) => {
        const newSelectedDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
        setSelectedDate(newSelectedDate);
        setSelectedTime(null); // Reset time when date changes
    };

    const handleConfirm = () => {
        if (!selectedDate || !selectedTime) return;

        onScheduleConfirm(slotFor(selectedDate, selectedTime));
    };

    const renderCalendar = () => {
        const days: React.ReactNode[] = [];
        const startingDay = firstDayOfMonth.getDay();
        const today = new Date();
        today.setHours(0,0,0,0);

        // Add blank days for the first week
        for (let i = 0; i < startingDay; i++) {
            days.push(<div key={`blank-${i}`} className="w-8 h-8 xs:w-9 xs:h-9 sm:w-10 sm:h-10"></div>);
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const dayDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
            const isPast = dayDate < today || dayDate.getTime() > today.getTime() + 180 * 24 * 3600 * 1000;
            const isSelected = selectedDate && dayDate.getTime() === selectedDate.getTime();

            days.push(
                <div key={day} className="text-center flex items-center justify-center">
                    <button
                        onClick={() => handleDateSelect(day)}
                        disabled={isPast}
                        className={`w-8 h-8 xs:w-9 xs:h-9 sm:w-10 sm:h-10 text-xs sm:text-sm rounded-full transition-all duration-200 cursor-pointer select-none ${
                            isPast 
                                ? 'text-stone-300 cursor-not-allowed' 
                                : isSelected 
                                    ? 'bg-emerald-600 text-white font-bold shadow-md shadow-emerald-100 scale-105' 
                                    : 'text-stone-700 hover:bg-emerald-50 hover:text-emerald-950 font-medium'
                        }`}
                    >
                        {day}
                    </button>
                </div>
            );
        }
        return days;
    };
    
    const changeMonth = (offset: number) => {
        setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + offset, 1));
        setSelectedDate(null);
        setSelectedTime(null);
    }

    return (
        <div className="max-w-3xl mx-auto my-6 sm:my-12 px-2 text-center animate-fade-in">
            <h2 className="text-2xl sm:text-3xl font-bold text-emerald-950 mb-2">Step 3: Schedule Your Consultation</h2>
            <p className="text-stone-600 mb-6 sm:mb-8 max-w-2xl mx-auto text-xs sm:text-base px-2 leading-relaxed">
                Please select a preferred date and time for your private one-on-one video call with our matchmaking team.
            </p>

            <div className="bg-white px-3 py-5 sm:p-8 rounded-2xl shadow-xl border border-stone-200">
                <div className="flex justify-between items-center mb-6 px-1">
                    <button 
                        onClick={() => changeMonth(-1)} disabled={currentDate.getFullYear() === new Date().getFullYear() && currentDate.getMonth() <= new Date().getMonth()} 
                        className="font-bold text-emerald-700 hover:text-emerald-950 hover:bg-emerald-50 bg-stone-50/50 border border-stone-200 h-9 px-3 text-xs sm:text-sm rounded-xl transition duration-150 active:scale-95 flex items-center gap-1 select-none cursor-pointer"
                    >
                        &larr; Prev
                    </button>
                    <h3 className="text-sm sm:text-lg font-bold text-stone-900 tracking-tight">
                        {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                    </h3>
                    <button 
                        onClick={() => changeMonth(1)} 
                        className="font-bold text-emerald-700 hover:text-emerald-950 hover:bg-emerald-50 bg-stone-50/50 border border-stone-200 h-9 px-3 text-xs sm:text-sm rounded-xl transition duration-150 active:scale-95 flex items-center gap-1 select-none cursor-pointer"
                    >
                        Next &rarr;
                    </button>
                </div>

                <div className="grid grid-cols-7 gap-1 sm:gap-2 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-stone-400 mb-3 text-center border-b border-stone-100 pb-2">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => <div key={day}>{day}</div>)}
                </div>
                <div className="grid grid-cols-7 gap-1 sm:gap-2 justify-items-center">
                    {renderCalendar()}
                </div>

                {selectedDate && (
                    <div className="mt-8 pt-6 border-t border-stone-150 animate-fade-in text-center">
                         <h4 className="text-sm sm:text-base font-bold text-stone-900 mb-4 px-2 leading-tight">
                            Available times (UK time) for <span className="text-emerald-800 font-semibold">{selectedDate.toLocaleDateString('default', { weekday: 'long', month: 'long', day: 'numeric' })}</span>
                        </h4>
                        <div className="flex flex-wrap justify-center gap-2 sm:gap-3 px-1">
                            {freeTimes.length === 0 && <p className="text-stone-500 text-sm">No times left on this day. Please choose another date.</p>}
                            {freeTimes.map(time => {
                                const isTimeSelected = selectedTime === time;
                                return (
                                    <button 
                                        key={time} 
                                        onClick={() => setSelectedTime(time)}
                                        className={`px-4 sm:px-6 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 border-2 select-none active:scale-95 cursor-pointer ${
                                            isTimeSelected 
                                            ? 'bg-emerald-700 text-white border-emerald-700 shadow-md shadow-emerald-100'
                                            : 'bg-white text-emerald-900 border-stone-250 hover:border-emerald-500 hover:bg-emerald-50/10'
                                        }`}
                                    >
                                        {time}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}
                
                {error && <p role="alert" className="mt-6 text-red-700 bg-red-50 border border-red-200 rounded-xl p-3 text-sm">{error}</p>}
                <div className="mt-8 sm:mt-10 px-2">
                     <button 
                        onClick={handleConfirm}
                        disabled={!selectedDate || !selectedTime || isSubmitting}
                        className="w-full max-w-sm mx-auto bg-emerald-700 hover:bg-emerald-800 active:scale-98 text-white font-bold py-3.5 px-6 rounded-xl shadow-lg transition-all duration-200 disabled:bg-stone-300 disabled:text-stone-500 disabled:transform-none disabled:cursor-not-allowed select-none text-sm sm:text-base cursor-pointer"
                    >
                        {isSubmitting ? 'Submitting…' : 'Confirm Appointment'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Scheduling;
