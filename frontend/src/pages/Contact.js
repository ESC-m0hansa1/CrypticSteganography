import React, { useState } from 'react';
import { FiMail, FiSend, FiUser, FiMessageSquare, FiPhone, FiMapPin, FiTwitter, FiGithub } from 'react-icons/fi';

// Component now accepts the isDarkMode prop
const Contact = ({ isDarkMode }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');

  const showCustomAlert = (msg) => {
    setAlertMessage(msg);
    setShowAlert(true);
    setTimeout(() => setShowAlert(false), 5000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setIsSubmitted(false);

    try {
      const res = await fetch('http://localhost:5000/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      });

      const data = await res.json();
      if (res.ok) {
        showCustomAlert('Success! Your message has been sent.');
        setName('');
        setEmail('');
        setMessage('');
        setIsSubmitted(true);
      } else {
        showCustomAlert(data.error || 'Error sending message.');
      }
    } catch (error) {
      showCustomAlert('Cannot connect to server.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Theme styles
  const themeStyles = isDarkMode
    ? {
        mainBg: 'bg-gray-950 text-slate-100',
        cardBg: 'bg-gray-800/60 backdrop-blur-md border border-indigo-400/20',
        inputBg: 'bg-gray-900/50 text-slate-100 border-gray-700',
        inputFocus: 'focus:ring-indigo-500 focus:border-indigo-500',
        labelColor: 'text-slate-300',
        titleColor: 'from-indigo-400 via-sky-300 to-blue-400',
        buttonBg: 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-500/30 text-white',
        successBg: 'bg-emerald-600 text-white',
        infoBg: 'bg-gray-700 text-slate-300',
        glows: (
            <div className="absolute top-[-5rem] left-1/2 transform -translate-x-1/2 w-[50rem] h-[50rem] bg-indigo-500 rounded-full mix-blend-lighten filter blur-[150px] opacity-10"></div>
        ),
        detailText: 'text-slate-200',
        detailIcon: 'text-indigo-400',
      }
    : {
        mainBg: 'bg-gray-100 text-gray-900',
        cardBg: 'bg-white/90 backdrop-blur-sm border border-gray-200',
        inputBg: 'bg-white text-gray-900 border-gray-300',
        inputFocus: 'focus:ring-indigo-600 focus:border-indigo-600',
        labelColor: 'text-gray-700',
        titleColor: 'from-indigo-700 via-sky-600 to-blue-700',
        buttonBg: 'bg-indigo-700 hover:bg-indigo-800 shadow-indigo-600/40 text-white',
        successBg: 'bg-emerald-500 text-white',
        infoBg: 'bg-gray-200 text-gray-700',
        glows: null,
        detailText: 'text-gray-600',
        detailIcon: 'text-indigo-600',
      };

  // Alert Modal
  const AlertModal = () => (
    <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-xl max-w-sm transition-all duration-500 transform
      ${themeStyles.successBg} 
      ${showAlert ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10 pointer-events-none'}`}>
      <div className="flex justify-between items-start">
        <p className="font-semibold">{alertMessage}</p>
        <button 
          onClick={() => setShowAlert(false)} 
          className="ml-4 text-xl leading-none font-bold p-1 rounded-full hover:bg-black/10 transition"
          aria-label="Close Alert"
        >
          &times;
        </button>
      </div>
    </div>
  );

  const InputField = ({ label, type, value, onChange, icon: Icon, required = false }) => (
    <div className="form-group mb-5">
      <label className={`block text-lg font-medium mb-2 ${themeStyles.labelColor}`}>{label}</label>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
          <Icon className={`w-5 h-5 ${isDarkMode ? 'text-indigo-400' : 'text-indigo-600'}`} />
        </div>
        <input
          type={type}
          className={`form-control w-full p-3 pl-10 border rounded-xl shadow-lg transition-colors ${themeStyles.inputBg} ${themeStyles.inputFocus}`}
          value={value}
          onChange={onChange}
          required={required}
        />
      </div>
    </div>
  );

  const ContactDetail = ({ icon: Icon, title, content, link }) => (
    <div className="flex items-start space-x-4 mb-6">
      <Icon className={`w-8 h-8 flex-shrink-0 mt-1 p-1 rounded-full ${themeStyles.detailIcon} border-2 ${isDarkMode ? 'border-indigo-400/50' : 'border-indigo-600/50'}`} />
      <div>
        <h4 className="text-lg font-bold">{title}</h4>
        {link ? (
          <a href={link} className={`text-sm font-medium hover:underline ${themeStyles.detailText}`}>
            {content}
          </a>
        ) : (
          <p className={`text-sm ${themeStyles.detailText}`}>{content}</p>
        )}
      </div>
    </div>
  );

  return (
    <div className={`relative min-h-screen overflow-hidden font-sans ${themeStyles.mainBg} transition-colors duration-500 flex items-center justify-center py-12`}>
      {themeStyles.glows}
      <AlertModal />
      <div className="relative z-10 max-w-5xl w-full mx-4 sm:mx-auto">
        <div className={`p-8 md:p-12 rounded-3xl shadow-[0_10px_40px_rgba(0,0,0,0.5)] ${themeStyles.cardBg} transition-colors duration-500`}>
          <div className="text-center mb-10">
            <h1 className={`text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r ${themeStyles.titleColor}`}>
              Get In Touch
            </h1>
            <p className={`mt-3 text-lg ${themeStyles.labelColor}`}>
              We'd love to hear your feedback on DeepHide.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-12">
            {/* Contact Details */}
            <div className="md:order-1 order-2">
              <h3 className="text-2xl font-bold mb-6">Contact Details</h3>
              
              <ContactDetail 
                icon={FiMail}
                title="Support Email"
                content="srisagar0339@gmail.com"
                link="mailto:srisagar0339@gmail.com"
              />
              
              <ContactDetail 
                icon={FiPhone}
                title="DeepHide"
                content="+91 93916 69042"
                link="tel:+919391669042"
              />

              <ContactDetail 
                icon={FiMapPin}
                title="Digital Headquarters"
                content="The Cloud, Steganography Sector 42"
                link="#"
              />

              <h3 className="text-2xl font-bold mt-10 mb-6">Connect With Us</h3>
              <div className="flex space-x-4">
                  <a href="https://twitter.com/mockuser" target="_blank" rel="noopener noreferrer" className={`p-3 rounded-full transition-all duration-300 ${isDarkMode ? 'bg-gray-700 hover:bg-indigo-600' : 'bg-gray-200 hover:bg-indigo-600 hover:text-white'}`}>
                      <FiTwitter className="w-6 h-6" />
                  </a>
                  <a href="https://github.com/mockrepo/hideseek" target="_blank" rel="noopener noreferrer" className={`p-3 rounded-full transition-all duration-300 ${isDarkMode ? 'bg-gray-700 hover:bg-indigo-600' : 'bg-gray-200 hover:bg-indigo-600 hover:text-white'}`}>
                      <FiGithub className="w-6 h-6" />
                  </a>
              </div>
            </div>

            {/* Contact Form */}
            <div className="md:order-2 order-1">
              <h3 className="text-2xl font-bold mb-6">Send a Message</h3>
              <form onSubmit={handleSubmit}>
                <InputField 
                  label="Your Name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  icon={FiUser}
                  required={true}
                />

                <InputField 
                  label="Your Email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  icon={FiMail}
                  required={true}
                />

                <div className="form-group mb-8">
                  <label className={`block text-lg font-medium mb-2 ${themeStyles.labelColor}`}>Message</label>
                  <div className="relative">
                    <div className="absolute top-3 left-3 pointer-events-none">
                      <FiMessageSquare className={`w-5 h-5 ${isDarkMode ? 'text-indigo-400' : 'text-indigo-600'}`} />
                    </div>
                    <textarea
                      className={`form-control w-full p-3 pl-10 border rounded-xl shadow-lg transition-colors ${themeStyles.inputBg} ${themeStyles.inputFocus}`}
                      rows="4"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className={`w-full flex items-center justify-center py-3 px-6 text-xl font-semibold rounded-full transition-all duration-300 transform hover:scale-[1.01] ${themeStyles.buttonBg} disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {isSubmitting ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Sending...
                    </>
                  ) : (
                    <>
                      <FiSend className="mr-2"/> Submit Message
                    </>
                  )}
                </button>
                
                {isSubmitted && (
                    <div className={`mt-6 p-4 rounded-xl text-center font-medium ${themeStyles.infoBg}`}>
                        We appreciate you taking the time to reach out! We'll be in touch soon.
                    </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
