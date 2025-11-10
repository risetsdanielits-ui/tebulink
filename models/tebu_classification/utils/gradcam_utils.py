import torch
import numpy as np
from typing import List, Optional, Tuple

# Try to import Grad-CAM with error handling
try:
    from pytorch_grad_cam import GradCAM
    from pytorch_grad_cam.utils.image import show_cam_on_image
    from pytorch_grad_cam.utils.model_targets import ClassifierOutputTarget
    GRAD_CAM_AVAILABLE = True
except ImportError:
    GRAD_CAM_AVAILABLE = False
    print("Warning: pytorch_grad_cam not installed. Heatmap generation will be disabled.")

class GradCAMWrapper:
    """Wrapper class for Grad-CAM visualization"""
    
    def __init__(self, model, target_layers, use_cuda=None):
        """
        Initialize Grad-CAM wrapper
        
        Args:
            model: PyTorch model
            target_layers: List of target layers for Grad-CAM
            use_cuda: Whether to use CUDA if available
        """
        if not GRAD_CAM_AVAILABLE:
            raise ImportError("pytorch_grad_cam is required for GradCAM functionality")
            
        self.model = model
        self.target_layers = target_layers
        self.use_cuda = use_cuda if use_cuda is not None else torch.cuda.is_available()
        self.device = torch.device("cuda" if self.use_cuda else "cpu")
        
        # Initialize Grad-CAM
        self.cam = GradCAM(
            model=self.model,
            target_layers=self.target_layers,
            use_cuda=self.use_cuda
        )
    
    def generate_heatmap(
        self, 
        input_tensor: torch.Tensor,
        target_class: Optional[int] = None,
        aug_smooth: bool = False,
        eigen_smooth: bool = False
    ) -> Tuple[np.ndarray, np.ndarray]:
        """
        Generate heatmap using Grad-CAM
        
        Args:
            input_tensor: Input tensor (B, C, H, W)
            target_class: Target class index. If None, uses the predicted class
            aug_smooth: Whether to apply test time augmentation
            eigen_smooth: Whether to apply eigen smoothing
            
        Returns:
            tuple: (visualization, grayscale_cam)
        """
        if not GRAD_CAM_AVAILABLE:
            return None, None
            
        # Store original model state
        was_training = self.model.training
        self.model.eval()
        
        try:
            # Move input to device
            input_tensor = input_tensor.to(self.device)
            
            # If target class is not specified, use the predicted class
            if target_class is None:
                with torch.no_grad():
                    output = self.model(input_tensor)
                    target_class = output.argmax(dim=1).item()
            
            # Create target for the specified class
            targets = [ClassifierOutputTarget(target_class)]
            
            # Generate heatmap
            grayscale_cam = self.cam(
                input_tensor=input_tensor,
                targets=targets,
                aug_smooth=aug_smooth,
                eigen_smooth=eigen_smooth
            )
            
            return grayscale_cam[0]  # Remove batch dimension
            
        except Exception as e:
            print(f"Error generating heatmap: {str(e)}")
            import traceback
            traceback.print_exc()
            return None
            
        finally:
            # Restore model's original training mode
            if was_training:
                self.model.train()
    
    @staticmethod
    def apply_heatmap(original_image: np.ndarray, grayscale_cam: np.ndarray) -> np.ndarray:
        """
        Apply heatmap to original image
        
        Args:
            original_image: Original image in 0-1 range (H, W, C)
            grayscale_cam: Grayscale CAM heatmap
            
        Returns:
            np.ndarray: Visualization of the heatmap on the original image
        """
        if not GRAD_CAM_AVAILABLE:
            return original_image
            
        # Ensure image is in 0-1 range
        if original_image.max() > 1.0:
            original_image = original_image / 255.0
            
        # Ensure grayscale_cam is 2D
        if len(grayscale_cam.shape) == 3:
            grayscale_cam = grayscale_cam[0]  # Take first channel if multiple
            
        # Generate visualization
        return show_cam_on_image(
            img=original_image.astype(np.float32),
            mask=grayscale_cam,
            use_rgb=True
        )
