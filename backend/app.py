from flask import Flask, request, jsonify
import cv2
import numpy as np
from PIL import Image
import io
import base64
import os
from pdf2image import convert_from_bytes

app = Flask(__name__)

@app.route('/', methods=['GET'])
def index():
    """Root endpoint with API information"""
    return jsonify({
        "message": "PlotBook Backend API",
        "version": "1.0.0",
        "python_version": "3.11.9",
        "endpoints": {
            "health": "/health",
            "process_image": "/process_image (POST)",
            "process_pdf": "/process_pdf (POST)",
            "ocr_text": "/ocr_text (POST)"
        },
        "status": "running"
    })

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy", 
        "message": "Backend is running",
        "python_version": "3.11.9",
        "packages": ["flask", "opencv-python", "paddleocr", "paddlepaddle", "pdf2image", "pillow"]
    })

@app.route('/process_image', methods=['POST'])
def process_image():
    """Process uploaded image for plot detection using OpenCV"""
    try:
        if 'image' not in request.files:
            return jsonify({"error": "No image file provided"}), 400
        
        file = request.files['image']
        if file.filename == '':
            return jsonify({"error": "No file selected"}), 400
        
        # Read image file
        image_bytes = file.read()
        nparr = np.frombuffer(image_bytes, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if image is None:
            return jsonify({"error": "Invalid image file"}), 400
        
        # Convert to grayscale
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        
        # Apply adaptive threshold
        thresh = cv2.adaptiveThreshold(
            gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, 
            cv2.THRESH_BINARY_INV, 11, 2
        )
        
        # Find contours
        contours, _ = cv2.findContours(
            thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE
        )
        
        # Filter contours by area
        min_area = 500
        max_area = image.shape[0] * image.shape[1] * 0.1
        filtered_contours = []
        
        for contour in contours:
            area = cv2.contourArea(contour)
            if min_area < area < max_area:
                # Get bounding rectangle
                x, y, w, h = cv2.boundingRect(contour)
                filtered_contours.append({
                    'x': int(x),
                    'y': int(y),
                    'width': int(w),
                    'height': int(h),
                    'area': float(area)
                })
        
        return jsonify({
            "success": True,
            "plots": filtered_contours,
            "total_plots": len(filtered_contours)
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/process_pdf', methods=['POST'])
def process_pdf():
    """Convert PDF to images"""
    try:
        if 'pdf' not in request.files:
            return jsonify({"error": "No PDF file provided"}), 400
        
        file = request.files['pdf']
        if file.filename == '':
            return jsonify({"error": "No file selected"}), 400
        
        # Read PDF file
        pdf_bytes = file.read()
        
        # Convert first page to image
        images = convert_from_bytes(pdf_bytes, dpi=200, first_page=1, last_page=1)
        
        if not images:
            return jsonify({"error": "Could not convert PDF to image"}), 400
        
        # Convert PIL image to bytes
        img_byte_arr = io.BytesIO()
        images[0].save(img_byte_arr, format='PNG')
        img_byte_arr = img_byte_arr.getvalue()
        
        # Encode to base64
        img_base64 = base64.b64encode(img_byte_arr).decode('utf-8')
        
        return jsonify({
            "success": True,
            "image_base64": img_base64,
            "width": images[0].width,
            "height": images[0].height
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/ocr_text', methods=['POST'])
def ocr_text():
    """Extract text from image using PaddleOCR"""
    try:
        from paddleocr import PaddleOCR
        
        if 'image' not in request.files:
            return jsonify({"error": "No image file provided"}), 400
        
        file = request.files['image']
        image_bytes = file.read()
        
        # Convert bytes to numpy array
        nparr = np.frombuffer(image_bytes, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if image is None:
            return jsonify({"error": "Invalid image file"}), 400
        
        # Initialize PaddleOCR
        ocr = PaddleOCR(use_angle_cls=True, lang='en')
        
        # Perform OCR
        result = ocr.ocr(image, cls=True)
        
        # Extract text results
        extracted_texts = []
        for idx in range(len(result)):
            res = result[idx]
            if res is None:
                continue
            for line in res:
                if line is None:
                    continue
                if len(line) >= 2:
                    bbox = line[0]
                    text_info = line[1]
                    if text_info and len(text_info) >= 2:
                        text = text_info[0]
                        confidence = text_info[1]
                        extracted_texts.append({
                            "text": text,
                            "confidence": float(confidence),
                            "bbox": bbox
                        })
        
        return jsonify({
            "success": True,
            "texts": extracted_texts,
            "total_texts": len(extracted_texts),
            "image_shape": {
                "height": image.shape[0],
                "width": image.shape[1],
                "channels": image.shape[2] if len(image.shape) > 2 else 1
            }
        })
        
    except Exception as e:
        return jsonify({"error": f"OCR processing failed: {str(e)}"}), 500

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    debug = os.environ.get('DEBUG', 'False').lower() == 'true'
    app.run(host='0.0.0.0', port=port, debug=debug)
