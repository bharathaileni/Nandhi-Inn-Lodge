import React from 'react';

const DateTimePicker = ({ label, value, onChange }) => {
  // value is expected to be an ISO string slice without Z, e.g. "2026-04-24T15:27"
  if (!value) return null;

  const datePart = value.split('T')[0] || '';
  const timePart = value.split('T')[1] || '12:00';
  
  let h24 = parseInt(timePart.split(':')[0], 10);
  const m = timePart.split(':')[1] || '00';
  
  const ampm = h24 >= 12 ? 'PM' : 'AM';
  let h12 = h24 % 12;
  if (h12 === 0) h12 = 12;
  const hString = h12.toString().padStart(2, '0');

  const updateValue = (newDate, newH12, newM, newAmpm) => {
    let finalH24 = parseInt(newH12, 10);
    if (newAmpm === 'PM' && finalH24 !== 12) finalH24 += 12;
    if (newAmpm === 'AM' && finalH24 === 12) finalH24 = 0;
    
    const finalHString = finalH24.toString().padStart(2, '0');
    // Maintain the local ISO string format exactly as expected by the parent state
    onChange(`${newDate}T${finalHString}:${newM}`);
  };

  return (
    <div className="w-full">
      {label && <label className="block text-sm text-gray-400 mb-2">{label}</label>}
      <div className="flex flex-wrap gap-2 bg-white/5 border border-white/10 rounded-xl p-3 focus-within:border-brand-primary items-center">
        <input 
          type="date"
          className="bg-transparent text-white focus:outline-none flex-1 min-w-[130px]"
          value={datePart}
          onChange={(e) => updateValue(e.target.value, hString, m, ampm)}
        />
        
        <div className="flex items-center gap-1 bg-white/5 rounded-lg px-2 py-1">
          <select 
            className="bg-transparent text-white focus:outline-none appearance-none text-center"
            value={hString}
            onChange={(e) => updateValue(datePart, e.target.value, m, ampm)}
            style={{ width: '2.5rem' }}
          >
            {Array.from({ length: 12 }, (_, i) => {
              const val = (i + 1).toString().padStart(2, '0');
              return <option key={val} value={val} className="bg-gray-800">{val}</option>
            })}
          </select>
          <span className="text-white/50 font-bold">:</span>
          <select 
            className="bg-transparent text-white focus:outline-none appearance-none text-center"
            value={m}
            onChange={(e) => updateValue(datePart, hString, e.target.value, ampm)}
            style={{ width: '2.5rem' }}
          >
            {Array.from({ length: 60 }, (_, i) => {
              const val = i.toString().padStart(2, '0');
              return <option key={val} value={val} className="bg-gray-800">{val}</option>
            })}
          </select>
        </div>

        <select 
          className="bg-brand-primary/20 text-brand-primary font-bold px-2 py-1 rounded-lg focus:outline-none appearance-none cursor-pointer"
          value={ampm}
          onChange={(e) => updateValue(datePart, hString, m, e.target.value)}
        >
          <option value="AM" className="bg-gray-800 text-white">AM</option>
          <option value="PM" className="bg-gray-800 text-white">PM</option>
        </select>
      </div>
    </div>
  );
};

export default DateTimePicker;
