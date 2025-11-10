'use client';

import { Upload, Image as ImageIcon, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useState, useRef } from 'react';

// Disease information database
const DISEASE_INFO: Record<string, { description: string; treatment: string[] }> = {
  'Sehat': {
    description: 'Tanaman tebu dalam kondisi sehat dan tidak menunjukkan gejala penyakit yang signifikan.',
    treatment: [
      'Lanjutkan perawatan rutin',
      'Pantau kesehatan tanaman secara berkala',
      'Jaga kebersihan kebun dari gulma'
    ]
  },
  'Penyakit Karat Daun': {
    description: 'Disebabkan oleh jamur Puccinia melanocephala. Gejala berupa bintik-bintik kuning hingga oranye pada daun yang dapat menyebar ke seluruh tanaman.',
    treatment: [
      'Gunakan varietas tebu yang tahan penyakit',
      'Aplikasikan fungisida yang sesuai',
      'Lakukan rotasi tanaman',
      'Sanitasi kebun dari sisa tanaman sakit',
      'Atur jarak tanam yang memadai'
    ]
  },
  'Penyakit Mosaik': {
    description: 'Disebabkan oleh virus yang menyerang sistem pembuluh tanaman. Ditandai dengan pola mosaik hijau muda dan tua pada daun.',
    treatment: [
      'Gunakan bibit bebas virus',
      'Kendalikan serangga vektor',
      'Cabut dan musnahkan tanaman terinfeksi',
      'Hindari penanaman di area yang terinfeksi'
    ]
  },
  'Penyakit Luka Api': {
    description: 'Disebabkan oleh jamur Sporisorium scitamineum. Menyebabkan pembengkakan dan luka hitam pada batang dan daun.',
    treatment: [
      'Gunakan varietas tahan',
      'Rendam bibit dalam air panas (50°C) selama 2 jam',
      'Aplikasikan fungisida sistemik',
      'Lakukan rotasi tanaman'
    ]
  },
  'Penyakit Lain': {
    description: 'Gejala tidak sesuai dengan penyakit yang dikenal. Disarankan untuk berkonsultasi dengan ahli pertanian setempat.',
    treatment: [
      'Ambil sampel ke laboratorium terdekat',
      'Konsultasikan dengan penyuluh pertanian',
      'Catat gejala dan perkembangan penyakit',
      'Hindari penggunaan pestisida sembarangan'
    ]
  }
};

export default function DiseaseDetectionPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    class: string;
    confidence: number;
    all_predictions: { class: string; confidence: number }[];
    heatmaps?: { [key: string]: string };
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        setSelectedFile(file);
        setResult(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  // Fungsi untuk mengonversi hex ke base64
  const hexToBase64 = (hexString: string) => {
    const hex = hexString.toString();
    let str = '';
    for (let i = 0; i < hex.length; i += 2) {
      str += String.fromCharCode(parseInt(hex.substr(i, 2), 16));
    }
    return btoa(str);
  };

  const handleDetectDisease = async () => {
    if (!selectedFile) return;
    
    setIsLoading(true);
    setError(null);
    setResult(null);
    
    const formData = new FormData();
    formData.append('image', selectedFile);
    formData.append('output_heatmap', 'true');

    try {
      console.log('Mengirim permintaan prediksi...');
      const response = await fetch('/api/predict', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      console.log('Response dari API:', data);

      if (!response.ok) {
        throw new Error(data.error || 'Gagal memproses gambar');
      }
      
      if (data.error) {
        throw new Error(data.error);
      }
      
      if (!data.prediction) {
        throw new Error('Tidak ada hasil prediksi yang diterima');
      }
      
      // Proses heatmap jika ada
      const resultWithHeatmaps = { ...data.prediction };
      if (resultWithHeatmaps.heatmaps) {
        Object.keys(resultWithHeatmaps.heatmaps).forEach(disease => {
          const hexData = resultWithHeatmaps.heatmaps[disease];
          resultWithHeatmaps.heatmaps[disease] = `data:image/png;base64,${hexToBase64(hexData)}`;
        });
      }
      
      setResult(resultWithHeatmaps);
    } catch (err) {
      console.error('Prediction error:', err);
      
      // Tentukan pesan error yang lebih informatif
      let errorMessage = 'Gagal mendeteksi penyakit. ';
      
      if (err instanceof Error) {
        const errorLower = err.message.toLowerCase();
        
        if (errorLower.includes('not found') || errorLower.includes('tidak ditemukan')) {
          errorMessage += 'File model tidak ditemukan. ';
        } else if (errorLower.includes('permission') || errorLower.includes('izin')) {
          errorMessage += 'Tidak ada izin untuk mengakses file model. ';
        } else if (errorLower.includes('traceback')) {
          // Jika error dari Python, ambil baris terakhir
          const errorLines = err.message.split('\n');
          const lastError = errorLines[errorLines.length - 1].trim();
          errorMessage += lastError || 'Terjadi kesalahan saat memproses gambar.';
        } else {
          errorMessage += err.message;
        }
      }
      
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Get disease information from the database
  const diseaseInfo = result ? DISEASE_INFO[result.class] || DISEASE_INFO['Penyakit Lain'] : null;

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex flex-col space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Deteksi Penyakit Tanaman Tebu</h1>
          <p className="text-muted-foreground">Unggah gambar daun tebu untuk mendeteksi penyakit</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upload Card */}
          <Card className="h-fit">
            <CardHeader>
              <CardTitle>Unggah Gambar</CardTitle>
              <CardDescription>Pilih gambar daun tebu untuk dianalisis</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid w-full items-center gap-1.5">
                  <Label htmlFor="image-upload" className="text-sm font-medium">
                    Gambar Daun Tebu
                  </Label>
                  <div className="relative">
                    <Input
                      id="image-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={isLoading}
                      className="cursor-pointer"
                      ref={fileInputRef}
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                      <Upload className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Format: JPG, PNG (Maks. 5MB)
                  </p>
                </div>

                {selectedImage && (
                  <div className="space-y-4">
                  <div className="border rounded-md overflow-hidden">
                    <div className="relative aspect-[4/3] bg-gray-50 dark:bg-gray-900">
                      <img
                        src={selectedImage}
                        alt="Preview daun tebu"
                        className="w-full h-full object-contain p-4"
                      />
                    </div>
                  </div>
                  
                  {result?.heatmaps && Object.keys(result.heatmaps).length > 0 && (
                    <div className="mt-4">
                      <h3 className="text-sm font-medium mb-2">Analisis Penyakit:</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Object.entries(result.heatmaps).map(([disease, heatmapUrl]) => (
                          <div key={disease} className="border rounded-md p-2">
                            <h4 className="text-sm font-medium mb-1">{disease}</h4>
                            <div className="relative aspect-[4/3] bg-gray-50 dark:bg-gray-900">
                              <img
                                src={heatmapUrl as string}
                                alt={`Heatmap ${disease}`}
                                className="w-full h-full object-contain"
                              />
                            </div>
                            <p className="text-xs text-center mt-1">
                              Tingkat kepercayaan: {result.all_predictions.find(p => p.class === disease)?.confidence.toFixed(2)}%
                            </p>
                          </div>
                        ))}
                      </div>
                      <p className="text-xs text-gray-500 mt-2">
                        Area berwarna merah menunjukkan bagian yang paling berpengaruh terhadap prediksi penyakit.
                      </p>
                    </div>
                  )}
                </div>
                )}

                <Button
                  className="w-full mt-4"
                  onClick={handleDetectDisease}
                  disabled={!selectedImage || isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Memproses...
                    </>
                  ) : (
                    'Deteksi Penyakit'
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Results Card */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Hasil Deteksi</CardTitle>
                <CardDescription>
                  {result ? 'Informasi penyakit yang terdeteksi' : 'Hasil akan muncul di sini'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {error ? (
                  <div className="flex items-center gap-2 text-red-500 p-4 bg-red-50 dark:bg-red-900/20 rounded-md">
                    <AlertCircle className="h-5 w-5 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                ) : result ? (
                  <div className="space-y-6">
                    <div className="p-4 bg-primary/10 dark:bg-primary/20 rounded-lg border border-primary/20">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold text-lg">{result.class}</h3>
                          <p className="text-sm text-muted-foreground">
                            Tingkat Kepercayaan: {result.confidence}%
                          </p>
                        </div>
                        <div className="h-10 w-10 rounded-full bg-primary/10 dark:bg-primary/20 flex items-center justify-center">
                          {result.confidence > 70 ? (
                            <span className="text-green-600 dark:text-green-400 text-xs font-medium">
                              {Math.round(result.confidence)}%
                            </span>
                          ) : (
                            <span className="text-amber-600 dark:text-amber-400 text-xs font-medium">
                              {Math.round(result.confidence)}%
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-medium">Deskripsi:</h4>
                      <p className="text-sm text-muted-foreground">
                        {diseaseInfo?.description}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-medium">Rekomendasi Penanganan:</h4>
                      <ul className="space-y-2 text-sm">
                        {diseaseInfo?.treatment.map((item, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <span className="text-primary mt-0.5">•</span>
                            <span className="text-muted-foreground">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {result.all_predictions && result.all_predictions.length > 1 && (
                      <div className="space-y-2">
                        <h4 className="font-medium">Kemungkinan Lain:</h4>
                        <div className="space-y-1">
                          {result.all_predictions
                            .filter(p => p.class !== result.class)
                            .slice(0, 2)
                            .map((prediction, idx) => (
                              <div key={idx} className="flex justify-between text-sm">
                                <span className="text-muted-foreground">
                                  {prediction.class}
                                </span>
                                <span className="font-medium">
                                  {Math.round(prediction.confidence)}%
                                </span>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="p-4 rounded-full bg-primary/10 dark:bg-primary/20 mb-4">
                      <ImageIcon className="h-8 w-8 text-primary opacity-70" />
                    </div>
                    <h3 className="text-lg font-medium mb-1">Belum Ada Hasil</h3>
                    <p className="text-sm text-muted-foreground max-w-xs">
                      {selectedImage
                        ? 'Klik tombol "Deteksi Penyakit" untuk memulai analisis'
                        : 'Unggah gambar daun tebu untuk memulai deteksi penyakit'}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Tips Section */}
            {!result && (
              <Card className="bg-muted/50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Tips Pengambilan Gambar</CardTitle>
                </CardHeader>
                <CardContent className="text-sm">
                  <ul className="space-y-2">
                    <li className="flex items-start gap-2">
                      <span className="text-primary">•</span>
                      <span>Pastikan pencahayaan cukup dan merata</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary">•</span>
                      <span>Ambil gambar dari atas daun (top-down view)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary">•</span>
                      <span>Fokuskan pada area daun yang menunjukkan gejala penyakit</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary">•</span>
                      <span>Hindari bayangan yang mengganggu</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
