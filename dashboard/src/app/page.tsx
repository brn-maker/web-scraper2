'use client';

import { useState, useEffect } from 'react';
import Dashboard from '@/components/Dashboard';
import UrlInput from '@/components/UrlInput';

interface Product {
  id: number;
  name: string;
  price: number;
  original_price: number;
  rating: number;
  review_count: number;
  availability: string;
  category: string;
  scraped_at: string;
  source: string;
}

export default function Home() {
  const [data, setData] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const fetchData = async () => {
    try {
      const response = await fetch('/api/data');
      const result = await response.json();
      
      if (response.ok) {
        setData(Array.isArray(result) ? result : []);
      } else {
        setError(result.error || 'Failed to fetch data');
      }
    } catch (error) {
      setError('Network error: Unable to fetch data');
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [refreshTrigger]);

  const handleScrapeStart = () => {
    // Reset states and trigger refetch after a delay
    setLoading(true);
    setError(null);
    setTimeout(() => {
      setRefreshTrigger(prev => prev + 1);
    }, 10000); // Wait 10 seconds for scraping to complete
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-xl">Loading data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-xl text-red-500">Error: {error}</div>
      </div>
    );
  }

  return (
    <main className="min-h-screen p-8 bg-gray-50">
      <h1 className="text-3xl font-bold mb-8 text-gray-800">E-commerce site scraping Analytics Dashboard</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <div className="lg:col-span-1">
          <UrlInput onScrapeStart={handleScrapeStart} />
        </div>
        
        <div className="lg:col-span-2">
          <Dashboard data={data} />
        </div>
      </div>
    </main>
  );
}