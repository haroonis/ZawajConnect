
import React from 'react';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="bg-stone-100 border-t border-stone-200">
      <div className="container mx-auto px-4 py-4 text-center text-stone-500">
        <p>&copy; {currentYear} Zawaj Connect. All rights reserved.</p>
        <p className="text-sm mt-1">Connecting hearts for the sake of Allah.</p>
        <p className="text-sm mt-2"><a href="/privacy" className="underline hover:text-emerald-700">Privacy notice</a></p>
      </div>
    </footer>
  );
};

export default Footer;
