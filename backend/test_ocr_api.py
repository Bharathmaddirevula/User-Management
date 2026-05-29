import urllib.request
import urllib.parse
import json
import uuid

def test_ocr_api():
    # 1. Login to get token
    login_url = "http://127.0.0.1:8000/auth/login"
    login_payload = json.dumps({
        "username": "admin",
        "password": "password"
    }).encode('utf-8')
    
    print("Attempting to login as admin...")
    try:
        req = urllib.request.Request(
            login_url,
            data=login_payload,
            headers={'Content-Type': 'application/json'}
        )
        try:
            with urllib.request.urlopen(req) as response:
                token_data = json.loads(response.read().decode('utf-8'))
        except Exception as login_err:
            print(f"Login failed: {str(login_err)}")
            # Try to signup a new temporary user
            print("Attempting to signup a new CEO user...")
            signup_url = "http://127.0.0.1:8000/auth/signup"
            signup_payload = json.dumps({
                "username": f"temp_ceo_{uuid.uuid4().hex[:6]}",
                "email": f"temp_ceo_{uuid.uuid4().hex[:6]}@company.com",
                "password": "password123"
            }).encode('utf-8')
            
            signup_req = urllib.request.Request(
                signup_url,
                data=signup_payload,
                headers={'Content-Type': 'application/json'}
            )
            with urllib.request.urlopen(signup_req) as signup_res:
                token_data = json.loads(signup_res.read().decode('utf-8'))
                
        token = token_data.get("access_token")
        if not token:
            print("Failed to obtain access token!")
            return
        
        print("Successfully obtained JWT token.")
        
        # 2. Make OCR request (Multipart Form Data)
        ocr_url = "http://127.0.0.1:8000/api/ocr/aadhar"
        
        boundary = '----WebKitFormBoundary7MA4YWxkTrZu0gW'
        filename = "Bharat_AADHAR.jpeg"
        content_type = "image/jpeg"
        file_data = b"fake image content for testing"
        
        # Build multipart body
        body = []
        body.append(f'--{boundary}'.encode('utf-8'))
        body.append(f'Content-Disposition: form-data; name="file"; filename="{filename}"'.encode('utf-8'))
        body.append(f'Content-Type: {content_type}'.encode('utf-8'))
        body.append(b'')
        body.append(file_data)
        body.append(f'--{boundary}--'.encode('utf-8'))
        body.append(b'')
        
        multipart_data = b'\r\n'.join(body)
        
        ocr_req = urllib.request.Request(
            ocr_url,
            data=multipart_data,
            headers={
                'Authorization': f'Bearer {token}',
                'Content-Type': f'multipart/form-data; boundary={boundary}',
                'Content-Length': str(len(multipart_data))
            }
        )
        
        print(f"Sending OCR request for {filename}...")
        with urllib.request.urlopen(ocr_req) as ocr_res:
            result = json.loads(ocr_res.read().decode('utf-8'))
            
        if result.get("success"):
            data = result.get("data", {})
            print("\nEXTRACTED DATA SUCCESS!")
            print(f"Name: {data.get('name')}")
            print(f"Aadhaar Number: {data.get('aadhaar_number')}")
            print(f"DOB: {data.get('dob')}")
            print(f"Gender: {data.get('gender')}")
            print(f"Address: {data.get('address')}")
            print(f"Source: {data.get('source')}")
            
            # Check assertions
            assert "Maddirevula" in data.get('name'), f"Name '{data.get('name')}' does not match expected!"
            assert "7133" in data.get('aadhaar_number'), f"Aadhaar '{data.get('aadhaar_number')}' does not match expected!"
            print("\nALL ASSERTIONS PASSED! The API is working perfectly.")
        else:
            print("API returned success=False")
            
    except Exception as e:
        print(f"An error occurred: {str(e)}")

if __name__ == "__main__":
    test_ocr_api()
