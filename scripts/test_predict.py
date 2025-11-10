import os
import sys
import json
import cv2
import numpy as np
from predict import predict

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

# Make prediction with heatmap
print("\nRunning prediction with heatmap generation...")
result = predict(image_path, output_heatmap=True)

# Check if heatmaps were generated
if 'heatmaps' in result and result['heatmaps']:
    print("\nHeatmaps generated for the following classes:")
    for cls in result['heatmaps'].keys():
        print(f"- {cls}")
    
    # Save heatmaps to files for inspection
    output_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'heatmaps')
    os.makedirs(output_dir, exist_ok=True)
    
    for cls, heatmap_hex in result['heatmaps'].items():
        # Convert hex back to bytes
        heatmap_bytes = bytes.fromhex(heatmap_hex)
        # Convert bytes to numpy array
        nparr = np.frombuffer(heatmap_bytes, np.uint8)
        # Decode image
        heatmap_img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        # Save to file
        output_path = os.path.join(output_dir, f"heatmap_{cls.replace(' ', '_')}.png")
        cv2.imwrite(output_path, heatmap_img)
        print(f"Saved heatmap for {cls} to {output_path}")
else:
    print("\nNo heatmaps were generated. Check if the model supports heatmap generation.")

# Print the result
print("\nPrediction Result:")
print(json.dumps(result, indent=2))
