import sys
import os
import json
import numpy as np
import cv2
import torch
import torch.nn as nn
import torch.nn.functional as F
from torchvision import transforms, models
from PIL import Image

# Fix console encoding on Windows
if sys.platform.startswith('win'):
    import io
    import sys
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')

# Import Grad-CAM with error handling
try:
    from pytorch_grad_cam import GradCAM
    from pytorch_grad_cam.utils.image import show_cam_on_image
    # Use ClassifierOutputTarget instead of ClassCategoryOutputTarget for older versions
    from pytorch_grad_cam.utils.model_targets import ClassifierOutputTarget
except ImportError as e:
    print("Warning: pytorch_grad_cam not installed. Heatmap generation will be disabled.")
    print(f"Import error details: {str(e)}")
    GradCAM = None
    show_cam_on_image = None

# Hook untuk mendapatkan feature maps terakhir
class FeatureExtractor:
    def __init__(self, model, target_layers):
        self.model = model
        self.target_layers = target_layers
        self.outputs = []
        
    def __call__(self, module, module_in, module_out):
        self.outputs.append(module_out)
        
    def clear(self):
        self.outputs = []

# Define the model class (same as in train.py)
class DiseaseClassifier(nn.Module):
    def __init__(self, num_classes=5):
        super(DiseaseClassifier, self).__init__()
        self.model = models.resnet50(pretrained=False)
        num_ftrs = self.model.fc.in_features
        self.model.fc = nn.Linear(num_ftrs, num_classes)
    
    def forward(self, x):
        return self.model(x)

# Class names (must match the order used in training)
class_names = [
    'Sehat',
    'Penyakit Mosaik',
    'Penyakit Luka Api',
    'Penyakit Karat Daun',
    'Penyakit Kuning'
]

def load_model(model_path):
    """Load the trained model"""
    # Create model with the same architecture as during training
    # Gunakan weights=None untuk menghindari peringatan
    model = models.resnet50(weights=None)
    num_ftrs = model.fc.in_features
    model.fc = nn.Linear(num_ftrs, len(class_names))
    
    # Load the saved weights
    checkpoint = torch.load(model_path, map_location=torch.device('cpu'))
    
    # Handle the case where the model was saved with DataParallel
    if 'module.' in list(checkpoint.keys())[0]:
        from collections import OrderedDict
        new_state_dict = OrderedDict()
        for k, v in checkpoint.items():
            name = k[7:]  # remove 'module.' prefix
            new_state_dict[name] = v
        model.load_state_dict(new_state_dict)
    else:
        model.load_state_dict(checkpoint)
    
    model.eval()
    return model

def preprocess_image(image_path):
    """Preprocess the input image"""
    transform = transforms.Compose([
        transforms.Resize(256),
        transforms.CenterCrop(224),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    ])
    
    image = Image.open(image_path).convert('RGB')
    return transform(image).unsqueeze(0)

def preprocess_image_for_visualization(image_path, size=(224, 224)):
    """Preprocess image for visualization"""
    # Baca gambar asli untuk visualisasi
    original_image = Image.open(image_path).convert('RGB')
    original_image = original_image.resize(size)
    
    # Normalisasi untuk model
    transform = transforms.Compose([
        transforms.Resize(size),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], 
                           std=[0.229, 0.224, 0.225])
    ])
    
    input_tensor = transform(Image.open(image_path).convert('RGB'))
    return input_tensor.unsqueeze(0), np.array(original_image) / 255.0

def generate_heatmap(model, input_tensor, original_image, target_layers, target_class=None):
    """Generate heatmap using Grad-CAM"""
    print("\n--- Inside generate_heatmap ---")
    print(f"Target class: {target_class}")
    print(f"Input tensor shape: {input_tensor.shape}, device: {input_tensor.device}")
    print(f"Original image shape: {original_image.shape}, dtype: {original_image.dtype}")
    print(f"Target layers: {target_layers}")
    
    if GradCAM is None:
        print("Grad-CAM not available. Please install pytorch-grad-cam.")
        return None, None
            
    # Store original model state
    was_training = model.training
    
    try:
        print("Initializing Grad-CAM...")
        # Ensure model is in eval mode
        was_training = model.training
        model.eval()
        
        # Initialize Grad-CAM with the correct parameters
        cam = GradCAM(
            model=model, 
            target_layers=target_layers
        )
        print("Grad-CAM initialized successfully")
        
        # If target_class is not specified, use the class with highest probability
        if target_class is None:
            print("No target class specified, determining from model output...")
            with torch.no_grad():
                print("Running model inference...")
                output = model(input_tensor)
                print(f"Model output shape: {output.shape}")
                target_class = output.argmax(dim=1).item()
                print(f"Determined target class: {target_class}")
        
        print(f"Generating heatmap for target class: {target_class}")
        
        # Generate heatmap
        print("Calling Grad-CAM...")
        # Ensure input tensor has requires_grad=True for gradient computation
        input_tensor = input_tensor.requires_grad_(True)
        print(f"Input tensor requires_grad: {input_tensor.requires_grad}")
        
        # Use the correct target class for the current version
        targets = [ClassifierOutputTarget(target_class)]
        
        # Enable gradient computation for the model parameters
        with torch.set_grad_enabled(True):
            grayscale_cam = cam(input_tensor=input_tensor, targets=targets)
        print(f"Raw grayscale_cam shape: {grayscale_cam.shape}")
        
        # The output is already in the correct shape (1, H, W) for a single image
        grayscale_cam = grayscale_cam[0, :, :]  # Remove batch dimension
        print(f"Processed grayscale_cam shape: {grayscale_cam.shape}")
        
        # Ensure original image is in the correct format (0-1 range, float32)
        print("Preparing original image for overlay...")
        if original_image.dtype != np.float32:
            original_image = original_image.astype(np.float32)
        if original_image.max() > 1.0:
            original_image = original_image / 255.0
        
        print(f"Original image range: {original_image.min()} to {original_image.max()}")
        print(f"Grayscale cam range: {grayscale_cam.min()} to {grayscale_cam.max()}")
        
        # Combine heatmap with original image
        print("Generating visualization...")
        visualization = show_cam_on_image(
            img=original_image,
            mask=grayscale_cam,
            use_rgb=True
        )
        
        print(f"Visualization shape: {visualization.shape}, dtype: {visualization.dtype}")
        print("Heatmap generation completed successfully")
        
        # Restore model's original training mode
        if was_training:
            model.train()
        else:
            model.eval()
    
        return visualization, grayscale_cam
    except Exception as e:
        error_msg = f"[ERROR] Error in generate_heatmap: {str(e)}"
        print(error_msg)
        import traceback
        traceback.print_exc(limit=1)  # Limit traceback to make it more readable
        return None, None

def predict(image_path, model_path=None, output_heatmap=False):
    """Make prediction on a single image"""
    try:
        # Set device
        device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        print(f"Using device: {device}")
        
        # Load model
        if model_path is None:
            model_path = os.path.join(os.path.dirname(__file__), 'tebu_disease_model.pth')
            
        print(f"Loading model from: {model_path}")
        print(f"Model exists: {os.path.exists(model_path)}")
            
        if not os.path.exists(model_path):
            raise FileNotFoundError(f"Model file not found at {model_path}")
            
        print(f"Model size: {os.path.getsize(model_path) / (1024*1024):.2f} MB")
        
        # Check if image exists
        if not os.path.exists(image_path):
            raise FileNotFoundError(f"Image file not found at {image_path}")
            
        print(f"Image size: {os.path.getsize(image_path) / 1024:.2f} KB")
        
        model = load_model(model_path)
        model = model.to(device)
        
        # Save the original training mode
        original_training_mode = model.training
        
        # Set model to eval mode for inference
        model.eval()
        print("Model loaded successfully")
        
        # Preprocess the image
        print("Preprocessing image...")
        input_tensor, original_image = preprocess_image_for_visualization(image_path)
        input_tensor = input_tensor.to(device)
        print(f"Input tensor shape: {input_tensor.shape}")
        
        # Dapatkan prediksi kelas
        with torch.no_grad():
            output = model(input_tensor)
            probabilities = F.softmax(output[0], dim=0)
            confidence, predicted_idx = torch.max(probabilities, 0)
            
            # Ensure we have the correct number of classes
            num_classes = len(class_names)
            if probabilities.shape[0] != num_classes:
                raise ValueError(f"Expected {num_classes} classes but got {probabilities.shape[0]} outputs")
            
            # Get probabilities for each class
            all_probs = {}
            for i, cls in enumerate(class_names):
                all_probs[cls] = float(probabilities[i].item() * 100)
            
            # Get the predicted class and confidence
            confidence, predicted_idx = torch.max(probabilities, 0)
            predicted_class = class_names[predicted_idx.item()]
            confidence = confidence.item() * 100
            
            print(f"\nPrediction probabilities:")
            for cls, prob in all_probs.items():
                print(f"  {cls}: {prob:.2f}%")
            print(f"\nPredicted class: {predicted_class} with confidence: {confidence:.2f}%")
            
            # Generate heatmaps for each disease class
            heatmaps = {}
            if output_heatmap and GradCAM is not None:
                print("\n=== Starting Heatmap Generation ===")
                print(f"GradCAM available: {GradCAM is not None}")
                
                try:
                    # Get the target layers - using layer4 from the ResNet model
                    target_layers = [model.layer4[-1]]
                    print(f"Target layers: {target_layers}")
                    print(f"Model type: {type(model).__name__}")
                    print(f"Model attributes: {[attr for attr in dir(model) if not attr.startswith('_')]}")
                    
                    # Make sure input tensor is on the same device as model
                    device = next(model.parameters()).device
                    input_tensor = input_tensor.to(device)
                    
                    # Generate heatmap for each disease class
                    for i, cls in enumerate(class_names):
                        if cls != 'Sehat':  # Only for disease classes
                            print(f"\nGenerating heatmap for class: {cls} (index: {i})")
                            
                            try:
                                # Generate heatmap
                                heatmap, grayscale_cam = generate_heatmap(
                                    model,
                                    input_tensor,
                                    original_image,
                                    target_layers,
                                    target_class=i
                                )
                                
                                if heatmap is not None:
                                    # Verify heatmap data
                                    print(f"Heatmap shape: {heatmap.shape}, dtype: {heatmap.dtype}")
                                    print(f"Heatmap min: {heatmap.min()}, max: {heatmap.max()}")
                                    
                                    # Store the heatmap
                                    heatmaps[cls] = heatmap
                                    print(f"[SUCCESS] Generated heatmap for {cls}")
                                    
                                else:
                                    print(f"[WARNING] Generated heatmap is None for {cls}")
                                    
                            except Exception as e:
                                print(f"[ERROR] Error generating heatmap for {cls}: {str(e)}")
                                import traceback
                                traceback.print_exc(limit=1)
                                
                except Exception as e:
                    print(f"[ERROR] Error in heatmap generation setup: {str(e)}")
                    import traceback
                    traceback.print_exc()
                
                print("\n=== Heatmap Generation Complete ===")
                print(f"Generated {len(heatmaps)} heatmaps out of {len([c for c in class_names if c != 'Sehat'])} possible")
                
                # Restore original training mode
                model.train(original_training_mode)
        
        # Prepare the result
        result = {
            'class': predicted_class,
            'confidence': float(confidence),
            'all_predictions': [
                {'class': cls, 'confidence': float(prob)} 
                for cls, prob in all_probs.items()
            ]
        }
        
        # Add heatmaps to result if they were generated
        if output_heatmap and heatmaps:
            heatmaps_hex = {}
            for cls, heatmap in heatmaps.items():
                if heatmap is not None and isinstance(heatmap, np.ndarray):
                    try:
                        # Ensure the heatmap is in the correct format
                        if heatmap.dtype != np.uint8:
                            heatmap = (heatmap * 255).astype(np.uint8)
                            
                        # Convert to BGR for OpenCV if it's an RGB image
                        if len(heatmap.shape) == 3 and heatmap.shape[2] == 3:  # RGB image
                            heatmap = cv2.cvtColor(heatmap, cv2.COLOR_RGB2BGR)
                        
                        # Save to a temporary file for debugging
                        debug_dir = os.path.join(os.path.dirname(__file__), 'debug_heatmaps')
                        os.makedirs(debug_dir, exist_ok=True)
                        debug_path = os.path.join(debug_dir, f"heatmap_{cls.replace(' ', '_')}.png")
                        cv2.imwrite(debug_path, heatmap)
                        print(f"[DEBUG] Saved heatmap for {cls} to {debug_path}")
                        
                        # Encode to PNG
                        success, buffer = cv2.imencode('.png', heatmap)
                        if success and buffer is not None:
                            heatmaps_hex[cls] = buffer.tobytes().hex()
                            print(f"[SUCCESS] Successfully encoded heatmap for {cls}")
                        else:
                            print(f"[ERROR] Failed to encode heatmap for {cls}")
                    except Exception as e:
                        print(f"[ERROR] Error processing heatmap for {cls}: {str(e)}")
                        import traceback
                        traceback.print_exc()
                else:
                    print(f"[WARNING] Heatmap is None or invalid for {cls}")
            
            if heatmaps_hex:
                result['heatmaps'] = heatmaps_hex
                print(f"Generated {len(heatmaps_hex)} heatmaps out of {len([c for c in class_names if c != 'Sehat'])} possible")
            else:
                print("No valid heatmaps were generated")
            
        return result
    except Exception as e:
        return {
            'error': f'Prediction failed: {str(e)}',
            'details': str(e.__class__.__name__)
        }

def main():
    try:
        if len(sys.argv) < 2:
            print("Usage: python predict.py <image_path> [model_path] [--output_heatmap]")
            sys.exit(1)
        
        image_path = sys.argv[1]
        model_path = sys.argv[2] if len(sys.argv) > 2 and not sys.argv[2].startswith('--') else None
        output_heatmap = '--output_heatmap' in sys.argv
        
        print(f"Starting prediction for image: {image_path}")
        result = predict(image_path, model_path, output_heatmap)
        
        # Ensure the output is valid JSON
        if not isinstance(result, dict):
            raise ValueError("Prediction did not return a valid result dictionary")
            
        print(json.dumps(result))
        
    except Exception as e:
        error_msg = f"Error in prediction: {str(e)}"
        print(json.dumps({"error": error_msg}), file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    import sys
    import os
    from contextlib import redirect_stderr
    
    # Only redirect stderr if not in debug mode
    if '--debug' not in sys.argv:
        with open(os.devnull, 'w') as fnull:
            with redirect_stderr(fnull):
                main()
    else:
        # In debug mode, show all output
        main()
