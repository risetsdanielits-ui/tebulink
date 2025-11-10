import os
import numpy as np
from PIL import Image
from torchvision import transforms

# Class names (must match the order used in training)
CLASS_NAMES = [
    'Sehat',
    'Penyakit Mosaik',
    'Penyakit Luka Api',
    'Penyakit Karat Daun',
    'Penyakit Kuning'
]

def preprocess_image(image_path, size=(224, 224)):
    """
    Preprocess image for model inference
    
    Args:
        image_path (str): Path to the input image
        size (tuple): Target size for the image (width, height)
        
    Returns:
        torch.Tensor: Preprocessed image tensor
    """
    transform = transforms.Compose([
        transforms.Resize(256),
        transforms.CenterCrop(size),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], 
                           std=[0.229, 0.224, 0.225])
    ])
    
    image = Image.open(image_path).convert('RGB')
    return transform(image).unsqueeze(0)

def preprocess_for_visualization(image_path, size=(224, 224)):
    """
    Preprocess image for visualization purposes
    
    Args:
        image_path (str): Path to the input image
        size (tuple): Target size for the image (width, height)
        
    Returns:
        tuple: (preprocessed_tensor, original_image_array)
    """
    # Read and resize original image for visualization
    original_image = Image.open(image_path).convert('RGB')
    original_image = original_image.resize(size)
    
    # Get preprocessed tensor
    input_tensor = preprocess_image(image_path, size)
    
    # Convert original image to numpy array in 0-1 range
    original_array = np.array(original_image) / 255.0
    
    return input_tensor, original_array

def get_class_name(class_idx):
    """Get human-readable class name from class index"""
    try:
        return CLASS_NAMES[class_idx]
    except IndexError:
        return f"Unknown Class ({class_idx})"
