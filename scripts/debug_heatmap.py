import os
import sys
import cv2
import torch
import numpy as np
from torchvision import transforms
from PIL import Image

# Add the parent directory to the path so we can import predict
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from scripts.predict import load_model, preprocess_image_for_visualization, generate_heatmap

def main():
    # Get the absolute path to the test image
    current_dir = os.path.dirname(os.path.abspath(__file__))
    image_path = os.path.join(current_dir, '..', 'data', 'tebu', 'Healthy', 'healthy (1).jpg')
    
    # If the image doesn't exist, try to find the first available image
    if not os.path.exists(image_path):
        # Look for any .jpg or .jpeg file in the Healthy directory
        healthy_dir = os.path.join(current_dir, '..', 'data', 'tebu', 'Healthy')
        if os.path.exists(healthy_dir):
            jpg_files = [f for f in os.listdir(healthy_dir) if f.lower().endswith(('.jpg', '.jpeg'))]
            if jpg_files:
                image_path = os.path.join(healthy_dir, jpg_files[0])
                print(f"Using image: {image_path}")
            else:
                print("No JPG/JPEG files found in the Healthy directory")
                sys.exit(1)
        else:
            print(f"Healthy directory not found at: {healthy_dir}")
            sys.exit(1)
    
    # Make sure the image exists
    if not os.path.exists(image_path):
        print(f"Error: Image not found at {image_path}")
        sys.exit(1)
    
    # Set device
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"Using device: {device}")
    
    # Load model
    model_path = os.path.join(os.path.dirname(__file__), 'tebu_disease_model.pth')
    print(f"Loading model from: {model_path}")
    print(f"Model exists: {os.path.exists(model_path)}")
    
    if not os.path.exists(model_path):
        print(f"Error: Model file not found at {model_path}")
        sys.exit(1)
    
    # Load the model
    model = load_model(model_path)
    model = model.to(device)
    
    # Print model architecture
    print("\nModel architecture:")
    print(model)
    
    # Preprocess the image
    print("\nPreprocessing image...")
    input_tensor, original_image = preprocess_image_for_visualization(image_path)
    input_tensor = input_tensor.to(device)
    
    print(f"Input tensor shape: {input_tensor.shape}, device: {input_tensor.device}, requires_grad: {input_tensor.requires_grad}")
    print(f"Original image shape: {original_image.shape}, dtype: {original_image.dtype}")
    
    # Set model to training mode for gradient computation
    model.train()
    
    # Enable gradients for all parameters
    for param in model.parameters():
        param.requires_grad = True
    
    # Get the target layers for Grad-CAM
    target_layers = [model.layer4[-1]]
    print(f"\nTarget layers: {target_layers}")
    
    # Test heatmap generation for each class
    class_names = ['Sehat', 'Penyakit Mosaik', 'Penyakit Luka Api', 'Penyakit Karat Daun', 'Penyakit Kuning']
    
    for i, class_name in enumerate(class_names):
        if class_name == 'Sehat':  # Skip healthy class
            continue
            
        print(f"\n{'='*50}")
        print(f"Generating heatmap for class: {class_name} (index: {i})")
        
        # Generate heatmap
        heatmap, grayscale_cam = generate_heatmap(
            model=model,
            input_tensor=input_tensor,
            original_image=original_image,
            target_layers=target_layers,
            target_class=i
        )
        
        if heatmap is not None and grayscale_cam is not None:
            # Save the heatmap
            output_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'debug_heatmaps')
            os.makedirs(output_dir, exist_ok=True)
            
            # Save heatmap
            heatmap_path = os.path.join(output_dir, f"heatmap_{class_name.replace(' ', '_')}.png")
            cv2.imwrite(heatmap_path, cv2.cvtColor(heatmap, cv2.COLOR_RGB2BGR))
            print(f"✅ Saved heatmap to: {heatmap_path}")
            
            # Save grayscale CAM
            grayscale_cam_path = os.path.join(output_dir, f"grayscale_cam_{class_name.replace(' ', '_')}.png")
            grayscale_cam_uint8 = (grayscale_cam * 255).astype(np.uint8)
            cv2.imwrite(grayscale_cam_path, grayscale_cam_uint8)
            print(f"✅ Saved grayscale CAM to: {grayscale_cam_path}")
        else:
            print(f"❌ Failed to generate heatmap for {class_name}")

if __name__ == "__main__":
    main()
