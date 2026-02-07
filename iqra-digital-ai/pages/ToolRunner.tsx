
import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { TOOLS, VOICE_ARTISTS, APP_NAME } from '../constants';
import { ToolCategory } from '../types';
import { Button } from '../components/Button';
import { Copy, Check, Download, Play, RefreshCw, Upload, FileText, Mic, StopCircle, Volume2, Pause, Music2, Settings2, User, Activity, Wifi, Cpu, FileDigit, Printer, Video, FileAudio, Code, Zap } from 'lucide-react';
import { generateText, generateCode, generateIslamicGuidance, generateImagePrompt, generateRealSpeech, generatePDFHtml, generateRealPdfFromLayer, analyzeImageContent, generateVideo } from '../services/geminiService';
import { generatePrimeContent } from '../services/primeService';
import { jsPDF } from "jspdf";

const ToolRunner: React.FC = () => {
  const { toolId } = useParams<{ toolId: string }>();
  const tool = TOOLS.find(t => t.id === toolId);
  
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [output, setOutput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [copied, setCopied] = useState(false);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  
  // PDF Preview State
  const [pdfBlobUrl, setPdfBlobUrl] = useState<string | null>(null);

  // Audio State
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  // Voice Selection State
  const [selectedVoiceId, setSelectedVoiceId] = useState<string>('Puck');

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (tool?.inputs) {
      const initialData: Record<string, any> = {};
      tool.inputs.forEach(input => {
        initialData[input.name] = input.defaultValue ?? '';
      });
      setFormData(initialData);

      // Pre-fill default Hindi text if it's the voice tool
      if (tool.id === 'text-to-voice') {
          setFormData(prev => ({
              ...prev, 
              text: "नमस्ते, मैं इकरा एआई हूँ। आज मैं आपकी कैसे मदद कर सकता हूँ?" 
          }));
      }
    }
    setOutput('');
    setAudioUrl(null);
    setPdfBlobUrl(null);
    setIsSpeaking(false);
    setFilePreview(null);
  }, [tool]);

  if (!tool) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center h-[60vh] text-center p-6">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Tool Not Found</h2>
          <Link to="/" className="text-emerald-500 hover:underline">Return Home</Link>
        </div>
      </Layout>
    );
  }

  // --- HANDLERS ---

  const handleInputChange = (name: string, value: any) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    // Reset file preview if input type changes
    if (name === 'inputType') {
       setFilePreview(null);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, name: string) => {
    const file = e.target.files?.[0];
    if (file) {
      handleInputChange(name, file);
      
      const reader = new FileReader();
      reader.onload = (ev) => {
         setFilePreview(ev.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // 1. REAL SPEECH TO TEXT
  const toggleListening = (fieldName: string) => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.lang = formData['language'] === 'Hindi (हिंदी)' ? 'hi-IN' : 'en-US';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = (event: any) => {
        console.error(event.error);
        setIsListening(false);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        handleInputChange(fieldName, (formData[fieldName] || '') + ' ' + transcript);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } else {
      alert("Speech recognition is not supported in this browser.");
    }
  };

  const handleGenerate = async () => {
    // SPECIAL HANDLING FOR TEXT-TO-VOICE (Gemini API TTS)
    if (tool.id === 'text-to-voice') {
      const textToRead = formData['text'];
      if (!textToRead) return;
      
      setIsLoading(true);
      setOutput(textToRead); // Show text
      setAudioUrl(null); // Reset audio
      setIsSpeaking(false);

      try {
        const audioData = await generateRealSpeech(textToRead, selectedVoiceId);
        if (audioData) {
          setAudioUrl(audioData);
          setTimeout(() => {
             if(audioRef.current) {
                audioRef.current.play().then(() => setIsSpeaking(true)).catch(e => console.log("Auto-play prevented", e));
             }
          }, 100);
        } else {
           alert("Could not generate audio. Please try again.");
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
      return;
    }

    setIsLoading(true);
    setStatusText('Processing input...');
    setOutput('');
    setPdfBlobUrl(null); // Reset PDF blob

    let prompt = `Tool: ${tool.name}\n`;
    // For video tools, we might need just the raw prompt
    let rawPrompt = formData['prompt'] || formData['text'] || '';

    Object.entries(formData).forEach(([key, value]) => {
      if(!(value instanceof File)) {
        prompt += `${key}: ${value}\n`;
      }
    });

    try {
      let result = '';
      
      // SPECIAL HANDLING FOR SMART PDF (HTML GENERATION)
      if (tool.id === 'smart-pdf-gen') {
          const inputType = formData['inputType'];
          let finalContent = formData['content'] || '';
          const title = formData['title'] || 'Untitled Document';
          
          // A. Handle Image Input (OCR/Description)
          if (inputType.includes('Image') && filePreview) {
              setStatusText('Analyzing Image...');
              const imageDescription = await analyzeImageContent(
                  filePreview, 
                  "Extract all visible text and describe the layout of this document/image in detail."
              );
              finalContent += `\n\n[Analyzed Image Content]:\n${imageDescription}`;
          }
          // B. Handle Audio/Video (Simulated extraction for now)
          else if ((inputType.includes('Audio') || inputType.includes('Video')) && formData['inputFile']) {
             finalContent += `\n\n[Media File Attached]: ${formData['inputFile'].name}\n(Note: Deep media analysis requires backend. Using provided instructions.)`;
          }

          setStatusText('Designing PDF Layout...');
          // Pass the imagePreview (Base64) only if it's an image input type, to embed it visually
          const embedImage = inputType.includes('Image') ? filePreview : null;
          
          result = await generatePDFHtml(
              title,
              finalContent, 
              formData['content'] || 'Generate a document based on input.', 
              formData['style'] || 'Professional Report',
              formData['language'] || 'English',
              embedImage,
              formData['numPages'] || '1 Page' // Passing Num Pages
          );
      } 
      // === VEO VIDEO GENERATION ===
      else if (tool.outputType === 'video' || tool.category === ToolCategory.VIDEO) {
          setStatusText('Generating Video with Veo 3 (High Quality)... This may take 60s.');
          
          // Determine if we have an image input (for image-to-video)
          let base64Image = null;
          if (tool.id === 'image-to-video' && filePreview) {
             base64Image = filePreview;
          }

          result = await generateVideo(rawPrompt, base64Image) || '';
          if (!result) throw new Error("Video generation returned null.");
      }
      // === PRIME SUITE TOOLS ===
      else if (tool.category === ToolCategory.PRIME_SUITE) {
        setStatusText('Accessing Prime AI Engine...');
        result = await generatePrimeContent(prompt, `You are a dedicated AI for the tool: ${tool.name}. Provide a comprehensive, professional, and well-structured response.`);
      }
      // =====================================
      else if (tool.id.includes('islamic')) {
        result = await generateIslamicGuidance(prompt);
      } else if (tool.category === 'Developer' || tool.id.includes('code')) {
        result = await generateCode(prompt, formData['language'] || 'Python');
      } else if (tool.outputType === 'image') {
        result = await generateImagePrompt(prompt, filePreview);
      } else if (tool.id === 'text-to-pdf') {
        result = formData['content']; 
      } else {
        result = await generateText(prompt);
      }
      
      setOutput(result);
    } catch (err: any) {
      setOutput('');
      console.error(err);
      
      let msg = 'Generation Failed. Please check your connection.';
      if (err.message?.includes('429') || err.message?.includes('quota') || err.message?.includes('RESOURCE_EXHAUSTED')) {
          msg = 'System Usage Limit Reached. Please select a valid API Key to continue (we will prompt you automatically).';
      }
      alert(msg);
    } finally {
      setIsLoading(false);
      setStatusText('');
    }
  };

  const togglePlayback = () => {
    if(!audioRef.current || !audioUrl) return;

    if(isSpeaking) {
        audioRef.current.pause();
        setIsSpeaking(false);
    } else {
        audioRef.current.play();
        setIsSpeaking(true);
    }
  };

  // 3. REAL PDF DOWNLOAD/CONVERSION HANDLER
  const handlePdfConversion = async () => {
    if (!output) return;
    
    // User confirmation
    const confirmDownload = window.confirm("Generate high-quality PDF? This may take a few seconds.");
    if (!confirmDownload) return;

    try {
        const btn = document.getElementById('download-btn');
        const originalText = btn?.innerText;
        if(btn) btn.innerText = "Processing...";

        // Call the service that talks to PDFLayer with Extended Config
        const pdfBlob = await generateRealPdfFromLayer(output, {
            pageSize: formData['pageSize'],
            orientation: formData['orientation']
        });
        
        if (pdfBlob) {
            const url = window.URL.createObjectURL(pdfBlob);
            setPdfBlobUrl(url); // Set for preview
            
            // AUTO DOWNLOAD
            const link = document.createElement('a');
            link.href = url;
            link.download = `${(formData['title'] || 'document').replace(/\s+/g, '_')}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            if(btn) btn.innerText = "Download Again";
        } else {
            alert("PDF Generation Failed. Please try the 'Print / Save as PDF' button instead.");
             if(btn) btn.innerText = originalText || "Download PDF";
        }
    } catch (e) {
        console.error("PDFLayer Error", e);
        alert("Could not contact PDF service. Please use 'Print / Save as PDF'.");
    }
  }

  // FALLBACK: BROWSER PRINT
  const handlePrint = () => {
    const win = window.open('', '', 'width=900,height=650');
    if (win) {
        win.document.write(`
            <html>
                <head>
                    <title>${formData['title'] || 'Document'}</title>
                    <style>
                        body { font-family: sans-serif; padding: 20px; }
                        img { max-width: 100%; }
                        @media print {
                           @page { margin: 0; }
                           body { margin: 1cm; }
                        }
                    </style>
                </head>
                <body>${output}</body>
            </html>
        `);
        win.document.close();
        win.focus();
        setTimeout(() => {
            win.print();
            win.close();
        }, 500);
    }
  };

  const handleDownload = () => {
    // If we already have the blob from the API
    if (tool.id === 'smart-pdf-gen' && pdfBlobUrl) {
         const link = document.createElement('a');
         link.href = pdfBlobUrl;
         link.download = `iqra-smart-doc-${Date.now()}.pdf`;
         document.body.appendChild(link);
         link.click();
         link.parentNode?.removeChild(link);
         return;
    }

    // B) CLIENT-SIDE PDF GENERATION (Simple JS PDF)
    if (tool.outputType === 'pdf' || tool.id === 'text-to-pdf' || tool.id === 'resume-builder') {
      try {
        const doc = new jsPDF();
        
        doc.setFillColor(16, 185, 129); // Emerald Color
        doc.rect(0, 0, 210, 24, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(14);
        doc.text(APP_NAME, 14, 16);
        doc.setFontSize(10);
        doc.text("Generated Document", 160, 16);

        let currentY = 40;
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(22);
        const title = formData['title'] || formData['topic']?.substring(0, 50) || tool.name;
        doc.text(title, 14, currentY);
        currentY += 10;
        
        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, currentY);
        currentY += 15;

        // Simple Text Wrapping
        doc.setFontSize(12);
        doc.setTextColor(0);
        const contentToPrint = output || formData['content'] || "";
        const splitText = doc.splitTextToSize(contentToPrint, 180);
        
        let lineLineHeight = 7;
        for (let i = 0; i < splitText.length; i++) {
             if (currentY > 280) {
                 doc.addPage();
                 currentY = 20;
             }
             doc.text(splitText[i], 14, currentY);
             currentY += lineLineHeight;
        }
        
        doc.save(`${title.replace(/\s+/g, '-').toLowerCase()}.pdf`);
      } catch (e) {
        console.error("PDF Generation Error", e);
        downloadAsText();
      }
      return;
    }

    // Download for Images
    if (tool.outputType === 'image') {
        const link = document.createElement('a');
        link.href = output;
        link.target = "_blank"; 
        link.download = `iqra-ai-image.jpg`;
        link.click();
        return;
    }

    // Download for Video
    if (tool.outputType === 'video') {
      const link = document.createElement('a');
      link.href = output;
      link.download = `iqra-video-${Date.now()}.mp4`;
      link.click();
      return;
    }
    
    // Download for Audio
    if (tool.id === 'text-to-voice' && audioUrl) {
         const link = document.createElement('a');
         link.href = audioUrl;
         link.download = `iqra-ai-voice-${selectedVoiceId}.wav`;
         link.click();
         return;
    }

    downloadAsText();
  };

  const downloadAsText = () => {
    const link = document.createElement('a');
    const blob = new Blob([output], { type: 'text/plain' });
    link.href = URL.createObjectURL(blob);
    link.download = `iqra-ai-result-${Date.now()}.txt`;
    link.click();
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  
  return (
    <Layout>
      <div className="max-w-6xl mx-auto p-4 md:p-8 w-full">
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link to="/" className="hover:text-emerald-500 transition-colors">Home</Link>
          <span>/</span>
          <Link to="/tools" className="hover:text-emerald-500 transition-colors">Tools</Link>
          <span>/</span>
          <span className="text-emerald-500 font-medium">{tool.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT COLUMN: Input Form */}
          <div className="lg:col-span-5 space-y-6">
            <div className="flex items-center gap-4 mb-2">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-gray-200 dark:to-dark-800 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shadow-lg">
                <tool.icon size={28} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{tool.name}</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">{tool.description}</p>
              </div>
            </div>

            <div className="bg-white dark:glass-card p-6 rounded-2xl border border-gray-200 dark:border-white/5 space-y-5 shadow-sm">
              
              {/* CUSTOM RENDER FOR TEXT TO VOICE TOOL */}
              {tool.id === 'text-to-voice' ? (
                <div className="space-y-6">
                    <div>
                        <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 block">
                            Text to Speak (हिंदी में लिखें)
                        </label>
                        <textarea 
                          value={formData['text'] || ''}
                          onChange={(e) => handleInputChange('text', e.target.value)}
                          className="w-full h-32 bg-gray-50 dark:bg-dark-900/50 border border-gray-200 dark:border-white/10 rounded-xl p-3 text-slate-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-emerald-500/50 transition-colors resize-none text-sm font-arabic"
                          placeholder="यहाँ अपना टेक्स्ट लिखें (e.g., नमस्ते, कैसे हैं आप?)..."
                        />
                    </div>

                    <div>
                         <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3 block">
                            Select Artist (आवाज़ चुनें)
                        </label>
                        <div className="grid grid-cols-1 gap-3 max-h-60 overflow-y-auto no-scrollbar">
                             {VOICE_ARTISTS.map((artist) => (
                                 <button
                                    key={artist.id}
                                    onClick={() => setSelectedVoiceId(artist.id)}
                                    className={`flex items-center gap-4 p-3 rounded-xl border transition-all text-left ${
                                        selectedVoiceId === artist.id 
                                        ? 'bg-emerald-500/10 border-emerald-500 ring-1 ring-emerald-500' 
                                        : 'bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/10 hover:bg-gray-100 dark:hover:bg-white/10'
                                    }`}
                                 >
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${selectedVoiceId === artist.id ? 'bg-emerald-500 text-white' : 'bg-gray-200 dark:bg-dark-800 text-gray-500'}`}>
                                        {artist.gender === 'Male' ? 'M' : 'F'}
                                    </div>
                                    <div>
                                        <div className="font-bold text-sm text-slate-900 dark:text-white">{artist.name}</div>
                                        <div className="text-xs text-gray-500 dark:text-gray-400">{artist.style}</div>
                                    </div>
                                    {selectedVoiceId === artist.id && <Check size={16} className="text-emerald-500 ml-auto" />}
                                 </button>
                             ))}
                        </div>
                    </div>

                    <Button 
                        onClick={handleGenerate} 
                        isLoading={isLoading}
                        className="w-full mt-2 flex items-center justify-center gap-2"
                    >
                        {isLoading ? 'Processing...' : <><Volume2 size={20} /> Generate Voice</>}
                    </Button>
                </div>
              ) : (
                // DEFAULT RENDER FOR OTHER TOOLS (INCLUDES SMART PDF)
                <>
                {tool.inputs.map((input) => (
                    <div key={input.name} className="relative">
                      <div className="flex justify-between items-center mb-2">
                        <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          {input.label}
                        </label>
                        {(input.type === 'textarea' || input.type === 'text') && (tool.id === 'speech-to-text' || tool.id === 'ai-chat' || tool.id === 'translator') && (
                          <button 
                            onClick={() => toggleListening(input.name)}
                            className={`text-xs flex items-center gap-1 ${isListening ? 'text-red-500 animate-pulse' : 'text-emerald-500'}`}
                          >
                             {isListening ? <StopCircle size={14} /> : <Mic size={14} />}
                             {isListening ? 'Listening...' : 'Dictate'}
                          </button>
                        )}
                      </div>
                      
                      {input.type === 'textarea' ? (
                        <textarea 
                          value={formData[input.name] || ''}
                          onChange={(e) => handleInputChange(input.name, e.target.value)}
                          className="w-full h-32 bg-gray-50 dark:bg-dark-900/50 border border-gray-200 dark:border-white/10 rounded-xl p-3 text-slate-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-emerald-500/50 transition-colors resize-none text-sm"
                          placeholder={input.placeholder}
                        />
                      ) : input.type === 'select' ? (
                        <div className="relative">
                          <select
                            value={formData[input.name] || ''}
                            onChange={(e) => handleInputChange(input.name, e.target.value)}
                            className="w-full bg-gray-50 dark:bg-dark-900/50 border border-gray-200 dark:border-white/10 rounded-xl p-3 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500/50 appearance-none text-sm"
                          >
                            {input.options?.map(opt => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                          </select>
                          <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                             <span className="text-xs">▼</span>
                          </div>
                        </div>
                      ) : input.type === 'slider' ? (
                        <div className="flex items-center gap-4">
                          <input 
                            type="range"
                            min={input.min}
                            max={input.max}
                            step={input.step || 1}
                            value={formData[input.name] || input.min}
                            onChange={(e) => handleInputChange(input.name, e.target.value)}
                            className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                          />
                          <span className="text-sm font-mono text-gray-500 w-8">{formData[input.name] || input.min}</span>
                        </div>
                      ) : input.type === 'file' ? (
                        <div className="border-2 border-dashed border-gray-300 dark:border-white/10 rounded-xl p-6 text-center hover:border-emerald-500/50 transition-colors cursor-pointer bg-gray-50 dark:bg-transparent relative overflow-hidden">
                          <input 
                            type="file" 
                            accept={input.accept}
                            onChange={(e) => handleFileUpload(e, input.name)}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          />
                          <Upload className="mx-auto text-gray-400 mb-2" size={24} />
                          <p className="text-xs text-gray-500">
                             {formData[input.name] ? formData[input.name].name : `Click to upload ${input.accept}`}
                          </p>
                          {filePreview && (tool.id === 'smart-pdf-gen' || tool.id === 'image-to-video') && input.name === 'image' && (
                             <img src={filePreview} className="mt-2 h-16 w-auto mx-auto rounded-md shadow-sm border border-white/10" alt="Preview" />
                          )}
                        </div>
                      ) : (
                        <input 
                          type="text"
                          value={formData[input.name] || ''}
                          onChange={(e) => handleInputChange(input.name, e.target.value)}
                          className="w-full bg-gray-50 dark:bg-dark-900/50 border border-gray-200 dark:border-white/10 rounded-xl p-3 text-slate-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-emerald-500/50 transition-colors text-sm"
                          placeholder={input.placeholder}
                        />
                      )}
                    </div>
                  ))}

                  {/* DYNAMIC FILE UPLOAD FOR SMART PDF */}
                  {tool.id === 'smart-pdf-gen' && formData['inputType'] && formData['inputType'] !== 'Text / Instructions' && (
                      <div className="relative animate-in fade-in slide-in-from-top-4 duration-300">
                        <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 block">
                          Upload {formData['inputType']}
                        </label>
                        <div className="border-2 border-dashed border-emerald-500/30 bg-emerald-500/5 rounded-xl p-6 text-center relative overflow-hidden group hover:border-emerald-500/50 transition-all">
                           <input 
                              type="file" 
                              accept={formData['inputType'].includes('Image') ? "image/*" : formData['inputType'].includes('Audio') ? "audio/*" : "video/*"}
                              onChange={(e) => handleFileUpload(e, 'inputFile')}
                              className="absolute inset-0 opacity-0 cursor-pointer z-10"
                           />
                           <div className="flex flex-col items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400">
                              {formData['inputType'].includes('Image') ? <Upload size={32}/> : formData['inputType'].includes('Audio') ? <FileAudio size={32}/> : <Video size={32}/>}
                              <p className="text-sm font-medium">
                                {formData['inputFile'] ? formData['inputFile'].name : `Click to upload file`}
                              </p>
                           </div>
                           {filePreview && formData['inputType'].includes('Image') && (
                              <img src={filePreview} alt="preview" className="mt-4 h-24 object-contain rounded-lg border border-white/10 mx-auto" />
                           )}
                        </div>
                      </div>
                  )}

                  <Button 
                    onClick={handleGenerate} 
                    isLoading={isLoading} 
                    className="w-full mt-4"
                  >
                    {isLoading ? statusText || 'Processing...' : `Generate ${tool.outputType === 'pdf' ? 'PDF Layout' : 'Content'}`}
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: Output */}
          <div className="lg:col-span-7 flex flex-col h-full">
            <div className={`bg-white dark:bg-dark-900 flex-1 rounded-2xl border ${tool.id === 'text-to-voice' ? 'border-emerald-500/20' : 'border-gray-200 dark:border-white/10'} overflow-hidden flex flex-col min-h-[500px] shadow-sm`}>
              
              {/* Output Toolbar */}
              <div className={`h-14 border-b ${tool.id === 'text-to-voice' ? 'bg-slate-950 border-emerald-500/20' : 'bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/5'} flex items-center justify-between px-4`}>
                <span className={`text-xs font-bold uppercase tracking-wider ${tool.id === 'text-to-voice' ? 'text-emerald-500' : 'text-gray-500'}`}>
                    {tool.id === 'text-to-voice' ? 'Audio Terminal Output' : 'Result'}
                </span>
                <div className="flex items-center gap-2">
                  <button onClick={() => { setOutput(''); setAudioUrl(null); setPdfBlobUrl(null); setFilePreview(null); }} className="p-2 hover:bg-gray-200 dark:hover:bg-white/10 rounded-lg text-gray-500 transition-colors" title="Clear">
                    <RefreshCw size={18} />
                  </button>
                  
                  {/* Buttons logic */}
                  {(output || audioUrl) && (
                    <>
                      {/* Special Download for Audio */}
                      {tool.id === 'text-to-voice' && audioUrl ? (
                         <button onClick={handleDownload} className="p-2 hover:bg-emerald-500/20 rounded-lg text-emerald-500 transition-colors flex items-center gap-1" title="Download Audio WAV">
                            <Download size={18} />
                         </button>
                      ) : output && tool.id !== 'text-to-voice' && tool.outputType !== 'code' ? (
                        <>
                        {/* Smart PDF Buttons */}
                        {tool.id === 'smart-pdf-gen' ? (
                             <div className="flex gap-2">
                                {/* Print/Save Fallback */}
                                <button onClick={handlePrint} className="p-2 bg-gray-600 hover:bg-gray-500 text-white rounded-lg flex items-center gap-2 text-sm font-medium px-4 shadow-lg transition-colors" title="Print or Save as PDF">
                                    <Printer size={16} /> Print / Save
                                </button>
                                
                                {/* API Download */}
                                <button id="download-btn" onClick={handlePdfConversion} className="p-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-white transition-colors flex items-center gap-2 text-sm font-medium px-4 shadow-lg shadow-indigo-500/20" title="High Quality PDF">
                                    <Download size={18} />
                                    {pdfBlobUrl ? "Download Again" : "Download PDF (HQ)"}
                                </button>
                             </div>
                        ) : (
                            <button id="download-btn" onClick={handleDownload} className="p-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-white transition-colors flex items-center gap-2 text-sm font-medium px-4 shadow-lg shadow-emerald-500/20" title="Download">
                                <Download size={18} />
                                {tool.outputType === 'pdf' ? 'Download PDF' : 'Download'}
                            </button>
                        )}
                        </>
                      ) : null}

                      {tool.id !== 'text-to-voice' && tool.outputType !== 'code' && (
                        <button 
                            onClick={copyToClipboard}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${copied ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400' : 'bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-300 hover:bg-emerald-500 hover:text-white'}`}
                        >
                            {copied ? <Check size={14} /> : <Copy size={14} />}
                            {copied ? 'Copied' : 'Copy'}
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Output Content */}
              <div className={`flex-1 overflow-y-auto relative flex items-center justify-center ${tool.id === 'text-to-voice' ? 'bg-slate-950' : 'bg-gray-50 dark:bg-dark-950 p-6'}`}>
                {isLoading ? (
                  <div className="flex flex-col items-center justify-center space-y-4">
                     {tool.id === 'text-to-voice' ? (
                       <div className="relative">
                          <div className="w-20 h-20 border-4 border-emerald-500/20 rounded-full animate-spin border-t-emerald-500"></div>
                          <div className="absolute inset-0 flex items-center justify-center">
                             <Wifi size={24} className="text-emerald-500 animate-pulse" />
                          </div>
                          <div className="mt-4 text-center">
                            <p className="text-emerald-500 font-mono text-xs animate-pulse">ESTABLISHING UPLINK...</p>
                            <p className="text-emerald-500/50 font-mono text-[10px]">PROCESSING VOICE DATA</p>
                          </div>
                       </div>
                     ) : tool.outputType === 'video' ? (
                        <div className="relative flex flex-col items-center">
                          <div className="w-24 h-24 border-4 border-emerald-500/20 rounded-full animate-spin border-t-emerald-500 mb-4"></div>
                          <p className="text-emerald-500 font-bold animate-pulse">Generating Video with Veo 3...</p>
                          <p className="text-xs text-gray-500 mt-2">This may take about 60 seconds.</p>
                       </div>
                     ) : tool.category === ToolCategory.PRIME_SUITE ? (
                        <div className="flex flex-col items-center">
                            <div className="w-16 h-16 rounded-xl bg-gradient-to-tr from-gold-500 to-amber-600 flex items-center justify-center shadow-lg shadow-gold-500/30 mb-4 animate-bounce">
                                <Zap size={32} className="text-white" fill="currentColor" />
                            </div>
                            <p className="text-gold-500 text-sm font-bold tracking-widest uppercase animate-pulse">Prime Engine Active</p>
                            <p className="text-xs text-gray-500 mt-2">Generating high-performance response...</p>
                        </div>
                     ) : tool.id === 'smart-pdf-gen' ? (
                        <div className="flex flex-col items-center">
                            <Printer size={48} className="text-emerald-500 animate-pulse mb-4" />
                            <p className="text-emerald-600 dark:text-emerald-400 text-sm font-medium">{statusText || 'Designing Layout...'}</p>
                            <p className="text-xs text-gray-500 mt-2">Writing HTML, formatting styles, arranging images...</p>
                        </div>
                     ) : (
                       <>
                         <div className="relative w-16 h-16">
                            <div className="absolute inset-0 border-4 border-emerald-500/20 rounded-full"></div>
                            <div className="absolute inset-0 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                         </div>
                         <p className="text-emerald-600 dark:text-emerald-400 text-sm font-medium animate-pulse">Generating Content...</p>
                       </>
                     )}
                  </div>
                ) : output ? (
                   <div className="w-full h-full animate-in fade-in duration-500">
                     {tool.outputType === 'image' ? (
                       <div className="flex flex-col items-center">
                         <img src={output} alt="Generated" className="w-full max-w-md h-auto rounded-xl shadow-lg border border-gray-200 dark:border-white/10" />
                         <p className="text-xs text-gray-500 mt-2">Generated Result</p>
                       </div>
                     ) : tool.outputType === 'video' ? (
                        <div className="flex flex-col items-center justify-center h-full">
                            <video 
                              src={output} 
                              controls 
                              autoPlay 
                              loop 
                              className="w-full max-w-lg rounded-xl shadow-2xl border border-gray-200 dark:border-white/10"
                            />
                            <p className="text-xs text-emerald-500 mt-3 font-medium flex items-center gap-1">
                               <Check size={12}/> Video Generated Successfully (Veo 3.1)
                            </p>
                        </div>
                     ) : tool.id === 'text-to-voice' ? (
                       <div className="w-full h-full relative bg-slate-950 flex flex-col items-center justify-center p-6 overflow-hidden">
                          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
                          <div className="absolute inset-0 bg-radial-gradient from-emerald-500/10 via-transparent to-transparent"></div>
                          
                          <div className="absolute top-4 left-4 w-8 h-8 border-l-2 border-t-2 border-emerald-500/50"></div>
                          <div className="absolute top-4 right-4 w-8 h-8 border-r-2 border-t-2 border-emerald-500/50"></div>
                          <div className="absolute bottom-4 left-4 w-8 h-8 border-l-2 border-b-2 border-emerald-500/50"></div>
                          <div className="absolute bottom-4 right-4 w-8 h-8 border-r-2 border-b-2 border-emerald-500/50"></div>

                          <div className="absolute top-6 left-0 right-0 flex justify-between px-8 text-[10px] font-mono text-emerald-500/60 uppercase tracking-widest">
                             <span className="flex items-center gap-1"><Cpu size={10}/> Sys.Audio.V2</span>
                             <span>Freq: 24kHz // Bit: 16</span>
                             <span className={`flex items-center gap-1 ${isSpeaking ? 'text-emerald-400' : 'text-gray-500'}`}>
                                <Activity size={10}/> {isSpeaking ? 'TRANSMITTING' : 'STANDBY'}
                             </span>
                          </div>

                          <div className="relative z-10 mb-8 mt-4">
                              <div className={`absolute inset-0 -m-4 border border-dashed border-emerald-500/30 rounded-full animate-[spin_10s_linear_infinite] ${isSpeaking ? 'opacity-100' : 'opacity-30'}`}></div>
                              
                              <div className={`w-32 h-32 rounded-full bg-slate-900 border-2 border-emerald-500/50 flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.3)] relative overflow-hidden group transition-all duration-500 ${isSpeaking ? 'scale-110 shadow-[0_0_50px_rgba(16,185,129,0.6)] border-emerald-400' : ''}`}>
                                   
                                   {isSpeaking && (
                                     <div className="absolute inset-0 flex items-center justify-center gap-1">
                                        {[...Array(5)].map((_, i) => (
                                          <div 
                                            key={i} 
                                            className="w-1.5 bg-emerald-400 rounded-full animate-pulse" 
                                            style={{ 
                                              height: `${30 + Math.random() * 40}%`, 
                                              animationDuration: `${0.3 + Math.random() * 0.2}s` 
                                            }}
                                          />
                                        ))}
                                     </div>
                                   )}
                                   
                                   <button 
                                      onClick={togglePlayback}
                                      className="relative z-20 w-full h-full flex items-center justify-center text-emerald-400 hover:text-white transition-colors"
                                   >
                                       {isSpeaking ? <Pause size={32} fill="currentColor"/> : <Play size={32} fill="currentColor" className="ml-1"/>}
                                   </button>
                                   
                                   <div className="absolute top-0 left-0 w-full h-[2px] bg-emerald-400/50 shadow-[0_0_10px_#10b981] opacity-50 pointer-events-none top-1/2"></div>
                              </div>
                          </div>

                          <div className="mb-6 flex items-center gap-3 px-4 py-2 bg-emerald-500/10 border border-emerald-500/30 rounded-full backdrop-blur-sm">
                              <div className={`w-2 h-2 rounded-full ${isSpeaking ? 'bg-emerald-400 animate-pulse' : 'bg-gray-500'}`}></div>
                              <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider">
                                 ID: {VOICE_ARTISTS.find(v => v.id === selectedVoiceId)?.name}
                              </span>
                          </div>

                          <div className="w-full max-w-md bg-black/40 border border-emerald-500/20 rounded-xl p-4 relative font-mono text-sm leading-relaxed text-emerald-100/80 shadow-inner h-32 overflow-y-auto no-scrollbar">
                             <span className="text-emerald-500 mr-2">{'>'}</span>
                             {output}
                             {isSpeaking && <span className="inline-block w-2 h-4 bg-emerald-500 ml-1 animate-pulse align-middle"></span>}
                          </div>

                          {audioUrl && (
                              <audio 
                              ref={audioRef} 
                              src={audioUrl} 
                              onEnded={() => setIsSpeaking(false)}
                              onPlay={() => setIsSpeaking(true)}
                              onPause={() => setIsSpeaking(false)}
                              />
                          )}
                       </div>
                     ) : tool.id === 'smart-pdf-gen' ? (
                        // HTML/PDF PREVIEW RENDERER
                        <div className="w-full h-full flex flex-col items-center p-4 bg-gray-200 dark:bg-gray-800">
                             <div className="bg-white shadow-2xl w-full max-w-[210mm] h-[297mm] overflow-hidden relative">
                                {pdfBlobUrl ? (
                                     <iframe 
                                     src={pdfBlobUrl} 
                                     className="w-full h-full border-none" 
                                     title="PDF Final Preview"
                                     />
                                ) : (
                                    <iframe 
                                        srcDoc={output} 
                                        className="w-full h-full border-none" 
                                        title="HTML Layout Preview"
                                        sandbox="allow-scripts" // Allow scripts but limit actions
                                    />
                                )}
                             </div>
                             <p className="mt-4 text-xs text-gray-500">
                                {pdfBlobUrl ? 'Final PDF Ready. Click "Save PDF" to download.' : 'Layout Preview. Click "Download PDF" to convert to binary PDF.'}
                             </p>
                        </div>
                     ) : tool.outputType === 'pdf' ? (
                        <div className="w-full h-full flex justify-center p-4">
                            <div className="bg-white text-slate-900 shadow-2xl w-full max-w-[210mm] min-h-[297mm] p-[10mm] md:p-[20mm] relative">
                               <div className="absolute top-0 left-0 right-0 h-2 bg-emerald-500"></div>
                               <div className="mb-8 border-b pb-4">
                                  <div className="text-xs text-emerald-600 font-bold uppercase tracking-wider mb-2">Generated Document</div>
                                  <h1 className="text-3xl font-bold font-serif">{formData['title'] || formData['topic']?.substring(0,30) || 'Untitled'}</h1>
                                  <p className="text-xs text-gray-400 mt-1">{new Date().toDateString()}</p>
                               </div>
                               <div className="whitespace-pre-wrap font-serif text-sm leading-relaxed text-justify">
                                  {output || formData['content']}
                               </div>
                            </div>
                        </div>
                     ) : tool.outputType === 'code' ? (
                        <div className="flex flex-col h-full rounded-xl overflow-hidden bg-[#1e1e1e] border border-white/10 shadow-2xl">
                           {/* CODE HEADER BAR */}
                           <div className="h-10 bg-[#252526] border-b border-black/20 flex items-center justify-between px-4">
                              <div className="flex items-center gap-2 text-gray-400 text-xs font-mono">
                                 <Code size={14} className="text-emerald-500" />
                                 <span>{formData['language'] ? `${formData['language'].toLowerCase().replace(' ', '_')}_script` : 'generated_code'}</span>
                              </div>
                              <button 
                                onClick={copyToClipboard}
                                className={`flex items-center gap-2 px-2 py-1 rounded hover:bg-white/10 transition-colors text-xs font-medium ${copied ? 'text-emerald-400' : 'text-gray-400'}`}
                              >
                                 {copied ? <Check size={14}/> : <Copy size={14}/>}
                                 {copied ? 'Copied' : 'Copy'}
                              </button>
                           </div>
                           
                           {/* CODE EDITOR AREA */}
                           <pre className="flex-1 p-4 overflow-auto font-mono text-sm leading-relaxed text-[#d4d4d4]">
                              <code>{output}</code>
                           </pre>
                        </div>
                     ) : (
                       <div className="prose prose-slate dark:prose-invert prose-emerald max-w-none w-full whitespace-pre-wrap text-left">
                          {output}
                       </div>
                     )}
                   </div>
                ) : (
                  <div className="flex flex-col items-center justify-center text-gray-400 space-y-3">
                     {tool.id === 'text-to-voice' ? (
                         <div className="text-center font-mono">
                            <div className="w-20 h-20 rounded-full border border-gray-700 bg-slate-900 flex items-center justify-center mx-auto mb-4 relative">
                               <div className="absolute inset-0 border border-dashed border-gray-600 rounded-full opacity-50"></div>
                               <Music2 size={32} className="text-gray-500" />
                            </div>
                            <p className="text-xs text-gray-500 uppercase tracking-widest">Awaiting Text Input...</p>
                         </div>
                     ) : tool.outputType === 'video' ? (
                        <div className="text-center">
                            <Video size={40} className="mx-auto mb-2 opacity-30 text-emerald-500" />
                             <p className="text-sm">Ready to generate video.</p>
                        </div>
                     ) : tool.category === ToolCategory.PRIME_SUITE ? (
                        <div className="text-center">
                            <Zap size={40} className="mx-auto mb-2 text-gold-500" />
                             <p className="text-sm">Ready to generate with Prime Engine.</p>
                        </div>
                     ) : tool.id === 'smart-pdf-gen' ? (
                        <div className="text-center">
                             <FileDigit size={40} className="mx-auto mb-2 opacity-30" />
                             <p className="text-sm">Enter instructions to create a PDF Layout.</p>
                        </div>
                     ) : tool.outputType === 'code' ? (
                        <div className="text-center">
                            <Code size={40} className="mx-auto mb-2 opacity-30 text-emerald-500" />
                             <p className="text-sm">Ready to compile...</p>
                        </div>
                     ) : (
                        <p className="text-sm">Output will appear here.</p>
                     )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ToolRunner;
