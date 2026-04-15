import React, { useState, useRef } from 'react';
import Tesseract from 'tesseract.js';
import { Upload, ImageIcon, Loader2, X } from 'lucide-react';
import toast from 'react-hot-toast';

const ImageOCR = ({ onTextExtracted }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [preview, setPreview] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    setPreview(URL.createObjectURL(file));
    processImage(file);
  };

  const processImage = async (file) => {
    setIsProcessing(true);
    setProgress(0);
    
    try {
      const { data: { text } } = await Tesseract.recognize(
        file,
        'eng+hin+ben+tam+tel+mar+guj+pan+kan+mal', // Multi-language OCR
        {
          logger: m => {
            if (m.status === 'recognizing text') {
              setProgress(Math.round(m.progress * 100));
            }
          }
        }
      );

      if (text.trim()) {
        onTextExtracted(text);
        toast.success('Text extracted successfully!');
      } else {
        toast.error('Could not find any text in this image');
      }
    } catch (err) {
      console.error(err);
      toast.error('OCR processing failed');
    } finally {
      setIsProcessing(false);
      setPreview(null);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center space-y-4 p-8 w-full h-full pointer-events-auto">
      {!isProcessing && !preview ? (
        <>
          <div 
            onClick={() => fileInputRef.current.click()}
            className="w-20 h-20 rounded-full bg-orange-50 flex items-center justify-center text-primary cursor-pointer hover:bg-orange-100 transition-all border-2 border-dashed border-orange-200"
          >
            <Upload size={32} />
          </div>
          <div className="text-center">
            <p className="font-semibold text-gray-700">Click to upload image</p>
            <p className="text-xs text-gray-500">Supports JPG, PNG (Contains text)</p>
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center space-y-4">
          <div className="relative w-40 h-40 rounded-xl overflow-hidden border-2 border-orange-200 shadow-lg bg-gray-50">
            {preview && <img src={preview} alt="Preview" className="w-full h-full object-contain opacity-50" />}
            <div className="absolute inset-0 flex flex-col items-center justify-center space-y-2 p-4">
              <Loader2 size={32} className="text-primary animate-spin" />
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-primary h-2 rounded-full transition-all duration-300" 
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="text-[10px] font-bold text-primary">{progress}% Processing</span>
            </div>
          </div>
        </div>
      )}

      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        className="hidden" 
        accept="image/*"
      />
    </div>
  );
};

export default ImageOCR;
