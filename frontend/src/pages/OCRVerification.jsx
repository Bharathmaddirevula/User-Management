import React, { useState, useRef } from 'react';
import { 
  Upload, FileText, CheckCircle, Copy, AlertCircle, RefreshCw, 
  Eye, EyeOff, ShieldAlert, Sparkles, MapPin, Calendar, 
  UserCheck, ShieldCheck, Check, X, Shield, ArrowRightLeft, FileCode
} from 'lucide-react';
import api from '../api';

const OCRVerification = () => {
  // Tab control state
  const [activeTab, setActiveTab] = useState('single'); // 'single' or 'compare'
  const [toast, setToast] = useState({ show: false, type: 'success', message: '' });

  // -------------------------------------------------------------
  // Tab 1: Single Aadhaar OCR States
  // -------------------------------------------------------------
  const [singleFile, setSingleFile] = useState(null);
  const [singlePreviewUrl, setSinglePreviewUrl] = useState(null);
  const [singleDragActive, setSingleDragActive] = useState(false);
  const [singleLoading, setSingleLoading] = useState(false);
  const [singleLoadingPhase, setSingleLoadingPhase] = useState("");
  const [singleResult, setSingleResult] = useState(null);
  const [singleError, setSingleError] = useState(null);
  const [singleShowMasked, setSingleShowMasked] = useState(true);
  const singleFileInputRef = useRef(null);

  // -------------------------------------------------------------
  // Tab 2: Dual Matcher (Aadhaar + PAN) States
  // -------------------------------------------------------------
  const [aadharFile, setAadharFile] = useState(null);
  const [aadharPreviewUrl, setAadharPreviewUrl] = useState(null);
  const [aadharDragActive, setAadharDragActive] = useState(false);
  const aadharInputRef = useRef(null);

  const [panFile, setPanFile] = useState(null);
  const [panPreviewUrl, setPanPreviewUrl] = useState(null);
  const [panDragActive, setPanDragActive] = useState(false);
  const panInputRef = useRef(null);

  const [compareLoading, setCompareLoading] = useState(false);
  const [compareLoadingPhase, setCompareLoadingPhase] = useState("");
  const [compareResult, setCompareResult] = useState(null);
  const [compareError, setCompareError] = useState(null);
  const [showAadharMasked, setShowAadharMasked] = useState(true);
  const [showPanMasked, setShowPanMasked] = useState(true);

  // -------------------------------------------------------------
  // Shared Toast Trigger
  // -------------------------------------------------------------
  const triggerToast = (type, message) => {
    setToast({ show: true, type, message });
    setTimeout(() => {
      setToast({ show: false, type: 'success', message: '' });
    }, 4000);
  };

  // -------------------------------------------------------------
  // Tab 1 handlers
  // -------------------------------------------------------------
  const handleSingleFileChange = (selectedFile) => {
    setSingleError(null);
    if (!selectedFile) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (!allowedTypes.includes(selectedFile.type)) {
      setSingleError("Invalid file type. Please upload a JPEG, PNG, or PDF file.");
      triggerToast('error', "Unsupported file format!");
      return;
    }

    const maxSize = 5 * 1024 * 1024;
    if (selectedFile.size > maxSize) {
      setSingleError("File is too large. Maximum size allowed is 5 MB.");
      triggerToast('error', "File exceeds 5 MB limit!");
      return;
    }

    setSingleFile(selectedFile);
    setSingleResult(null);

    if (selectedFile.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSinglePreviewUrl(reader.result);
      };
      reader.readAsDataURL(selectedFile);
    } else {
      setSinglePreviewUrl('pdf-placeholder');
    }
    triggerToast('success', "Aadhaar file loaded!");
  };

  const handleSingleProcessOCR = async () => {
    if (!singleFile) return;

    setSingleLoading(true);
    setSingleError(null);
    
    const phases = [
      "Uploading secure Aadhaar...",
      "Initializing openbharatocr engine...",
      "Running native Windows OCR...",
      "Structuring demographic JSON..."
    ];

    let phaseIndex = 0;
    setSingleLoadingPhase(phases[0]);
    const phaseInterval = setInterval(() => {
      if (phaseIndex < phases.length - 1) {
        phaseIndex++;
        setSingleLoadingPhase(phases[phaseIndex]);
      }
    }, 1000);

    try {
      const formData = new FormData();
      formData.append('file', singleFile);

      const response = await api.post('/api/ocr/aadhar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      clearInterval(phaseInterval);
      setSingleLoadingPhase("Done!");
      
      if (response.data && response.data.success) {
        setSingleResult(response.data.data);
        triggerToast('success', "Aadhaar OCR complete!");
      } else {
        throw new Error("OCR parsing failed on server.");
      }
    } catch (err) {
      clearInterval(phaseInterval);
      console.error(err);
      const errorMsg = err.response?.data?.detail || "An error occurred during Aadhaar OCR verification.";
      setSingleError(errorMsg);
      triggerToast('error', "Extraction failed!");
    } finally {
      setSingleLoading(false);
    }
  };

  const handleSingleReset = () => {
    setSingleFile(null);
    setSinglePreviewUrl(null);
    setSingleResult(null);
    setSingleError(null);
  };

  // -------------------------------------------------------------
  // Tab 2 handlers (Aadhaar & PAN Matcher)
  // -------------------------------------------------------------
  const handleAadharChange = (selectedFile) => {
    setCompareError(null);
    if (!selectedFile) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (!allowedTypes.includes(selectedFile.type)) {
      triggerToast('error', "Aadhaar: Unsupported format!");
      return;
    }
    if (selectedFile.size > 5 * 1024 * 1024) {
      triggerToast('error', "Aadhaar: Exceeds 5 MB limit!");
      return;
    }

    setAadharFile(selectedFile);
    setCompareResult(null);

    if (selectedFile.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => setAadharPreviewUrl(reader.result);
      reader.readAsDataURL(selectedFile);
    } else {
      setAadharPreviewUrl('pdf-placeholder');
    }
    triggerToast('success', "Aadhaar Card uploaded!");
  };

  const handlePanChange = (selectedFile) => {
    setCompareError(null);
    if (!selectedFile) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (!allowedTypes.includes(selectedFile.type)) {
      triggerToast('error', "PAN: Unsupported format!");
      return;
    }
    if (selectedFile.size > 5 * 1024 * 1024) {
      triggerToast('error', "PAN: Exceeds 5 MB limit!");
      return;
    }

    setPanFile(selectedFile);
    setCompareResult(null);

    if (selectedFile.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => setPanPreviewUrl(reader.result);
      reader.readAsDataURL(selectedFile);
    } else {
      setPanPreviewUrl('pdf-placeholder');
    }
    triggerToast('success', "PAN Card uploaded!");
  };

  const handleCompareReset = () => {
    setAadharFile(null);
    setAadharPreviewUrl(null);
    setPanFile(null);
    setPanPreviewUrl(null);
    setCompareResult(null);
    setCompareError(null);
  };

  const handleProcessCompare = async () => {
    if (!aadharFile || !panFile) return;

    setCompareLoading(true);
    setCompareError(null);

    const phases = [
      "Uploading both documents...",
      "Analyzing Aadhaar layout details...",
      "Analyzing PAN card layout details...",
      "Running native Windows OCR engines...",
      "Cross-matching demographics Name & DOB...",
      "Finalizing verification report..."
    ];

    let phaseIndex = 0;
    setCompareLoadingPhase(phases[0]);
    const phaseInterval = setInterval(() => {
      if (phaseIndex < phases.length - 1) {
        phaseIndex++;
        setCompareLoadingPhase(phases[phaseIndex]);
      }
    }, 1200);

    try {
      const formData = new FormData();
      formData.append('aadhar_file', aadharFile);
      formData.append('pan_file', panFile);

      const response = await api.post('/api/ocr/compare', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      clearInterval(phaseInterval);
      setCompareLoadingPhase("Complete!");

      if (response.data && response.data.success) {
        setCompareResult(response.data);
        triggerToast('success', "Cross-matching successful!");
      } else {
        throw new Error("Cross-document verification failed.");
      }
    } catch (err) {
      clearInterval(phaseInterval);
      console.error(err);
      const errorMsg = err.response?.data?.detail || "Verification failed. Check that both uploaded files are valid cards.";
      setCompareError(errorMsg);
      triggerToast('error', "Matching verification failed!");
    } finally {
      setCompareLoading(false);
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text.replace(/\s+/g, ''));
    triggerToast('success', "Copied successfully!");
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', paddingBottom: '4rem' }}>
      
      {/* Toast Notification */}
      {toast.show && (
        <div 
          className="animate-fade-in"
          style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            zIndex: 9999,
            backgroundColor: toast.type === 'success' ? 'var(--success-color)' : 'var(--danger-color)',
            color: 'white',
            padding: '1rem 1.5rem',
            borderRadius: '10px',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            fontWeight: '600'
          }}
        >
          {toast.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Hero Header */}
      <div className="page-header" style={{ marginBottom: '1.5rem' }}>
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '2rem', fontWeight: 800 }}>
            <Sparkles style={{ color: 'var(--primary-color)' }} /> Identity Verification Hub
          </h1>
          <p className="subtitle" style={{ color: 'var(--text-secondary)' }}>
            Perform secure local document scans, demographic extraction, and cross-matching to prevent identity fraud.
          </p>
        </div>
      </div>

      {/* Sleek Tab Switcher */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2.5rem' }}>
        <div style={{
          display: 'inline-flex',
          backgroundColor: 'var(--surface-color)',
          padding: '4px',
          borderRadius: '12px',
          border: '1px solid var(--border-color)',
          boxShadow: '0 4px 10px rgba(0, 0, 0, 0.05)'
        }}>
          <button 
            onClick={() => setActiveTab('single')}
            style={{
              padding: '0.6rem 1.5rem',
              borderRadius: '8px',
              fontWeight: '600',
              fontSize: '0.9rem',
              border: 'none',
              backgroundColor: activeTab === 'single' ? 'var(--primary-color)' : 'transparent',
              color: activeTab === 'single' ? 'white' : 'var(--text-secondary)',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            <FileText size={16} /> Single Aadhaar OCR
          </button>
          <button 
            onClick={() => setActiveTab('compare')}
            style={{
              padding: '0.6rem 1.5rem',
              borderRadius: '8px',
              fontWeight: '600',
              fontSize: '0.9rem',
              border: 'none',
              backgroundColor: activeTab === 'compare' ? 'var(--primary-color)' : 'transparent',
              color: activeTab === 'compare' ? 'white' : 'var(--text-secondary)',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            <ArrowRightLeft size={16} /> Dual-Document Matcher
          </button>
        </div>
      </div>

      {/* -------------------------------------------------------------
          Tab 1: Single Document View (Original Flow)
          ------------------------------------------------------------- */}
      {activeTab === 'single' && (
        <div className="grid grid-cols-2" style={{ gap: '2rem', alignItems: 'start' }}>
          {/* Upload card */}
          <div className="card animate-fade-in" style={{ padding: '2rem', minHeight: '460px', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-primary)' }}>1. Secure Aadhaar Upload</h3>
              {singleFile && (
                <button className="btn btn-secondary" onClick={handleSingleReset} style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <RefreshCw size={12} /> Reset
                </button>
              )}
            </div>

            {!singleFile ? (
              <div 
                onDragOver={(e) => { e.preventDefault(); setSingleDragActive(true); }}
                onDragLeave={() => setSingleDragActive(false)}
                onDrop={(e) => { e.preventDefault(); setSingleDragActive(false); if (e.dataTransfer.files?.[0]) handleSingleFileChange(e.dataTransfer.files[0]); }}
                onClick={() => singleFileInputRef.current.click()}
                style={{
                  flex: 1,
                  border: singleDragActive ? '2px dashed var(--primary-color)' : '2px dashed var(--border-color)',
                  backgroundColor: singleDragActive ? 'var(--surface-hover)' : 'var(--background-color)',
                  borderRadius: '12px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '3rem 2rem',
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
              >
                <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'var(--surface-color)', display: 'flex', alignItems: 'center', justify_content: 'center', display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '1rem', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                  <Upload size={26} style={{ color: 'var(--primary-color)' }} />
                </div>
                <h4 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Drag & Drop Aadhaar Card</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1rem' }}>JPEG, PNG images or PDF documents up to 5 MB</p>
                <button className="btn btn-primary" type="button" style={{ pointerEvents: 'none' }}>Browse Files</button>
                <input 
                  type="file" 
                  ref={singleFileInputRef} 
                  onChange={(e) => handleSingleFileChange(e.target.files?.[0])} 
                  style={{ display: 'none' }} 
                  accept=".jpg,.jpeg,.png,.pdf"
                />
              </div>
            ) : (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ position: 'relative', flex: 1, borderRadius: '12px', backgroundColor: 'var(--background-color)', border: '1px solid var(--border-color)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '260px', maxHeight: '310px' }}>
                  {singlePreviewUrl === 'pdf-placeholder' ? (
                    <div style={{ textAlign: 'center', padding: '2rem' }}>
                      <FileText size={64} style={{ color: 'var(--primary-color)', marginBottom: '1rem' }} />
                      <p style={{ fontWeight: 600 }}>{singleFile.name}</p>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>PDF ({(singleFile.size / 1024).toFixed(0)} KB)</p>
                    </div>
                  ) : (
                    <img src={singlePreviewUrl} alt="Aadhaar Preview" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                  )}
                  <div style={{ position: 'absolute', top: '12px', left: '12px', backgroundColor: 'rgba(30, 41, 59, 0.8)', backdropFilter: 'blur(4px)', color: 'white', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <UserCheck size={12} /> Aadhaar Preview
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ maxWidth: '65%' }}>
                    <h5 style={{ fontWeight: 600, fontSize: '0.9rem' }} className="truncate">{singleFile.name}</h5>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{(singleFile.size / (1024*1024)).toFixed(2)} MB • {singleFile.type.split('/')[1].toUpperCase()}</p>
                  </div>
                  {!singleResult && !singleLoading && (
                    <button onClick={handleSingleProcessOCR} className="btn btn-primary" style={{ boxShadow: '0 4px 6px rgba(99, 102, 241, 0.2)' }}>
                      Start Verification
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Results card */}
          <div className="card animate-fade-in" style={{ padding: '2rem', minHeight: '460px', display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>2. Extraction Result</h3>

            {!singleLoading && !singleResult && !singleError && (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', border: '1px dashed var(--border-color)', borderRadius: '12px', padding: '2rem', textAlign: 'center', backgroundColor: 'var(--background-color)' }}>
                <ShieldAlert size={48} style={{ color: 'var(--text-secondary)', marginBottom: '1rem', opacity: 0.6 }} />
                <h4 style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Awaiting Scan</h4>
                <p style={{ fontSize: '0.85rem', maxWidth: '280px' }}>Upload an Aadhaar card on the left and click start verification to view demographic text details.</p>
              </div>
            )}

            {singleLoading && (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
                <div className="loader" style={{ width: '48px', height: '48px', marginBottom: '1.5rem' }} />
                <h4 style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Running OCR Pipeline</h4>
                <p style={{ color: 'var(--primary-color)', fontWeight: '500', fontSize: '0.9rem' }} className="animate-pulse">{singleLoadingPhase}</p>
              </div>
            )}

            {singleError && !singleLoading && (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', border: '1px solid rgba(239, 68, 68, 0.2)', backgroundColor: 'rgba(239, 68, 68, 0.04)', borderRadius: '12px', color: 'var(--danger-color)', textAlign: 'center' }}>
                <AlertCircle size={44} style={{ marginBottom: '1rem' }} />
                <h4 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Scan Failed</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', maxWidth: '320px' }}>{singleError}</p>
                <button className="btn btn-primary" onClick={handleSingleProcessOCR} style={{ marginTop: '1.5rem', backgroundColor: 'var(--danger-color)' }}>Retry Scan</button>
              </div>
            )}

            {singleResult && !singleLoading && (
              <div className="animate-fade-in" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.85rem', backgroundColor: 'rgba(16, 185, 129, 0.08)', borderRadius: '8px', border: '1px solid rgba(16, 185, 129, 0.15)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <CheckCircle size={18} style={{ color: 'var(--success-color)' }} />
                    <span style={{ fontWeight: 600, color: 'var(--success-color)', fontSize: '0.9rem' }}>Scanned Successfully</span>
                  </div>
                  <span style={{ fontSize: '0.7rem', padding: '0.15rem 0.5rem', backgroundColor: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary-color)', borderRadius: '4px', fontWeight: 600 }}>
                    {singleResult.source}
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.6rem' }}>
                    <div style={{ color: 'var(--text-secondary)', width: '30%', fontWeight: 500, fontSize: '0.85rem' }}>Full Name</div>
                    <div style={{ color: 'var(--text-primary)', fontWeight: 600, width: '70%', fontSize: '0.9rem' }}>{singleResult.name || 'Not found'}</div>
                  </div>

                  <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.6rem', alignItems: 'center' }}>
                    <div style={{ color: 'var(--text-secondary)', width: '30%', fontWeight: 500, fontSize: '0.85rem' }}>Aadhaar Number</div>
                    <div style={{ width: '70%', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <span style={{ fontFamily: 'monospace', fontSize: '1.05rem', fontWeight: 700, letterSpacing: '0.05em', color: 'var(--text-primary)' }}>
                        {singleResult.aadhaar_number ? (
                          singleShowMasked ? `XXXX XXXX ${singleResult.aadhaar_number.slice(-4)}` : singleResult.aadhaar_number
                        ) : 'Not found'}
                      </span>
                      {singleResult.aadhaar_number && (
                        <div style={{ display: 'flex', gap: '0.2rem' }}>
                          <button className="btn btn-secondary" onClick={() => setSingleShowMasked(!singleShowMasked)} style={{ padding: '0.2rem', border: 'none' }}>
                            {singleShowMasked ? <Eye size={14} /> : <EyeOff size={14} />}
                          </button>
                          <button className="btn btn-secondary" onClick={() => handleCopy(singleResult.aadhaar_number)} style={{ padding: '0.2rem', border: 'none' }}>
                            <Copy size={14} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.6rem' }}>
                    <div style={{ color: 'var(--text-secondary)', width: '30%', fontWeight: 500, fontSize: '0.85rem' }}>Date of Birth</div>
                    <div style={{ color: 'var(--text-primary)', fontWeight: 600, width: '70%', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Calendar size={14} style={{ color: 'var(--text-secondary)' }} />
                      {singleResult.dob || 'Not found'}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.6rem' }}>
                    <div style={{ color: 'var(--text-secondary)', width: '30%', fontWeight: 500, fontSize: '0.85rem' }}>Gender</div>
                    <div style={{ color: 'var(--text-primary)', fontWeight: 600, width: '70%', fontSize: '0.9rem' }}>{singleResult.gender || 'Not found'}</div>
                  </div>

                  <div style={{ display: 'flex', gap: '1rem', paddingBottom: '0.4rem' }}>
                    <div style={{ color: 'var(--text-secondary)', width: '30%', fontWeight: 500, fontSize: '0.85rem' }}>Address</div>
                    <div style={{ color: 'var(--text-primary)', width: '70%', display: 'flex', alignItems: 'flex-start', gap: '0.4rem', fontSize: '0.85rem', lineHeight: '1.4' }}>
                      <MapPin size={14} style={{ color: 'var(--danger-color)', marginTop: '0.15rem', flexShrink: 0 }} />
                      <span>{singleResult.address || 'Address not visible on front side of document'}</span>
                    </div>
                  </div>
                </div>

                <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: 'auto', display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.6rem 0.85rem', backgroundColor: 'var(--background-color)', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                  <Shield size={12} style={{ color: 'var(--text-secondary)', flexShrink: 0 }} />
                  <span>Processed in-memory. Cache buffers securely wiped.</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* -------------------------------------------------------------
          Tab 2: Dual Document Matcher View
          ------------------------------------------------------------- */}
      {activeTab === 'compare' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Symmetrical upload fields */}
          <div className="grid grid-cols-2" style={{ gap: '2rem' }}>
            
            {/* Aadhaar card uploader */}
            <div className="card animate-fade-in" style={{ padding: '2rem', minHeight: '380px', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <FileText size={18} style={{ color: 'var(--primary-color)' }} /> Aadhaar Document
                </h3>
                {aadharFile && (
                  <button className="btn btn-secondary" onClick={() => { setAadharFile(null); setAadharPreviewUrl(null); setCompareResult(null); }} style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}>Clear</button>
                )}
              </div>

              {!aadharFile ? (
                <div 
                  onDragOver={(e) => { e.preventDefault(); setAadharDragActive(true); }}
                  onDragLeave={() => setAadharDragActive(false)}
                  onDrop={(e) => { e.preventDefault(); setAadharDragActive(false); if (e.dataTransfer.files?.[0]) handleAadharChange(e.dataTransfer.files[0]); }}
                  onClick={() => aadharInputRef.current.click()}
                  style={{
                    flex: 1,
                    border: aadharDragActive ? '2px dashed var(--primary-color)' : '2px dashed var(--border-color)',
                    backgroundColor: aadharDragActive ? 'var(--surface-hover)' : 'var(--background-color)',
                    borderRadius: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '2rem',
                    textAlign: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.25s ease'
                  }}
                >
                  <Upload size={24} style={{ color: 'var(--primary-color)', marginBottom: '0.5rem' }} />
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 600 }}>Drag Aadhaar Card Here</h4>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '0.25rem' }}>JPEG, PNG, PDF • Max 5 MB</p>
                  <input type="file" ref={aadharInputRef} onChange={(e) => handleAadharChange(e.target.files?.[0])} style={{ display: 'none' }} accept=".jpg,.jpeg,.png,.pdf" />
                </div>
              ) : (
                <div style={{ flex: 1, position: 'relative', borderRadius: '10px', backgroundColor: 'var(--background-color)', border: '1px solid var(--border-color)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '220px' }}>
                  {aadharPreviewUrl === 'pdf-placeholder' ? (
                    <div style={{ textAlign: 'center', padding: '1rem' }}>
                      <FileText size={48} style={{ color: 'var(--primary-color)', marginBottom: '0.5rem' }} />
                      <p style={{ fontSize: '0.85rem', fontWeight: 600 }} className="truncate">{aadharFile.name}</p>
                    </div>
                  ) : (
                    <img src={aadharPreviewUrl} alt="Aadhaar Preview" style={{ maxWidth: '100%', maxHeight: '200px', objectFit: 'contain' }} />
                  )}
                  <div style={{ position: 'absolute', bottom: '10px', right: '10px', fontSize: '0.75rem', backgroundColor: 'rgba(0,0,0,0.6)', color: 'white', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
                    {(aadharFile.size / (1024*1024)).toFixed(2)} MB
                  </div>
                </div>
              )}
            </div>

            {/* PAN card uploader */}
            <div className="card animate-fade-in" style={{ padding: '2rem', minHeight: '380px', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <FileCode size={18} style={{ color: 'var(--primary-color)' }} /> PAN Card Document
                </h3>
                {panFile && (
                  <button className="btn btn-secondary" onClick={() => { setPanFile(null); setPanPreviewUrl(null); setCompareResult(null); }} style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}>Clear</button>
                )}
              </div>

              {!panFile ? (
                <div 
                  onDragOver={(e) => { e.preventDefault(); setPanDragActive(true); }}
                  onDragLeave={() => setPanDragActive(false)}
                  onDrop={(e) => { e.preventDefault(); setPanDragActive(false); if (e.dataTransfer.files?.[0]) handlePanChange(e.dataTransfer.files[0]); }}
                  onClick={() => panInputRef.current.click()}
                  style={{
                    flex: 1,
                    border: panDragActive ? '2px dashed var(--primary-color)' : '2px dashed var(--border-color)',
                    backgroundColor: panDragActive ? 'var(--surface-hover)' : 'var(--background-color)',
                    borderRadius: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '2rem',
                    textAlign: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.25s ease'
                  }}
                >
                  <Upload size={24} style={{ color: 'var(--primary-color)', marginBottom: '0.5rem' }} />
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 600 }}>Drag PAN Card Here</h4>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '0.25rem' }}>JPEG, PNG, PDF • Max 5 MB</p>
                  <input type="file" ref={panInputRef} onChange={(e) => handlePanChange(e.target.files?.[0])} style={{ display: 'none' }} accept=".jpg,.jpeg,.png,.pdf" />
                </div>
              ) : (
                <div style={{ flex: 1, position: 'relative', borderRadius: '10px', backgroundColor: 'var(--background-color)', border: '1px solid var(--border-color)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '220px' }}>
                  {panPreviewUrl === 'pdf-placeholder' ? (
                    <div style={{ textAlign: 'center', padding: '1rem' }}>
                      <FileText size={48} style={{ color: 'var(--primary-color)', marginBottom: '0.5rem' }} />
                      <p style={{ fontSize: '0.85rem', fontWeight: 600 }} className="truncate">{panFile.name}</p>
                    </div>
                  ) : (
                    <img src={panPreviewUrl} alt="PAN Preview" style={{ maxWidth: '100%', maxHeight: '200px', objectFit: 'contain' }} />
                  )}
                  <div style={{ position: 'absolute', bottom: '10px', right: '10px', fontSize: '0.75rem', backgroundColor: 'rgba(0,0,0,0.6)', color: 'white', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
                    {(panFile.size / (1024*1024)).toFixed(2)} MB
                  </div>
                </div>
              )}
            </div>

          </div>

          {/* Verification trigger row */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', alignItems: 'center' }}>
            {aadharFile && panFile && !compareLoading && !compareResult && (
              <button 
                onClick={handleProcessCompare} 
                className="btn btn-primary animate-pulse"
                style={{
                  padding: '0.8rem 2.5rem',
                  fontSize: '1.05rem',
                  fontWeight: '700',
                  borderRadius: '10px',
                  boxShadow: '0 8px 20px rgba(99, 102, 241, 0.35)',
                  transform: 'scale(1.02)'
                }}
              >
                🚀 Compare & Verify Demographic Match
              </button>
            )}
            {(aadharFile || panFile || compareResult) && (
              <button className="btn btn-secondary" onClick={handleCompareReset} style={{ padding: '0.6rem 1.5rem', borderRadius: '8px' }}>
                Reset Fields
              </button>
            )}
          </div>

          {/* Loading comparative state */}
          {compareLoading && (
            <div className="card animate-fade-in" style={{ padding: '3rem 2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '300px' }}>
              <div 
                style={{
                  position: 'relative',
                  width: '90px',
                  height: '90px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '2rem'
                }}
              >
                <div style={{ position: 'absolute', width: '100%', height: '100%', borderRadius: '50%', border: '4px solid var(--primary-color)', opacity: 0.15, animation: 'spin 3s linear infinite' }} />
                <div className="loader" style={{ width: '56px', height: '56px' }} />
              </div>
              <h3 style={{ fontWeight: 700, fontSize: '1.25rem', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Identity Profile Alignment In Progress</h3>
              <p style={{ color: 'var(--primary-color)', fontWeight: '600', fontSize: '1rem' }} className="animate-pulse">
                {compareLoadingPhase}
              </p>
            </div>
          )}

          {/* Error comparison state */}
          {compareError && !compareLoading && (
            <div className="card animate-fade-in" style={{ padding: '3rem 2rem', border: '1px solid rgba(239, 68, 68, 0.2)', backgroundColor: 'rgba(239, 68, 68, 0.04)', borderRadius: '12px', color: 'var(--danger-color)', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <AlertCircle size={56} style={{ marginBottom: '1.25rem' }} />
              <h3 style={{ fontWeight: 700, fontSize: '1.25rem', marginBottom: '0.5rem' }}>Demographic Matching Error</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '400px' }}>{compareError}</p>
              <button className="btn btn-primary" onClick={handleProcessCompare} style={{ marginTop: '1.5rem', backgroundColor: 'var(--danger-color)' }}>
                Retry Document Match
              </button>
            </div>
          )}

          {/* Stunning comparative dashboard result */}
          {compareResult && !compareLoading && (
            <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
              
              {/* Comparative match banner */}
              {compareResult.comparison.overall_matched ? (
                /* Success banner */
                <div 
                  className="animate-fade-in"
                  style={{
                    backgroundColor: 'rgba(16, 185, 129, 0.06)',
                    border: '2px solid rgba(16, 185, 129, 0.3)',
                    borderRadius: '16px',
                    padding: '2rem',
                    textAlign: 'center',
                    boxShadow: '0 10px 30px rgba(16, 185, 129, 0.05)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.75rem'
                  }}
                >
                  <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'var(--success-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', boxShadow: '0 8px 20px rgba(16, 185, 129, 0.3)' }}>
                    <ShieldCheck size={36} />
                  </div>
                  <h2 style={{ color: 'var(--success-color)', fontWeight: 800, fontSize: '1.6rem', marginTop: '0.5rem', letterSpacing: '0.02em' }}>IDENTITY VERIFIED & MATCHED</h2>
                  <p style={{ color: 'var(--text-secondary)', maxWidth: '550px', fontSize: '0.95rem', lineHeight: '1.5' }}>
                    Excellent! The demographic data points from both document cards are aligned. The extracted Name represents a <strong>{compareResult.comparison.name_similarity}%</strong> structural match and the Dates of Birth are compliant.
                  </p>
                </div>
              ) : (
                /* Mismatch banner */
                <div 
                  className="animate-fade-in"
                  style={{
                    backgroundColor: 'rgba(239, 68, 68, 0.05)',
                    border: '2px solid rgba(239, 68, 68, 0.25)',
                    borderRadius: '16px',
                    padding: '2rem',
                    textAlign: 'center',
                    boxShadow: '0 10px 30px rgba(239, 68, 68, 0.05)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.75rem'
                  }}
                >
                  <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'var(--danger-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', boxShadow: '0 8px 20px rgba(239, 68, 68, 0.3)' }}>
                    <ShieldAlert size={36} />
                  </div>
                  <h2 style={{ color: 'var(--danger-color)', fontWeight: 800, fontSize: '1.6rem', marginTop: '0.5rem', letterSpacing: '0.02em' }}>VERIFICATION MISMATCH DETECTED</h2>
                  <p style={{ color: 'var(--text-secondary)', maxWidth: '550px', fontSize: '0.95rem', lineHeight: '1.5' }}>
                    Caution! Demographic profile discrepancy detected between the uploaded Aadhaar and PAN documents. Please inspect the highlighted matching metrics below.
                  </p>
                </div>
              )}

              {/* Grid with side-by-side extractions and comparison checklist */}
              <div className="grid grid-cols-3" style={{ gap: '2rem', alignItems: 'stretch' }}>
                
                {/* Aadhaar card details */}
                <div className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', border: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h4 style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-primary)' }}>Aadhaar Profile</h4>
                    <span style={{ fontSize: '0.7rem', padding: '0.15rem 0.4rem', backgroundColor: 'rgba(99,102,241,0.1)', color: 'var(--primary-color)', borderRadius: '4px', fontWeight: 600 }}>{compareResult.aadhar_data.source}</span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', flex: 1 }}>
                    <div>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '0.25rem' }}>Extracted Name</div>
                      <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)' }}>{compareResult.aadhar_data.name || 'Not found'}</div>
                    </div>

                    <div>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '0.25rem' }}>Date of Birth</div>
                      <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <Calendar size={14} style={{ color: 'var(--text-secondary)' }} />
                        {compareResult.aadhar_data.dob || 'Not found'}
                      </div>
                    </div>

                    <div>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '0.25rem' }}>Aadhaar Number</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '1rem' }}>
                          {compareResult.aadhar_data.aadhaar_number ? (
                            showAadharMasked ? `XXXX XXXX ${compareResult.aadhar_data.aadhaar_number.slice(-4)}` : compareResult.aadhar_data.aadhaar_number
                          ) : 'Not found'}
                        </span>
                        {compareResult.aadhar_data.aadhaar_number && (
                          <div style={{ display: 'flex', gap: '0.15rem' }}>
                            <button className="btn btn-secondary" onClick={() => setShowAadharMasked(!showAadharMasked)} style={{ padding: '0.15rem', border: 'none' }}><Eye size={12} /></button>
                            <button className="btn btn-secondary" onClick={() => handleCopy(compareResult.aadhar_data.aadhaar_number)} style={{ padding: '0.15rem', border: 'none' }}><Copy size={12} /></button>
                          </div>
                        )}
                      </div>
                    </div>

                    <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '0.25rem' }}>Gender / Address</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-primary)', lineHeight: 1.4 }}>
                        {compareResult.aadhar_data.gender} • <span style={{ color: 'var(--text-secondary)' }}>{compareResult.aadhar_data.address || 'Address on back'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Comparison center checklist */}
                <div className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', border: '1px solid var(--border-color)', backgroundColor: 'var(--background-color)', justifyContent: 'center' }}>
                  <h4 style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--text-primary)', textAlign: 'center', marginBottom: '2rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>Verification Metrics</h4>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
                    
                    {/* Name Comparison Row */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', textAlign: 'center' }}>
                      <div style={{ fontWeight: 600, fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Name Matching Alignment</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {compareResult.comparison.name_matched ? (
                          <div style={{ display: 'inline-flex', padding: '0.25rem 0.75rem', borderRadius: '9999px', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--success-color)', fontWeight: 700, fontSize: '0.8rem', alignItems: 'center', gap: '0.25rem' }}>
                            <Check size={12} /> {compareResult.comparison.name_similarity}% Match
                          </div>
                        ) : (
                          <div style={{ display: 'inline-flex', padding: '0.25rem 0.75rem', borderRadius: '9999px', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger-color)', fontWeight: 700, fontSize: '0.8rem', alignItems: 'center', gap: '0.25rem' }}>
                            <X size={12} /> {compareResult.comparison.name_similarity}% Discrepancy
                          </div>
                        )}
                      </div>
                    </div>

                    {/* DOB Comparison Row */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', textAlign: 'center' }}>
                      <div style={{ fontWeight: 600, fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Date of Birth Alignment</div>
                      <div>
                        {compareResult.comparison.dob_matched ? (
                          <div style={{ display: 'inline-flex', padding: '0.25rem 0.75rem', borderRadius: '9999px', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--success-color)', fontWeight: 700, fontSize: '0.8rem', alignItems: 'center', gap: '0.25rem' }}>
                            <Check size={12} /> Compliant
                          </div>
                        ) : (
                          <div style={{ display: 'inline-flex', padding: '0.25rem 0.75rem', borderRadius: '9999px', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger-color)', fontWeight: 700, fontSize: '0.8rem', alignItems: 'center', gap: '0.25rem' }}>
                            <X size={12} /> Non-Compliant
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Overall verification shield badge */}
                    <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1rem' }}>
                      <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        padding: '0.75rem 1rem',
                        borderRadius: '8px',
                        border: '1px dashed var(--border-color)',
                        backgroundColor: 'var(--surface-color)',
                        maxWidth: '85%'
                      }}>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase' }}>Overall Outcome</div>
                        <div style={{ fontSize: '1rem', fontWeight: 800, marginTop: '0.25rem', color: compareResult.comparison.overall_matched ? 'var(--success-color)' : 'var(--danger-color)' }}>
                          {compareResult.comparison.overall_matched ? "PASSED VERIFICATION" : "FAILED VERIFICATION"}
                        </div>
                      </div>
                    </div>

                  </div>
                </div>

                {/* PAN card details */}
                <div className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', border: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h4 style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-primary)' }}>PAN Profile</h4>
                    <span style={{ fontSize: '0.7rem', padding: '0.15rem 0.4rem', backgroundColor: 'rgba(99,102,241,0.1)', color: 'var(--primary-color)', borderRadius: '4px', fontWeight: 600 }}>{compareResult.pan_data.source}</span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', flex: 1 }}>
                    <div>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '0.25rem' }}>Extracted Name</div>
                      <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)' }}>{compareResult.pan_data.name || 'Not found'}</div>
                    </div>

                    <div>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '0.25rem' }}>Date of Birth</div>
                      <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <Calendar size={14} style={{ color: 'var(--text-secondary)' }} />
                        {compareResult.pan_data.dob || 'Not found'}
                      </div>
                    </div>

                    <div>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '0.25rem' }}>PAN Number</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '1rem', textTransform: 'uppercase' }}>
                          {compareResult.pan_data.pan_number ? (
                            showPanMasked ? `XXXXX ${compareResult.pan_data.pan_number.slice(-4)}` : compareResult.pan_data.pan_number
                          ) : 'Not found'}
                        </span>
                        {compareResult.pan_data.pan_number && (
                          <div style={{ display: 'flex', gap: '0.15rem' }}>
                            <button className="btn btn-secondary" onClick={() => setShowPanMasked(!showPanMasked)} style={{ padding: '0.15rem', border: 'none' }}><Eye size={12} /></button>
                            <button className="btn btn-secondary" onClick={() => handleCopy(compareResult.pan_data.pan_number)} style={{ padding: '0.15rem', border: 'none' }}><Copy size={12} /></button>
                          </div>
                        )}
                      </div>
                    </div>

                    <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '0.25rem' }}>Father's Name</div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-primary)', fontWeight: 500 }}>
                        {compareResult.pan_data.father_name || <em style={{ color: 'var(--text-secondary)' }}>Not found on front card</em>}
                      </div>
                    </div>
                  </div>
                </div>

              </div>

              {/* GDPR and security notice */}
              <div 
                style={{
                  fontSize: '0.75rem',
                  color: 'var(--text-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '1rem',
                  backgroundColor: 'var(--surface-color)',
                  borderRadius: '10px',
                  border: '1px solid var(--border-color)',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.02)'
                }}
              >
                <ShieldAlert size={16} style={{ color: 'var(--text-secondary)', flexShrink: 0 }} />
                <span><strong>GDPR Compliant Audit Notice:</strong> Both Aadhaar and PAN documents were analyzed purely in secure server memory pools. The temporary file buffers and image streams were immediately shredded post-OCR compilation and comparisons. No permanent records of these documents or their extraction results were written to the relational database tables.</span>
              </div>

            </div>
          )}

        </div>
      )}

    </div>
  );
};

export default OCRVerification;
