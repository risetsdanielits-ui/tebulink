import os
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader, Dataset
from torchvision import transforms, models
from torchvision.datasets import ImageFolder
from PIL import Image
import matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split

# Konfigurasi
DATA_DIR = '../data/tebu'  # Path relatif ke folder data
MODEL_SAVE_PATH = 'tebu_disease_model.pth'
NUM_EPOCHS = 10
BATCH_SIZE = 16
LEARNING_RATE = 0.001

# Mapping nama folder ke label yang lebih deskriptif
CLASS_NAMES = {
    'Healthy': 'Sehat',
    'Mosaic': 'Penyakit Mosaik',
    'RedRot': 'Penyakit Luka Api',
    'Rust': 'Penyakit Karat Daun',
    'Yellow': 'Penyakit Kuning'
}

# Transformasi data
transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.RandomHorizontalFlip(),
    transforms.RandomRotation(10),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])

# Muat dataset
print("Memuat dataset...")
dataset = ImageFolder(DATA_DIR, transform=transform)

# Update class names to be more descriptive
dataset.classes = [CLASS_NAMES[cls] for cls in dataset.classes]
dataset.class_to_idx = {cls: idx for idx, cls in enumerate(dataset.classes)}

print(f"Kelas yang tersedia: {dataset.classes}")

# Bagi data menjadi train dan validation set
train_data, val_data = train_test_split(dataset, test_size=0.2, random_state=42, stratify=dataset.targets)

train_loader = DataLoader(train_data, batch_size=BATCH_SIZE, shuffle=True)
val_loader = DataLoader(val_data, batch_size=BATCH_SIZE, shuffle=False)

print(f"Jumlah kelas: {len(dataset.classes)}")
print(f"Jumlah total data: {len(dataset)}")
print(f"Jumlah data latih: {len(train_data)}")
print(f"Jumlah data validasi: {len(val_data)}")

# Inisialisasi model
model = models.resnet50(pretrained=True)
num_ftrs = model.fc.in_features
model.fc = nn.Linear(num_ftrs, len(CLASS_NAMES))  # Gunakan jumlah kelas dari CLASS_NAMES

# Gunakan GPU jika tersedia
device = torch.device("cuda:0" if torch.cuda.is_available() else "cpu")
model = model.to(device)

# Fungsi loss dan optimizer
criterion = nn.CrossEntropyLoss()
optimizer = optim.Adam(model.parameters(), lr=LEARNING_RATE)

# Daftar untuk menyimpan metrik
train_losses = []
val_losses = []
val_accuracies = []

# Fungsi untuk menghitung akurasi
def calculate_accuracy(loader):
    correct = 0
    total = 0
    model.eval()
    
    with torch.no_grad():
        for images, labels in loader:
            images, labels = images.to(device), labels.to(device)
            outputs = model(images)
            _, predicted = torch.max(outputs.data, 1)
            total += labels.size(0)
            correct += (predicted == labels).sum().item()
    
    return 100 * correct / total

# Proses pelatihan
print("Memulai pelatihan...")
best_val_acc = 0.0

for epoch in range(NUM_EPOCHS):
    model.train()
    running_loss = 0.0
    
    for i, (inputs, labels) in enumerate(train_loader):
        inputs, labels = inputs.to(device), labels.to(device)
        
        # Nolkan parameter gradients
        optimizer.zero_grad()
        
        # Forward + backward + optimize
        outputs = model(inputs)
        loss = criterion(outputs, labels)
        loss.backward()
        optimizer.step()
        
        running_loss += loss.item()
        
        # Cetak statistik
        if (i + 1) % 10 == 0:
            print(f'Epoch [{epoch+1}/{NUM_EPOCHS}], Step [{i+1}/{len(train_loader)}], Loss: {loss.item():.4f}')
    
    # Hitung loss dan akurasi validasi
    train_loss = running_loss / len(train_loader)
    train_losses.append(train_loss)
    
    val_loss = 0.0
    model.eval()
    with torch.no_grad():
        for inputs, labels in val_loader:
            inputs, labels = inputs.to(device), labels.to(device)
            outputs = model(inputs)
            loss = criterion(outputs, labels)
            val_loss += loss.item()
    
    val_loss = val_loss / len(val_loader)
    val_losses.append(val_loss)
    
    val_acc = calculate_accuracy(val_loader)
    val_accuracies.append(val_acc)
    
    print(f'Epoch {epoch+1}/{NUM_EPOCHS} - Train Loss: {train_loss:.4f}, Val Loss: {val_loss:.4f}, Val Acc: {val_acc:.2f}%')
    
    # Simpan model terbaik
    if val_acc > best_val_acc:
        best_val_acc = val_acc
        torch.save(model.state_dict(), MODEL_SAVE_PATH)
        print(f'Model disimpan dengan akurasi validasi: {best_val_acc:.2f}%')

print('Pelatihan selesai!')

# Plot grafik
def plot_training_metrics():
    plt.figure(figsize=(12, 4))
    
    plt.subplot(1, 2, 1)
    plt.plot(train_losses, label='Training Loss')
    plt.plot(val_losses, label='Validation Loss')
    plt.title('Training and Validation Loss')
    plt.xlabel('Epoch')
    plt.ylabel('Loss')
    plt.legend()
    
    plt.subplot(1, 2, 2)
    plt.plot(val_accuracies, label='Validation Accuracy')
    plt.title('Validation Accuracy')
    plt.xlabel('Epoch')
    plt.ylabel('Accuracy (%)')
    plt.legend()
    
    plt.tight_layout()
    plt.savefig('training_metrics.png')
    plt.show()

plot_training_metrics()
