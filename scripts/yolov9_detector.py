import cv2
import torch
import numpy as np
from pathlib import Path
import json
from ultralytics import YOLO

class YOLOv9Detector:
    def __init__(self, weights_path, conf_thres=0.25, iou_thres=0.45):
        self.device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
        self.model = self.load_model(weights_path)
        self.conf_thres = conf_thres
        self.iou_thres = iou_thres
        self.classes = ['Sehat', 'Penyakit Mosaik', 'Penyakit Luka Api', 'Penyakit Karat Daun', 'Penyakit Kuning']
    
    def load_model(self, weights_path):
        model = YOLO(weights_path)
        return model
    
    def detect(self, image_path):
        # Read image
        img = cv2.imread(str(image_path))
        if img is None:
            raise ValueError(f"Could not read image at {image_path}")
        
        # Run inference with YOLOv9
        results = self.model.predict(
            source=img,
            conf=self.conf_thres,
            iou=self.iou_thres,
            device=self.device
        )
        
        # Process results
        if len(results) == 0 or len(results[0].boxes) == 0:
            return {
                'class': 'Tidak terdeteksi',
                'confidence': 0,
                'all_predictions': [{'class': 'Tidak terdeteksi', 'confidence': 0}]
            }
        
        # Get the first (best) result
        result = results[0]
        boxes = result.boxes
        
        # Get all predictions
        all_preds = []
        for box in boxes:
            cls = int(box.cls[0])
            conf = float(box.conf[0])
            class_name = self.classes[cls] if cls < len(self.classes) else f'Class {cls}'
            all_preds.append({
                'class': class_name,
                'confidence': conf
            })
        
        # Sort predictions by confidence
        all_preds.sort(key=lambda x: x['confidence'], reverse=True)
        
        # Get the best prediction
        best_pred = all_preds[0] if all_preds else {'class': 'Tidak terdeteksi', 'confidence': 0}
        
        # Get bbox from the best detection
        best_box = boxes[0].xyxy[0].cpu().numpy()  # [x1, y1, x2, y2]
        
        return {
            'class': best_pred['class'],
            'confidence': best_pred['confidence'],
            'all_predictions': all_preds,
            'bbox': {
                'x1': float(best_box[0]),
                'y1': float(best_box[1]),
                'x2': float(best_box[2]),
                'y2': float(best_box[3])
            }
        }

def main():
    import sys
    import json
    
    if len(sys.argv) < 2:
        print("Usage: python yolov9_detector.py <image_path> [--output_heatmap]")
        sys.exit(1)
    
    image_path = sys.argv[1]
    output_heatmap = '--output_heatmap' in sys.argv
    
    # Initialize detector
    weights_path = 'yolov9c.pt'  # Pastikan path ini benar
    detector = YOLOv9Detector(weights_path)
    
    # Run detection
    try:
        result = detector.detect(image_path)
        print(json.dumps({
            'status': 'success',
            'prediction': result
        }))
    except Exception as e:
        print(json.dumps({
            'status': 'error',
            'error': str(e)
        }))
        sys.exit(1)

if __name__ == "__main__":
    main()
