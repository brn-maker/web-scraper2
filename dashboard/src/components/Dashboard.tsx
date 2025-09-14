import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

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

interface DashboardProps {
  data: Product[];
}

export default function Dashboard({ data }: DashboardProps) {
  if (!data || data.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-500">No data available. Run the scraper first.</div>
      </div>
    );
  }

  // Calculate analytics
  const totalProducts = data.length;
  const avgPrice = data.reduce((sum, product) => sum + product.price, 0) / totalProducts;
  const avgRating = data.reduce((sum, product) => sum + product.rating, 0) / totalProducts;

  // Prepare data for charts
  const priceData = [
    { name: 'Under $10', value: data.filter(p => p.price < 10).length },
    { name: '$10-25', value: data.filter(p => p.price >= 10 && p.price < 25).length },
    { name: '$25-50', value: data.filter(p => p.price >= 25 && p.price < 50).length },
    { name: '$50-100', value: data.filter(p => p.price >= 50 && p.price < 100).length },
    { name: 'Over $100', value: data.filter(p => p.price >= 100).length },
  ];

  const ratingData = [
    { name: '1 Star', value: data.filter(p => p.rating >= 1 && p.rating < 2).length },
    { name: '2 Stars', value: data.filter(p => p.rating >= 2 && p.rating < 3).length },
    { name: '3 Stars', value: data.filter(p => p.rating >= 3 && p.rating < 4).length },
    { name: '4 Stars', value: data.filter(p => p.rating >= 4 && p.rating < 5).length },
    { name: '5 Stars', value: data.filter(p => p.rating === 5).length },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {/* Summary Cards */}
      <Card>
        <CardHeader>
          <CardTitle>Total Products</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">{totalProducts}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Average Price</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">${avgPrice.toFixed(2)}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Average Rating</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">{avgRating.toFixed(1)}/5</p>
        </CardContent>
      </Card>

      {/* Price Distribution Chart */}
      <Card className="col-span-1 md:col-span-2">
        <CardHeader>
          <CardTitle>Price Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={priceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" fill="#8884d8" name="Number of Products" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Rating Distribution Chart */}
      <Card className="col-span-1">
        <CardHeader>
          <CardTitle>Rating Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={ratingData}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
                label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
              >
                {ratingData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Product List */}
      <Card className="col-span-1 md:col-span-3">
        <CardHeader>
          <CardTitle>Recently Scraped Products</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rating</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Source</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {data.slice(0, 5).map((product) => (
                  <tr key={product.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{product.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${product.price.toFixed(2)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.rating}/5</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <a href={product.source} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800">
                        View Source
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}