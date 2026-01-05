import React from 'react';
import { FiEyeOff, FiImage, FiDownload } from 'react-icons/fi'; // FiCode removed

// A reusable component for presenting features in a card format
const FeatureCard = ({ icon, title, description, accent, isDarkMode }) => (
  <div className={`p-6 rounded-xl border transition-all duration-300 shadow-xl ${accent.cardBg} ${accent.borderColor} ${isDarkMode ? 'hover:border-emerald-500' : 'hover:border-emerald-600'}`}>
    {React.cloneElement(icon, { className: `w-10 h-10 mb-4 ${accent.iconColor}` })}
    <h4 className="text-xl font-semibold mb-2">{title}</h4>
    <p className={`text-sm ${accent.descriptionColor}`}>{description}</p>
  </div>
);

// Component now accepts the isDarkMode prop for consistent theming
const About = ({ isDarkMode }) => {
  // Define theme styles based on the parent application's color scheme (Emerald/Violet)
  const accent = isDarkMode
    ? {
        cardBg: 'bg-gray-800/50',
        borderColor: 'border-gray-700',
        iconColor: 'text-emerald-400',
        descriptionColor: 'text-gray-300',
        titleGradient: 'from-emerald-400 to-violet-400',
        techPillBg: 'bg-gray-700 text-slate-100',
      }
    : {
        cardBg: 'bg-white/90',
        borderColor: 'border-gray-200',
        iconColor: 'text-emerald-600',
        descriptionColor: 'text-gray-600',
        titleGradient: 'from-emerald-600 to-violet-600',
        techPillBg: 'bg-gray-200 text-gray-800',
      };

  const techs = ['React', 'Tailwind CSS', 'Axios', 'Flask', 'Python/Pillow'];

  return (
    // Main container uses full-screen height and dynamic background based on theme
    <div className={`min-h-screen py-16 font-sans transition-colors duration-500 ${isDarkMode ? 'bg-gray-950 text-slate-100' : 'bg-gray-100 text-gray-900'}`}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">

        {/* 1. Hero / Mission Statement */}
        <section className="text-center space-y-6">
          <h1 className={`text-5xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r ${accent.titleGradient}`}>
            DeepHide: The Art of Digital Concealment
          </h1>
          <p className={`text-xl max-w-3xl mx-auto ${accent.descriptionColor}`}>
            DeepHide is a state-of-the-art web application dedicated to modern **steganography**, allowing you to embed and retrieve sensitive data—whether text or images—covertly within innocent-looking carrier images.
          </p>
        </section>

        {/* 2. Key Features */}
        <section>
          <h2 className="text-3xl font-bold text-center mb-10">Why Choose DeepHide?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<FiEyeOff />} 
              title="Invisible Security" 
              description="Conceal your data where no one expects it. We use subtle LSB (Least Significant Bit) techniques to ensure the carrier image quality is virtually unchanged."
              accent={accent}
              isDarkMode={isDarkMode}
            />
            <FeatureCard 
              icon={<FiImage />} 
              title="Image-to-Image Embedding" 
              description="Hide an entire image inside another one. Perfect for covertly sharing photos or digital assets without raising suspicion."
              accent={accent}
              isDarkMode={isDarkMode}
            />
            <FeatureCard 
              icon={<FiDownload />} 
              title="Simple Workflow" 
              description="Our user-friendly interface makes the complex process of steganography accessible to everyone. Encode and decode in just a few clicks."
              accent={accent}
              isDarkMode={isDarkMode}
            />
          </div>
        </section>

        {/* 3. Technology Stack */}
        <section className="pt-8 border-t border-dashed border-gray-400 dark:border-gray-700">
          <h2 className="text-3xl font-bold text-center mb-8">Built on Robust Technology</h2>
          <div className="flex flex-wrap justify-center gap-3">
            {techs.map(tech => (
              // Technology pills with dynamic background and border color
              <span key={tech} className={`px-4 py-1 text-sm font-medium rounded-full ${accent.techPillBg} shadow-sm border ${isDarkMode ? 'border-emerald-600' : 'border-emerald-400'}`}>
                {tech}
              </span>
            ))}
          </div>
          <p className={`text-center mt-6 max-w-2xl mx-auto ${accent.descriptionColor}`}>
            Leveraging modern web frameworks and powerful Python libraries like Pillow for pixel-level manipulation, we ensure speed, reliability, and precision in every concealment.
          </p>
        </section>

        {/* 4. Contact/Call to Action */}
        <section className="text-center pt-8">
          <h3 className="text-2xl font-bold mb-4">Ready to Conceal?</h3>
          <p className={`mb-6 max-w-xl mx-auto ${accent.descriptionColor}`}>
            Start securing your digital secrets today. If you have any feedback or need assistance, feel free to reach out.
          </p>
          <a href="/stego" className={`inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-full shadow-xl transition-all duration-300 
            ${isDarkMode 
                ? 'text-gray-900 bg-emerald-400 hover:bg-emerald-300 shadow-emerald-500/50' 
                : 'text-white bg-emerald-600 hover:bg-emerald-700 shadow-emerald-700/50'}`}
          >
            Start Encrypting Now
          </a>
        </section>

      </div>
    </div>
  );
};

export default About;
