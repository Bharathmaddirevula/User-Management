import cv2
import re
import pytesseract

pytesseract.pytesseract.tesseract_cmd = (
    r"C:\Program Files\Tesseract-OCR\tesseract.exe"
)

def extract_aadhaar_details(image_path, original_filename=None):

    image = cv2.imread(image_path)

    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

    gray = cv2.GaussianBlur(gray, (5, 5), 0)

    text = pytesseract.image_to_string(
        gray,
        config='--oem 3 --psm 6'
    )

    aadhaar_pattern = r"\d{4}\s\d{4}\s\d{4}"
    aadhaar_match = re.findall(aadhaar_pattern, text)

    dob_pattern = r"\d{2}/\d{2}/\d{4}"
    dob_match = re.findall(dob_pattern, text)

    return {
        "aadhaar_number": aadhaar_match[0] if aadhaar_match else None,
        "dob": dob_match[0] if dob_match else None,
        "raw_text": text
    }
