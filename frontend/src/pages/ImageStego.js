import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useLocation } from 'react-router-dom';
import { FiUploadCloud, FiLock, FiUnlock, FiDownload, FiImage, FiSend } from 'react-icons/fi';

const ImageStego = ({ isDarkMode }) => {
  const [carrierImage, setCarrierImage] = useState(null);
  const [carrierImageName, setCarrierImageName] = useState('');
  const [hiddenImage, setHiddenImage] = useState(null);
  const [hiddenImageName, setHiddenImageName] = useState('');
  const [encodedImage, setEncodedImage] = useState(null);
  const [decodeImage, setDecodeImage] = useState(null);
  const [decodeImageName, setDecodeImageName] = useState('');
  const [decodedImage, setDecodedImage] = useState(null);
  const [hiddenWidth, setHiddenWidth] = useState('');
  const [hiddenHeight, setHiddenHeight] = useState('');
  const [encoding, setEncoding] = useState(false);
  const [decoding, setDecoding] = useState(false);

  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [loadingMessage, setLoadingMessage] = useState('');
  const [showShareModal, setShowShareModal] = useState(false);
  const [receiverEmail, setReceiverEmail] = useState('');

  const location = useLocation();

  const showCustomAlert = (msg) => {
    setAlertMessage(msg);
    setShowAlert(true);
    setTimeout(() => setShowAlert(false), 5000);
  };

  const handleFileChange = (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    if (type === 'carrier') {
      setCarrierImage(file);
      setCarrierImageName(file.name);
    } else if (type === 'hidden') {
      setHiddenImage(file);
      setHiddenImageName(file.name);
    } else {
      setDecodeImage(file);
      setDecodeImageName(file.name);
    }
  };

  useEffect(() => {
    if (location.state?.stegoFile) {
      setDecodeImage(location.state.stegoFile);
      setDecodeImageName('Inbox Stego File');
    }
  }, [location.state]);

  const handleEncode = async (e) => {
    e.preventDefault();
    if (!carrierImage || !hiddenImage) {
      showCustomAlert('Please provide both carrier and hidden images.');
      return;
    }

    const formData = new FormData();
    formData.append('carrier_image', carrierImage);
    formData.append('hidden_image', hiddenImage);

    setEncoding(true);
    setLoadingMessage('Encoding image...');

    try {
      const res = await axios.post('http://localhost:5000/api/encode_image', formData, { responseType: 'blob', timeout: 60000 });
      const url = URL.createObjectURL(new Blob([res.data]));
      setEncodedImage(url);
    } catch (err) {
      showCustomAlert('Hidden Image size is greater than Carrier Image size.');
    } finally {
      setEncoding(false);
      setLoadingMessage('');
    }
  };

  const handleDecode = async (e) => {
    e.preventDefault();
    if (!decodeImage || !hiddenWidth || !hiddenHeight) {
      showCustomAlert('Provide stego image & dimensions');
      return;
    }

    setDecoding(true);
    setLoadingMessage('Decoding image...');

    const formData = new FormData();
    formData.append('image', decodeImage);
    formData.append('width', hiddenWidth);
    formData.append('height', hiddenHeight);

    try {
      const res = await axios.post('http://localhost:5000/api/decode_image', formData, { responseType: 'blob', timeout: 30000 });
      const url = URL.createObjectURL(new Blob([res.data]));
      setDecodedImage(url);
    } catch {
      showCustomAlert('Error decoding image.');
    } finally {
      setDecoding(false);
      setLoadingMessage('');
    }
  };

  const handleShare = async () => {
    if (!receiverEmail) return alert("Enter receiver email");
    if (!encodedImage) return alert("Encode image first");

    try {
      const sender = localStorage.getItem("email") || localStorage.getItem("userEmail");
      if (!sender) return alert("Login required");

      const blob = await fetch(encodedImage).then(r => r.blob());
      const fd = new FormData();
      fd.append("file", blob, "encoded_stego.png");
      fd.append("sender", sender);
      fd.append("receiver", receiverEmail);
      fd.append("original_name", "encoded_stego.png");

      await axios.post("http://localhost:5000/api/send-stego", fd);
      alert("✅ Stego image shared to inbox!");
      setShowShareModal(false);

    } catch {
      alert("❌ Failed to send");
    }
  };

  const themeStyles = isDarkMode
    ? {
        mainBg: 'bg-gray-950 text-slate-100',
        cardBg: 'bg-gray-800/20 backdrop-blur-2xl border border-white/10',
        inputBg: 'bg-gray-900/50 text-slate-100',
        labelColor: 'text-slate-300',
        successTextColor: 'text-slate-200',
        successBg: 'bg-gray-900/80',
        buttonLinkBg: 'bg-slate-700 text-white hover:bg-slate-600',
        glows: (
          <>
            <div className="absolute top-0 left-[-10rem] w-96 h-96 bg-orange-500 rounded-full mix-blend-lighten filter blur-3xl opacity-20 animate-blob"></div>
            <div className="absolute top-0 right-[-10rem] w-96 h-96 bg-blue-500 rounded-full mix-blend-lighten filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
            <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-red-500 rounded-full mix-blend-lighten filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
          </>
        ),
      }
    : {
        mainBg: 'bg-gray-100 text-gray-900',
        cardBg: 'bg-white/70 backdrop-blur-sm border border-gray-200',
        inputBg: 'bg-white text-gray-900',
        labelColor: 'text-gray-700',
        successTextColor: 'text-gray-800',
        successBg: 'bg-gray-200/80',
        buttonLinkBg: 'bg-gray-300 text-gray-800 hover:bg-gray-400',
        glows: null,
      };

  const FileInput = ({ icon, label, selectedFileName, onChange, id, accentColor }) => (
    <div>
      <label htmlFor={id} className={`block mb-2 font-medium ${themeStyles.labelColor}`}>{label}:</label>
      <label htmlFor={id}
        className={`flex flex-col items-center justify-center w-full h-32 px-4 transition border-2 border-dashed rounded-xl cursor-pointer
        ${isDarkMode ? `bg-gray-900/50 border-gray-600 hover:border-${accentColor}-400 hover:bg-gray-800/60`
                     : `bg-white/70 border-gray-300 hover:border-${accentColor}-500 hover:bg-gray-50/70`}`}>
        <div className="flex flex-col items-center justify-center pt-5 pb-6">
          {React.cloneElement(icon, { className: `w-8 h-8 mb-3 text-${accentColor}-400` })}
          {selectedFileName 
            ? <p className="font-semibold text-amber-400">{selectedFileName}</p>
            : <p className={`mb-2 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                <span className="font-semibold">Click to upload</span> or drag and drop
              </p>}
        </div>
        <input id={id} type="file" className="hidden" accept="image/png, image/jpeg" onChange={onChange}/>
      </label>
    </div>
  );

  const AlertModal = () => (
    <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-xl max-w-sm transition-all duration-500 transform
      ${isDarkMode ? 'bg-red-700 text-white' : 'bg-red-600 text-white'}
      ${showAlert ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10 pointer-events-none'}`}>
      <div className="flex justify-between items-start">
        <p className="font-semibold">{alertMessage}</p>
        <button onClick={() => setShowAlert(false)} className="ml-4 text-xl font-bold">&times;</button>
      </div>
    </div>
  );

  return (
    <div className={`relative min-h-screen overflow-hidden font-sans ${themeStyles.mainBg}`}>
      {themeStyles.glows}
      {loadingMessage && <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"><p className="text-white text-xl font-semibold">{loadingMessage}</p></div>}
      <AlertModal />

      <div className="relative z-10 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-12">Image Steganography</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">

            {/* Encode Section */}
            <div className={`${themeStyles.cardBg} rounded-3xl shadow-2xl p-8 space-y-6`}>
              <h3 className="flex items-center justify-center text-3xl font-bold text-orange-400"><FiLock className="mr-3" /> Encode Image</h3>
              <form onSubmit={handleEncode} className="space-y-6">
                <FileInput id="carrier-image" label="Carrier Image" icon={<FiUploadCloud />} selectedFileName={carrierImageName} onChange={(e)=>handleFileChange(e,'carrier')} accentColor="orange"/>
                <FileInput id="hidden-image" label="Secret Image" icon={<FiImage />} selectedFileName={hiddenImageName} onChange={(e)=>handleFileChange(e,'hidden')} accentColor="orange"/>
                <button type="submit" disabled={encoding} className="w-full py-3 rounded-full font-semibold bg-orange-400 hover:bg-orange-300">
                  {encoding ? 'Encoding...' : 'Encode'}
                </button>
              </form>

              {encodedImage && (
                <div className="mt-8 text-center space-y-4">
                  <h4>Encoded Image Ready:</h4>
                  <img src={encodedImage} alt="Encoded" className="mx-auto rounded-lg shadow-lg" />
                  <a href={encodedImage} download="encoded_image.png" className="inline-flex items-center py-2 px-5 rounded-full font-semibold bg-slate-700 text-white">
                    <FiDownload className="mr-2"/> Download
                  </a>
                  <button onClick={() => setShowShareModal(true)} className="inline-flex items-center py-2 px-5 rounded-full font-semibold bg-green-600 text-white ml-2 hover:bg-green-500">
                    <FiSend className="mr-2"/> Share
                  </button>
                </div>
              )}
            </div>

            {/* Decode Section */}
            <div className={`${themeStyles.cardBg} rounded-3xl shadow-2xl p-8 space-y-6`}>
              <h3 className="flex items-center justify-center text-3xl font-bold text-blue-400"><FiUnlock className="mr-3" /> Decode Image</h3>
              <form onSubmit={handleDecode} className="space-y-6">
                <FileInput id="decode-image" label="Encoded Image" icon={<FiImage />} selectedFileName={decodeImageName} onChange={(e)=>handleFileChange(e,'decode')} accentColor="blue"/>

                {/* ✅ UPDATED WIDTH & HEIGHT INPUTS */}
                <div>
                  <label className={`${themeStyles.labelColor} block mb-1 font-medium`}>Width:</label>
                  <input
                    type="number"
                    className={`w-full p-2 rounded-md border outline-none transition-all duration-200 
                      ${isDarkMode 
                        ? 'bg-gray-900/70 border-gray-600 text-white focus:border-blue-400 focus:ring-2 focus:ring-blue-500/40' 
                        : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-300/40'}`}
                    value={hiddenWidth}
                    onChange={(e)=>setHiddenWidth(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className={`${themeStyles.labelColor} block mb-1 font-medium`}>Height:</label>
                  <input
                    type="number"
                    className={`w-full p-2 rounded-md border outline-none transition-all duration-200 
                      ${isDarkMode 
                        ? 'bg-gray-900/70 border-gray-600 text-white focus:border-blue-400 focus:ring-2 focus:ring-blue-500/40' 
                        : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-300/40'}`}
                    value={hiddenHeight}
                    onChange={(e)=>setHiddenHeight(e.target.value)}
                    required
                  />
                </div>

                <button type="submit" disabled={decoding} className="w-full py-3 rounded-full font-semibold bg-blue-400 hover:bg-blue-300">
                  {decoding ? 'Decoding...' : 'Decode'}
                </button>
              </form>

              {decodedImage && (
                <div className="mt-8 text-center space-y-4">
                  <h4>Decoded Image:</h4>
                  <img src={decodedImage} alt="Decoded" className="mx-auto rounded-lg shadow-lg" />
                  <a href={decodedImage} download="decoded_image.png" className="inline-flex items-center py-2 px-5 rounded-full font-semibold bg-slate-700 text-white">
                    <FiDownload className="mr-2"/> Download
                  </a>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl w-80">
            <h2 className="text-lg font-bold mb-2">Send Stego Image</h2>
            <input type="email" placeholder="receiver@example.com" className="w-full p-2 border rounded text-black" value={receiverEmail} onChange={(e)=>setReceiverEmail(e.target.value)} />
            <button onClick={handleShare} className="bg-blue-600 text-white py-2 rounded w-full mt-2">Send</button>
            <button onClick={()=>setShowShareModal(false)} className="bg-gray-400 text-black py-2 rounded w-full mt-2">Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageStego;
