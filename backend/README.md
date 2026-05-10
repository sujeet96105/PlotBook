# PlotBook Backend

This is Python backend for the PlotBook application, providing image processing, PDF conversion, and OCR capabilities.

## Setup

### Prerequisites
- Python 3.11 (currently configured)
- Virtual environment

### Installation

1. Create and activate virtual environment:
```bash
python3.11 -m venv venv
# On Windows
venv\Scripts\activate
# On macOS/Linux
source venv/bin/activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

### Dependencies

The following packages are successfully installed:
- `flask==3.1.3` - Web framework for API
- `opencv-python==4.13.0.92` - Computer vision and image processing
- `opencv-contrib-python==4.10.0.84` - Additional OpenCV modules
- `pdf2image==1.17.0` - PDF to image conversion
- `pillow==12.2.0` - Image processing
- `numpy==2.3.5` - Numerical computing
- `paddleocr==3.5.0` - OCR text extraction
- `paddlepaddle==3.3.1` - Deep learning framework for OCR

### Python Version Setup

**✅ Successfully configured with Python 3.11.9**

This backend uses a portable Python 3.11.9 installation to ensure full compatibility with all required packages, including paddleocr and paddlepaddle which are not compatible with Python 3.14+.

## API Endpoints

### Health Check
- **GET** `/health`
- Returns the health status of the backend

### Image Processing
- **POST** `/process_image`
- Processes uploaded images for plot detection using OpenCV
- Form data: `image` (file)
- Returns detected plots with coordinates and dimensions

### PDF Processing
- **POST** `/process_pdf`
- Converts PDF pages to images
- Form data: `pdf` (file)
- Returns converted image as base64

### OCR Text Extraction
- **POST** `/ocr_text`
- Extracts text from images using PaddleOCR
- Form data: `image` (file)
- Returns extracted text with confidence scores and bounding boxes
- Supports English language text recognition

## Running the Server

Development mode:
```bash
python app.py
```

Production mode:
```bash
export PORT=5000
export DEBUG=False
python app.py
```

The server will run on `http://localhost:5000`

## Integration with React Native

The React Native app can communicate with this backend via HTTP requests. The frontend currently uses `react-native-fast-opencv` for client-side processing, but this backend provides server-side alternatives for heavier processing tasks.

## Environment Variables

- `PORT`: Server port (default: 5000)
- `DEBUG`: Enable debug mode (default: False)
