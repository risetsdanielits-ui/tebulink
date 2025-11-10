import torch
import torch.nn as nn
from torchvision import models

class DiseaseClassifier(nn.Module):
    """Disease classification model for sugarcane diseases"""
    def __init__(self, num_classes=5):
        super(DiseaseClassifier, self).__init__()
        self.model = models.resnet50(weights=None)
        num_ftrs = self.model.fc.in_features
        self.model.fc = nn.Linear(num_ftrs, num_classes)
    
    def forward(self, x):
        return self.model(x)

def load_model(model_path, device='cuda' if torch.cuda.is_available() else 'cpu'):
    """Load the trained model with error handling for different save formats"""
    # Create model with the same architecture as during training
    model = DiseaseClassifier(num_classes=5)
    
    try:
        # Try loading with map_location to handle device mismatch
        checkpoint = torch.load(model_path, map_location=device)
        
        # Handle different model save formats
        if 'state_dict' in checkpoint:
            # Handle checkpoints saved with model.state_dict()
            model.load_state_dict(checkpoint['state_dict'])
        elif 'model_state_dict' in checkpoint:
            # Handle checkpoints saved with model.state_dict()
            model.load_state_dict(checkpoint['model_state_dict'])
        elif isinstance(checkpoint, dict):
            # Handle checkpoints that are just state dicts
            model.load_state_dict(checkpoint)
        else:
            # Handle legacy format where model is saved directly
            model = checkpoint
            
        model = model.to(device)
        model.eval()
        return model
        
    except Exception as e:
        raise RuntimeError(f"Error loading model from {model_path}: {str(e)}")
