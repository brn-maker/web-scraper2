import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    // Path to your data file
    const dataPath = path.join(process.cwd(), '..', 'data', 'products.json');
    
    // Check if file exists
    if (!fs.existsSync(dataPath)) {
      return NextResponse.json(
        { error: 'Data file not found', products: [] },
        { status: 404 }
      );
    }
    
    // Read and parse the data
    const jsonData = fs.readFileSync(dataPath, 'utf8');
    const data = JSON.parse(jsonData);
    
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error reading data:', error);
    return NextResponse.json(
      { error: 'Failed to load data', products: [] },
      { status: 500 }
    );
  }
}