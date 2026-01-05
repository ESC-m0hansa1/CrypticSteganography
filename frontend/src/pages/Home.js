import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, Image as ImageIcon } from 'lucide-react';

// ---------------- Reusable Stego Button ----------------
const StegoButton = ({ to, icon: Icon, label, gradient, title }) => (
  <Link
    to={to}
    title={title}
    className={`group flex items-center justify-center gap-3 flex-1 py-4 px-6 rounded-2xl 
                bg-gradient-to-r ${gradient} font-semibold text-lg 
                shadow-[0_4px_20px_rgba(0,0,0,0.3)] 
                hover:scale-105 transition-all duration-300 relative overflow-hidden`}
  >
    <Icon className="w-6 h-6 transition-transform group-hover:-translate-y-1" />
    <span>{label}</span>
  </Link>
);

// ---------------- Main Home Component ----------------
const Home = ({ isDarkMode }) => {
  // ---------------- Memoized Theme Styles ----------------
  const themeStyles = React.useMemo(() => 
    isDarkMode
      ? {
          mainBg: 'bg-gradient-to-br from-sky-900 via-slate-900 to-teal-900',
          cardBg: 'bg-gradient-to-br from-white/15 to-white/5 backdrop-blur-xl border border-cyan-200/20 shadow-[0_8px_40px_rgba(0,0,0,0.6)] hover:shadow-[0_0_30px_rgba(34,211,238,0.5)]',
          textColor: 'text-gray-200',
          titleGradient: 'from-cyan-400 via-teal-300 to-violet-400',
          button1Bg: 'from-cyan-500 to-blue-600 hover:shadow-[0_0_20px_rgba(56,189,248,0.8)] text-white',
          button2Bg: 'from-emerald-500 to-teal-600 hover:shadow-[0_0_20px_rgba(16,185,129,0.8)] text-white',
          taglineBg: 'from-teal-500 to-cyan-500 text-white',
          linkEmphasis1: 'text-cyan-300',
          linkEmphasis2: 'text-teal-300',
        }
      : {
          mainBg: 'bg-gray-50 text-gray-900',
          cardBg: 'bg-white/90 backdrop-blur-sm border border-gray-300 shadow-xl hover:shadow-2xl',
          textColor: 'text-gray-700',
          titleGradient: 'from-indigo-600 via-purple-700 to-pink-600',
          button1Bg: 'from-indigo-500 to-purple-600 shadow-md hover:shadow-lg text-white',
          button2Bg: 'from-green-500 to-lime-600 shadow-md hover:shadow-lg text-white',
          taglineBg: 'from-indigo-500 to-purple-500 text-white',
          linkEmphasis1: 'text-indigo-600',
          linkEmphasis2: 'text-green-600',
        }
  , [isDarkMode]);

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-500 ${themeStyles.mainBg}`}>
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className={`max-w-3xl w-full rounded-3xl p-12 text-center transition-transform duration-500 hover:scale-[1.02] ${themeStyles.cardBg}`}>
          
          {/* Title */}
          <h2 className={`text-5xl font-extrabold mb-6 bg-gradient-to-r ${themeStyles.titleGradient} bg-clip-text text-transparent tracking-tight drop-shadow-lg`}>
            Welcome to DeepHide
          </h2>

          {/* Subtitle */}
          <p className={`text-lg mb-10 leading-relaxed ${themeStyles.textColor}`}>
            DeepHide allows you to <span className={`font-semibold ${themeStyles.linkEmphasis1}`}>hide</span> and 
            <span className={`font-semibold ${themeStyles.linkEmphasis2}`}> retrieve</span> hidden information within images using modern steganography techniques. Choose your method and secure your data with ease.
          </p>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-8 justify-center">
            <StegoButton
              to="/text"
              icon={FileText}
              label="Text Steganography"
              gradient={themeStyles.button1Bg}
              title="Hide and retrieve text inside images"
            />
            <StegoButton
              to="/image"
              icon={ImageIcon}
              label="Image Steganography"
              gradient={themeStyles.button2Bg}
              title="Hide and retrieve images within images"
            />
          </div>

          {/* Tagline */}
          <div className="mt-12">
            <span className={`inline-block bg-gradient-to-r ${themeStyles.taglineBg} px-6 py-3 rounded-full font-medium shadow-lg text-lg tracking-wide animate-pulse`}>
              Secure your secrets with innovation 🚀
            </span>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Home;
