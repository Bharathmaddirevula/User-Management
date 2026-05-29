/**
 * Aadhaar OCR standalone page controller
 * Handles UI interactions, drag-and-drop events, preview files, and makes API calls to FastAPI.
 */
document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const dropzone = document.getElementById('dropzone');
    const fileInput = document.getElementById('file-input');
    const previewContainer = document.getElementById('preview-container');
    const previewImg = document.getElementById('preview-img');
    const previewPdf = document.getElementById('preview-pdf');
    const pdfName = document.getElementById('pdf-name');
    const pdfSize = document.getElementById('pdf-size');
    const fileNameEl = document.getElementById('file-name');
    const fileDetailsEl = document.getElementById('file-details');
    const verifyBtn = document.getElementById('verify-btn');
    const resetBtn = document.getElementById('reset-btn');
    
    const emptyState = document.getElementById('empty-state');
    const loadingContainer = document.getElementById('loading-container');
    const phaseText = document.getElementById('phase-text');
    const resultsContainer = document.getElementById('results-container');
    
    // Result fields
    const resName = document.getElementById('res-name');
    const resAadhaar = document.getElementById('res-aadhaar');
    const resDob = document.getElementById('res-dob');
    const resGender = document.getElementById('res-gender');
    const resAddress = document.getElementById('res-address');
    const sourceBadge = document.getElementById('source-badge');
    const copyAadhaarBtn = document.getElementById('copy-aadhaar-btn');
    
    const toast = document.getElementById('toast');

    let currentFile = null;

    // Toast triggers
    function showToast(message, isError = false) {
        toast.textContent = message;
        toast.className = 'toast';
        if (isError) {
            toast.classList.add('error');
        }
        toast.classList.add('show');
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 4000);
    }

    // Drag and Drop Listeners
    dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('dragover');
    });

    dropzone.addEventListener('dragleave', (e) => {
        e.preventDefault();
        dropzone.classList.remove('dragover');
    });

    dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('dragover');
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileSelect(e.dataTransfer.files[0]);
        }
    });

    // Browse Click
    dropzone.addEventListener('click', () => {
        fileInput.click();
    });

    fileInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
            handleFileSelect(e.target.files[0]);
        }
    });

    // File selection handler
    function handleFileSelect(file) {
        // Clear previous states
        emptyState.style.display = 'flex';
        resultsContainer.style.display = 'none';
        loadingContainer.style.display = 'none';

        // 1. Validate File type
        const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
        if (!allowedTypes.includes(file.type)) {
            showToast('Unsupported file type. Upload JPEG, PNG, or PDF.', true);
            return;
        }

        // 2. Validate File size (5 MB)
        const maxSizeBytes = 5 * 1024 * 1024;
        if (file.size > maxSizeBytes) {
            showToast('File exceeds 5 MB limit.', true);
            return;
        }

        currentFile = file;

        // 3. Render Previews
        dropzone.style.display = 'none';
        previewContainer.style.display = 'flex';
        resetBtn.style.display = 'block';

        fileNameEl.textContent = file.name;
        fileDetailsEl.textContent = `${(file.size / (1024 * 1024)).toFixed(2)} MB • ${file.type.split('/')[1].toUpperCase()}`;

        if (file.type.startsWith('image/')) {
            previewImg.style.display = 'block';
            previewPdf.style.display = 'none';
            const reader = new FileReader();
            reader.onload = (e) => {
                previewImg.src = e.target.result;
            };
            reader.readAsDataURL(file);
        } else {
            // PDF
            previewImg.style.display = 'none';
            previewPdf.style.display = 'block';
            pdfName.textContent = file.name;
            pdfSize.textContent = `${(file.size / 1024).toFixed(0)} KB`;
        }

        showToast('Document loaded successfully!');
    }

    // Reset interaction
    resetBtn.addEventListener('click', () => {
        currentFile = null;
        fileInput.value = '';
        dropzone.style.display = 'flex';
        previewContainer.style.display = 'none';
        resetBtn.style.display = 'none';
        
        emptyState.style.display = 'flex';
        resultsContainer.style.display = 'none';
        loadingContainer.style.display = 'none';
    });

    // Copy Aadhaar Widget
    copyAadhaarBtn.addEventListener('click', () => {
        const text = resAadhaar.textContent.replace(/\s+/g, '');
        navigator.clipboard.writeText(text).then(() => {
            showToast('Aadhaar number copied!');
        });
    });

    // Verification Request Handler
    verifyBtn.addEventListener('click', async () => {
        if (!currentFile) return;

        // Show spinner
        emptyState.style.display = 'none';
        resultsContainer.style.display = 'none';
        loadingContainer.style.display = 'flex';

        // Manage simulated scanning progression
        const phases = [
            "Uploading secure document...",
            "Initializing openbharatocr engine...",
            "Analyzing image layout...",
            "Extracting text details...",
            "Structuring JSON response..."
        ];
        
        let phaseIdx = 0;
        phaseText.textContent = phases[0];
        const timer = setInterval(() => {
            if (phaseIdx < phases.length - 1) {
                phaseIdx++;
                phaseText.textContent = phases[phaseIdx];
            }
        }, 1200);

        try {
            const formData = new FormData();
            formData.append('file', currentFile);

            // Fetch Token from localstorage (consistent with React app API clients)
            const token = localStorage.getItem('token');
            const headers = {};
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }

            const response = await fetch('http://localhost:8000/api/ocr/aadhar', {
                method: 'POST',
                headers: headers,
                body: formData
            });

            clearInterval(timer);

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.detail || 'Verification request failed');
            }

            const resData = await response.json();
            
            if (resData.success && resData.data) {
                const data = resData.data;
                
                // Populate fields
                resName.textContent = data.name || 'Not found';
                resAadhaar.textContent = data.aadhaar_number || 'Not found';
                resDob.textContent = data.dob || 'Not found';
                resGender.textContent = data.gender || 'Not found';
                resAddress.textContent = data.address || 'Address not visible on front side of document';
                sourceBadge.textContent = data.source || 'OpenBharatOCR Engine';

                // Display Results view
                loadingContainer.style.display = 'none';
                resultsContainer.style.display = 'flex';
                showToast('OCR extraction successful!');
            } else {
                throw new Error('Invalid response structure received');
            }

        } catch (error) {
            clearInterval(timer);
            console.error(error);
            loadingContainer.style.display = 'none';
            emptyState.style.display = 'flex';
            showToast(`Error: ${error.message}`, true);
        }
    });
});
