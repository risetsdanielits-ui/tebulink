import sys
import os
import pkg_resources

def check_imports():
    try:
        import torch
        import torchvision
        import numpy as np
        import cv2
        from pytorch_grad_cam import GradCAM
        from pytorch_grad_cam.utils.image import show_cam_on_image
        from pytorch_grad_cam.utils.model_targets import ClassCategoryOutputTarget
        
        print("\n=== All imports successful! ===")
        print(f"Python version: {sys.version}")
        print(f"PyTorch version: {torch.__version__}")
        print(f"Torchvision version: {torchvision.__version__}")
        print(f"OpenCV version: {cv2.__version__}")
        print(f"NumPy version: {np.__version__}")
        print(f"Grad-CAM package path: {os.path.dirname(GradCAM.__file__)}")
        
    except ImportError as e:
        print(f"\n=== Import Error ===")
        print(f"Error: {e}")
        print("\nInstalled packages:")
        for pkg in sorted([f"{pkg.key}=={pkg.version}" for pkg in pkg_resources.working_set]):
            print(f"  {pkg}")

if __name__ == "__main__":
    check_imports()
