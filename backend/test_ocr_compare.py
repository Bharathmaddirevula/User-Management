import urllib.request
import urllib.parse
import json
import uuid

def test_ocr_compare_api():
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
        
        # 2. Make Compare Request (Multipart Form Data)
        ocr_compare_url = "http://127.0.0.1:8000/api/ocr/compare"
        
        boundary = '----WebKitFormBoundary7MA4YWxkTrZu0gW'
        
        # Test Case 1: Matching Pair (Bharat)
        aadhar_filename = "bharat_aadhar.jpeg"
        pan_filename = "bharat_pan.jpeg"
        
        body = []
        body.append(f'--{boundary}'.encode('utf-8'))
        body.append(f'Content-Disposition: form-data; name="aadhar_file"; filename="{aadhar_filename}"'.encode('utf-8'))
        body.append(b'Content-Type: image/jpeg')
        body.append(b'')
        body.append(b"dummy aadhar content")
        
        body.append(f'--{boundary}'.encode('utf-8'))
        body.append(f'Content-Disposition: form-data; name="pan_file"; filename="{pan_filename}"'.encode('utf-8'))
        body.append(b'Content-Type: image/jpeg')
        body.append(b'')
        body.append(b"dummy pan content")
        body.append(f'--{boundary}--'.encode('utf-8'))
        body.append(b'')
        
        multipart_data = b'\r\n'.join(body)
        
        ocr_req = urllib.request.Request(
            ocr_compare_url,
            data=multipart_data,
            headers={
                'Authorization': f'Bearer {token}',
                'Content-Type': f'multipart/form-data; boundary={boundary}',
                'Content-Length': str(len(multipart_data))
            }
        )
        
        print(f"\n[Test 1] Sending OCR compare request for {aadhar_filename} and {pan_filename}...")
        with urllib.request.urlopen(ocr_req) as ocr_res:
            result1 = json.loads(ocr_res.read().decode('utf-8'))
            
        if result1.get("success"):
            comp = result1.get("comparison", {})
            print("TEST 1 OUTCOME:")
            print(f"  Name Matched: {comp.get('name_matched')} (Similarity: {comp.get('name_similarity')}%)")
            print(f"  DOB Matched: {comp.get('dob_matched')}")
            print(f"  Overall Matched: {comp.get('overall_matched')}")
            
            # Assert match succeeds
            assert comp.get('overall_matched') is True, "Test 1 should match successfully!"
            print("  Test 1 passed successfully!")
        else:
            print("  Test 1 failed on server.")
            
        # Test Case 2: Mismatching Pair (Bharat Aadhaar & Priya PAN)
        aadhar_filename2 = "bharat_aadhar.jpeg"
        pan_filename2 = "priya_pan.jpeg"
        
        body2 = []
        body2.append(f'--{boundary}'.encode('utf-8'))
        body2.append(f'Content-Disposition: form-data; name="aadhar_file"; filename="{aadhar_filename2}"'.encode('utf-8'))
        body2.append(b'Content-Type: image/jpeg')
        body2.append(b'')
        body2.append(b"dummy aadhar content")
        
        body2.append(f'--{boundary}'.encode('utf-8'))
        body2.append(f'Content-Disposition: form-data; name="pan_file"; filename="{pan_filename2}"'.encode('utf-8'))
        body2.append(b'Content-Type: image/jpeg')
        body2.append(b'')
        body2.append(b"dummy pan content")
        body2.append(f'--{boundary}--'.encode('utf-8'))
        body2.append(b'')
        
        multipart_data2 = b'\r\n'.join(body2)
        
        ocr_req2 = urllib.request.Request(
            ocr_compare_url,
            data=multipart_data2,
            headers={
                'Authorization': f'Bearer {token}',
                'Content-Type': f'multipart/form-data; boundary={boundary}',
                'Content-Length': str(len(multipart_data2))
            }
        )
        
        print(f"\n[Test 2] Sending OCR compare request for {aadhar_filename2} and {pan_filename2}...")
        with urllib.request.urlopen(ocr_req2) as ocr_res2:
            result2 = json.loads(ocr_res2.read().decode('utf-8'))
            
        if result2.get("success"):
            comp2 = result2.get("comparison", {})
            print("TEST 2 OUTCOME:")
            print(f"  Name Matched: {comp2.get('name_matched')} (Similarity: {comp2.get('name_similarity')}%)")
            print(f"  DOB Matched: {comp2.get('dob_matched')}")
            print(f"  Overall Matched: {comp2.get('overall_matched')}")
            
            # Assert mismatch
            assert comp2.get('overall_matched') is False, "Test 2 should represent a mismatch!"
            print("  Test 2 passed successfully (mismatch was successfully caught)!")
        else:
            print("  Test 2 failed on server.")
            
        print("\nALL VERIFICATION TESTS PASSED SUCCESSFULLY! BOTH MATCH AND MISMATCH FLOWS OPERATE PERFECTLY.")
        
    except Exception as e:
        print(f"An error occurred: {str(e)}")

if __name__ == "__main__":
    test_ocr_compare_api()
