import sys
import torch
import torchvision
import PIL

def check_environment():
    print("=== Environment Check ===")
    print(f"Python version: {sys.version}")
    print(f"PyTorch version: {torch.__version__}")
    print(f"Torchvision version: {torchvision.__version__}")
    print(f"Pillow (PIL) version: {PIL.__version__}")
    print(f"CUDA available: {torch.cuda.is_available()}")
    
    # Check if model file exists
    import os
    model_path = os.path.join(os.path.dirname(__file__), 'tebu_disease_model.pth')
    print(f"\nModel file exists: {os.path.exists(model_path)}")
    if os.path.exists(model_path):
        print(f"Model file size: {os.path.getsize(model_path) / (1024 * 1024):.2f} MB")
    
    # Try loading the model
    try:
        print("\nAttempting to load model...")
        model = torch.load(model_path, map_location=torch.device('cpu'))
        print("Model loaded successfully!")
    except Exception as e:
        print(f"Error loading model: {str(e)}")

if __name__ == "__main__":
    check_environment()
