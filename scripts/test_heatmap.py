import os
import sys
import cv2
import numpy as np
import torch
from predict import load_model, preprocess_image_for_visualization, generate_heatmap, predict

def test_heatmap_generation(image_path, model_path):
    """Test heatmap generation for a single image"""
    print(f"Testing heatmap generation for: {image_path}")
    
    # Load model
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"Using device: {device}")
    
    model = load_model(model_path)
    model = model.to(device)
    model.eval()
    
    # Preprocess image
    input_tensor, original_image = preprocess_image_for_visualization(image_path)
    input_tensor = input_tensor.to(device)
    
    # Test prediction first
    print("\n=== Testing Prediction ===")
    result = predict(image_path, model_path, output_heatmap=False)
    if 'error' in result:
        print(f"Error in prediction: {result['error']}")
        return False
    
    print("\nPrediction successful!")
    for pred in result['all_predictions']:
        print(f"{pred['class']}: {pred['confidence']:.2f}%")
    
    # Test heatmap generation
    print("\n=== Testing Heatmap Generation ===")
    # Use the correct path to the target layers in the ResNet model
    target_layers = [model.layer4[-1]]  # Remove .model since model is already the ResNet model
    
    # Get the predicted class index (skip 'Sehat' class)
    class_names = [
        'Sehat',
        'Penyakit Mosaik',
        'Penyakit Karat Daun',
        'Penyakit Luka Api',
        'Penyakit Lain'
    ]
    
    # Generate heatmap for each disease class
    for i, cls in enumerate(class_names):
        if cls != 'Sehat':
            print(f"\nGenerating heatmap for: {cls}")
            heatmap, grayscale_cam = generate_heatmap(
                model=model,
                input_tensor=input_tensor,
                original_image=original_image,
                target_layers=target_layers,
                target_class=i
            )
            
            if heatmap is not None:
                print(f"Heatmap shape: {heatmap.shape}, dtype: {heatmap.dtype}")
                print(f"Heatmap min: {heatmap.min()}, max: {heatmap.max()}")
                
                # Save heatmap
                output_dir = os.path.join(os.path.dirname(image_path), 'test_heatmaps')
                os.makedirs(output_dir, exist_ok=True)
                output_path = os.path.join(output_dir, f"heatmap_{cls.replace(' ', '_')}.png")
                
                # Convert to BGR for saving with OpenCV
                if len(heatmap.shape) == 3 and heatmap.shape[2] == 3:  # RGB image
                    heatmap_bgr = cv2.cvtColor(heatmap, cv2.COLOR_RGB2BGR)
                else:
                    heatmap_bgr = heatmap
                
                cv2.imwrite(output_path, heatmap_bgr)
                print(f"Saved heatmap to: {output_path}")
            else:
                print(f"Failed to generate heatmap for {cls}")
    
    return True

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: python test_heatmap.py <image_path> <model_path>")
        sys.exit(1)
    
    image_path = sys.argv[1]
    model_path = sys.argv[2]
    
    if not os.path.exists(image_path):
        print(f"Error: Image file not found: {image_path}")
        sys.exit(1)
    
    if not os.path.exists(model_path):
        print(f"Error: Model file not found: {model_path}")
        sys.exit(1)
    
    test_heatmap_generation(image_path, model_path)
