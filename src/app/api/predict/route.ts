import { NextResponse } from 'next/server';
import * as fs from 'fs';
import * as path from 'path';
import { writeFile, mkdir, unlink, access } from 'fs/promises';
import { join } from 'path';
import { spawn } from 'child_process';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

interface PredictionResult {
  class: string;
  confidence: number;
  all_predictions: Array<{
    class: string;
    confidence: number;
  }>;
  heatmaps?: {
    [key: string]: string;
  };
}
export async function POST(request: Request) {
  console.log('Received prediction request');
  try {
    const formData = await request.formData();
    const file = formData.get('image') as File;
    const outputHeatmap = formData.get('output_heatmap') === 'true';
    console.log('File received:', file ? `Size: ${file.size} bytes, Type: ${file.type}` : 'No file');

    if (!file) {
      return NextResponse.json(
        { error: 'No file uploaded' },
        { status: 400 }
      );
    }

    // Buat direktori uploads jika belum ada
    const uploadDir = join(process.cwd(), 'public', 'uploads');
    await mkdir(uploadDir, { recursive: true });

    // Simpan file sementara
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const filename = `temp_${Date.now()}_${file.name}`;
    const filePath = join(uploadDir, filename);
    
    await writeFile(filePath, buffer);

    // Panggil script Python untuk prediksi menggunakan child_process
    const scriptPath = join(process.cwd(), 'scripts', 'predict.py').replace(/\\/g, '/');
    const modelPath = join(process.cwd(), 'scripts', 'tebu_disease_model.pth').replace(/\\/g, '/');
    
    console.log('Python script path:', scriptPath);
    console.log('Model path:', modelPath);
    
    // Verifikasi file ada
    try {
      await fs.promises.access(scriptPath, fs.constants.F_OK);
      console.log('Python script exists');
      await fs.promises.access(modelPath, fs.constants.F_OK);
      console.log('Model file exists');
      
      // Log size file model
      const stats = await fs.promises.stat(modelPath);
      console.log(`Model file size: ${stats.size} bytes`);
      
    } catch (err) {
      console.error('File check failed:', err);
      return NextResponse.json(
        { error: `File not found: ${err instanceof Error ? err.message : String(err)}` },
        { status: 500 }
      );
    }
    
    let results: PredictionResult[] = [];
    try {
      console.log('Executing Python script...');
      
      // Pastikan path menggunakan forward slashes
      const normalizedScriptPath = scriptPath.replace(/\\/g, '/');
      const normalizedFilePath = filePath.replace(/\\/g, '/');
      
      // Siapkan argumen untuk skrip Python
      const args = [normalizedScriptPath, normalizedFilePath];
      if (outputHeatmap) {
        args.push('--output_heatmap');
      }

      // Eksekusi skrip Python
      const pythonProcess = spawn('python', args);

      // Tampung output
      let stdout = '';
      let stderr = '';
      pythonProcess.stdout.on('data', (data: Buffer) => {
        stdout += data.toString();
      });
      pythonProcess.stderr.on('data', (data: Buffer) => {
        stderr += data.toString();
      });

      // Tunggu proses selesai
      await new Promise<void>((resolve, reject) => {
        pythonProcess.on('close', (code: number) => {
          if (code === 0) {
            resolve();
          } else {
            reject(new Error(`Python script exited with code ${code}`));
          }
        });
      });

      // Log stderr for debugging
      if (stderr) {
        console.error('Python stderr:', stderr);
      }
      
      // Debug: Show raw stdout
      console.log('Raw stdout:', `"${stdout}"`);
      
      // Check if the script produced any output
      if (!stdout.trim()) {
        throw new Error('Python script did not produce any output');
      }
      
      // Try to parse JSON output
      let jsonOutput = stdout.trim();
      
      // If there's non-JSON output (like warnings), extract just the JSON part
      const jsonMatch = jsonOutput.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        jsonOutput = jsonMatch[0];
      } else {
        console.error('Could not find JSON in output. Full output:', jsonOutput);
        throw new Error('Invalid output format from Python script');
      }
      
      console.log('Parsed JSON output:', jsonOutput);
      
      // Parse JSON
      const result = JSON.parse(jsonOutput);
      
      if (stderr) {
        console.warn('Python script stderr (non-fatal):', stderr);
      }
      
      // Simpan hasil
      if (result.error) {
        throw new Error(result.error);
      }
      
      results = [result];
    } catch (error) {
      console.error('Error executing Python script:', error);
      throw error;
    }

    // Hapus file setelah diproses
    try {
      await unlink(filePath);
    } catch (e) {
      console.error('Error deleting temp file:', e);
    }

    return NextResponse.json({
      success: true,
      prediction: results && results.length > 0 ? results[0] : null
    });

  } catch (error) {
    console.error('Error during prediction:', error);
    
    // Dapatkan pesan error yang lebih deskriptif
    let errorMessage = 'Gagal memproses gambar';
    if (error instanceof Error) {
      errorMessage = error.message;
      // Jika error dari Python, coba ambil pesan yang lebih spesifik
      if (error.message.includes('Traceback')) {
        const errorLines = error.message.split('\n');
        if (errorLines.length > 1) {
          // Ambil baris terakhir yang berisi pesan error
          errorMessage = errorLines[errorLines.length - 1].trim();
          // Jika pesan error kosong, ambil baris sebelumnya
          if (!errorMessage && errorLines.length > 2) {
            errorMessage = errorLines[errorLines.length - 2].trim();
          }
        }
      }
    }
    
    console.error('Error details:', {
      message: errorMessage,
      stack: error instanceof Error ? error.stack : 'No stack trace'
    });
    
    return NextResponse.json(
      { 
        error: errorMessage,
        details: process.env.NODE_ENV === 'development' ? 
          (error instanceof Error ? error.stack : String(error)) : 
          undefined
      },
      { status: 500 }
    );
  }
}
