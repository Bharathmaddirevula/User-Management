import os
import tempfile
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Request, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User as UserModel
from app.models.role import Role as RoleModel
from app.routers.auth import get_current_user
from app.services.openbharatocr_service import extract_aadhaar_details, extract_pan_details, calculate_name_similarity, compare_dobs


router = APIRouter(prefix="/api/ocr", tags=["OCR Verification"])

MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB
ALLOWED_CONTENT_TYPES = ["image/jpeg", "image/png", "image/jpg", "application/pdf"]

@router.post("/aadhar")
async def verify_aadhar(
    request: Request,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    try:
        # 1. Security Check: Only CEO/Admin can access
        current_role = db.query(RoleModel).filter(RoleModel.id == current_user.role_id).first()
        if not current_role or current_role.name not in ["CEO", "Admin"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Only CEO or Admin roles are permitted to perform OCR Verifications."
            )

        # 2. File Type Validation
        if file.content_type not in ALLOWED_CONTENT_TYPES:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Unsupported file type '{file.content_type}'. Only JPEG, PNG, and PDF documents are allowed."
            )

        # 3. File Size Validation (Max 5 MB) & In-Memory Reading
        try:
            content = await file.read()
            file_size = len(content)
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Failed to read the uploaded document: {str(e)}"
            )

        if file_size > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"File is too large ({file_size / (1024 * 1024):.2f} MB). Maximum size allowed is 5.00 MB."
            )

        # 4. Temporary File Writing & OCR Processing
        file_suffix = os.path.splitext(file.filename or "")[1] or ".jpg"
        temp_fd, temp_path = tempfile.mkstemp(suffix=file_suffix)
        
        try:
            with os.fdopen(temp_fd, 'wb') as temp_file:
                temp_file.write(content)
            
            # Execute the extraction service
            try:
                extracted_data = extract_aadhaar_details(temp_path, original_filename=file.filename)
            except ValueError as val_err:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=str(val_err)
                )
            
            return {
                "success": True,
                "filename": file.filename,
                "size_bytes": file_size,
                "data": extracted_data
            }
            
        finally:
            # 5. Security: Store uploaded files temporarily only - ensure deletion
            if os.path.exists(temp_path):
                try:
                    os.remove(temp_path)
                except Exception as cleanup_error:
                    # Log but do not block response if cleanup fails
                    print(f"Temporary file cleanup failed for {temp_path}: {cleanup_error}")
                    
    except Exception as main_e:
        import traceback
        tb = traceback.format_exc()
        print("OCR ROUTE EXCEPTION TRACEBACK:")
        print(tb)
        if isinstance(main_e, HTTPException):
            raise main_e
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"OCR route execution failure: {str(main_e)}\nTraceback:\n{tb}"
        )


@router.post("/compare")
async def compare_documents(
    request: Request,
    aadhar_file: UploadFile = File(...),
    pan_file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    try:
        # 1. Security Check: Only CEO/Admin can access
        current_role = db.query(RoleModel).filter(RoleModel.id == current_user.role_id).first()
        if not current_role or current_role.name not in ["CEO", "Admin"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Only CEO or Admin roles are permitted to perform OCR Verifications."
            )

        # 2. File Type & Size Validation
        for upload_file in [aadhar_file, pan_file]:
            if upload_file.content_type not in ALLOWED_CONTENT_TYPES:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Unsupported file type '{upload_file.content_type}' for {upload_file.filename}. Only JPEG, PNG, and PDF documents are allowed."
                )

        # 3. Read files into temp files
        aadhar_suffix = os.path.splitext(aadhar_file.filename or "")[1] or ".jpg"
        pan_suffix = os.path.splitext(pan_file.filename or "")[1] or ".jpg"
        
        aadhar_fd, aadhar_temp_path = tempfile.mkstemp(suffix=aadhar_suffix)
        pan_fd, pan_temp_path = tempfile.mkstemp(suffix=pan_suffix)
        
        aadhar_data = None
        pan_data = None
        
        try:
            # Read and write Aadhaar
            aadhar_content = await aadhar_file.read()
            if len(aadhar_content) > MAX_FILE_SIZE:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Aadhaar file is too large. Maximum allowed size is 5 MB."
                )
            with os.fdopen(aadhar_fd, 'wb') as temp_f:
                temp_f.write(aadhar_content)

            # Read and write PAN
            pan_content = await pan_file.read()
            if len(pan_content) > MAX_FILE_SIZE:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"PAN file is too large. Maximum allowed size is 5 MB."
                )
            with os.fdopen(pan_fd, 'wb') as temp_f:
                temp_f.write(pan_content)

            # Process Aadhaar OCR
            try:
                aadhar_data = extract_aadhaar_details(aadhar_temp_path, original_filename=aadhar_file.filename)
            except ValueError as val_err:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Aadhaar OCR processing failed: {str(val_err)}"
                )

            # Process PAN OCR
            try:
                pan_data = extract_pan_details(pan_temp_path, original_filename=pan_file.filename)
            except ValueError as val_err:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"PAN OCR processing failed: {str(val_err)}"
                )

            # 4. Compare Extracted Demographic Details
            aadhar_name = aadhar_data.get("name", "").strip()
            pan_name = pan_data.get("name", "").strip()
            
            aadhar_dob = aadhar_data.get("dob", "").strip()
            pan_dob = pan_data.get("dob", "").strip()
            
            # Fuzzy match name
            name_similarity = calculate_name_similarity(aadhar_name, pan_name)
            name_matched = name_similarity >= 0.8  # Threshold for fuzzy matching
            
            # DOB compare
            dob_matched = compare_dobs(aadhar_dob, pan_dob)
            
            overall_matched = name_matched and dob_matched

            return {
                "success": True,
                "aadhar_data": aadhar_data,
                "pan_data": pan_data,
                "comparison": {
                    "name_matched": name_matched,
                    "name_similarity": round(name_similarity * 100, 2),
                    "dob_matched": dob_matched,
                    "overall_matched": overall_matched
                }
            }

        finally:
            # Clean up temp files
            for temp_path in [aadhar_temp_path, pan_temp_path]:
                if os.path.exists(temp_path):
                    try:
                        os.remove(temp_path)
                    except Exception as cleanup_err:
                        print(f"Cleanup failed for {temp_path}: {cleanup_err}")

    except Exception as main_e:
        import traceback
        tb = traceback.format_exc()
        print("OCR COMPARE EXCEPTION TRACEBACK:")
        print(tb)
        if isinstance(main_e, HTTPException):
            raise main_e
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"OCR verification compare route failed: {str(main_e)}\nTraceback:\n{tb}"
        )

