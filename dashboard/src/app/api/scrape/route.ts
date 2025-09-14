import { NextResponse } from 'next/server';
import { writeFileSync } from 'fs';
import path from 'path';

export async function POST(request: Request) {
  try {
    const { urls } = await request.json();
    
    if (!urls || !Array.isArray(urls)) {
      return NextResponse.json(
        { error: 'URLs array is required' },
        { status: 400 }
      );
    }

    // Save URLs to a file
    const urlContent = urls.map(url => url.trim()).filter(url => url).join('\n');
    
    // Get the absolute path to the backend directory
    const backendPath = path.join(process.cwd(), '..', 'backend');
    const urlFilePath = path.join(backendPath, 'urls.txt');
    
    writeFileSync(urlFilePath, urlContent);

    return NextResponse.json({ 
      success: true, 
      message: 'URLs saved successfully. Please run the scraper manually from the backend directory.',
      instruction: 'Run: cd ../backend && source venv/bin/activate && python main.py'
    });

  } catch (error) {
    console.error('Error saving URLs:', error);
    return NextResponse.json(
      { error: 'Failed to save URLs', details: String(error) },
      { status: 500 }
    );
  }
}