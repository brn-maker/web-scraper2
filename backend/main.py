import requests
from bs4 import BeautifulSoup
import sqlite3
from datetime import datetime
import json
import csv
import os
from pathlib import Path
import time
import random

class EcommerceScraper:
    def __init__(self, base_url=None, db_name="../data/products.db"):
        # Ensure data directory exists
        Path("../data").mkdir(exist_ok=True)
        
        self.base_url = base_url
        self.session = requests.Session()
        self.session.headers.update({
            'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.5',
            'Connection': 'keep-alive',
        })
        
        # Connect to database in data folder
        self.db_path = db_name
        self.conn = sqlite3.connect(self.db_path)
        self.create_table()
        
    def create_table(self):
        cursor = self.conn.cursor()
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS products (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                price REAL,
                original_price REAL,
                rating REAL,
                review_count INTEGER,
                availability TEXT,
                category TEXT,
                scraped_at DATETIME,
                source TEXT
            )
        ''')
        self.conn.commit()
    
    def scrape_books_toscrape(self):
        """Scrape multiple books from books.toscrape.com"""
        base_url = "https://books.toscrape.com/"
        print("Scraping books.toscrape.com...")
        
        # Scrape multiple pages (first 3 pages for example)
        for page in range(1, 4):
            print(f"Scraping page {page}...")
            catalog_url = f"{base_url}catalogue/page-{page}.html"
            
            try:
                response = self.session.get(catalog_url, timeout=10)
                response.raise_for_status()
                soup = BeautifulSoup(response.content, 'html.parser')
                
                # Find all product links on the page
                product_links = []
                for product in soup.select('article.product_pod'):
                    link = product.select_one('h3 a')
                    if link and link.get('href'):
                        product_url = link['href']
                        if product_url.startswith('../'):
                            product_url = product_url[3:]  # Remove leading ../
                        full_url = base_url + 'catalogue/' + product_url
                        product_links.append(full_url)
                
                # Scrape each product page
                for product_url in product_links:
                    product_data = self.scrape_product_page(product_url)
                    if product_data:
                        print(f"✓ Scraped: {product_data['name']} - ${product_data['price']:.2f}")
                    time.sleep(1)  # Be polite - delay between requests
                    
            except Exception as e:
                print(f"Error scraping page {page}: {str(e)}")
    
    def scrape_product_page(self, url):
        try:
            print(f"Scraping: {url}")
            response = self.session.get(url, timeout=10)
            response.raise_for_status()
            soup = BeautifulSoup(response.content, 'html.parser')
            
            product_data = {
                'name': self.extract_name(soup),
                'price': self.extract_price(soup),
                'original_price': self.extract_original_price(soup),
                'rating': self.extract_rating(soup),
                'review_count': 0,  # books.toscrape doesn't have review counts
                'availability': self.extract_availability(soup),
                'category': self.extract_category(soup),
                'scraped_at': datetime.now(),
                'source': url
            }
            
            self.save_to_db(product_data)
            return product_data
            
        except Exception as e:
            print(f"Error scraping {url}: {str(e)}")
            return None
    
    def extract_name(self, soup):
        try:
            name = soup.select_one('h1').get_text(strip=True)
            return name if name else "Unknown Product"
        except:
            return "Unknown Product"
    
    def extract_price(self, soup):
        try:
            price_text = soup.select_one('p.price_color').get_text(strip=True)
            # Remove currency symbol and convert to float
            return float(price_text.replace('£', '').strip())
        except:
            return 0.0
    
    def extract_original_price(self, soup):
        # books.toscrape doesn't show original prices, so return the same as current price
        return self.extract_price(soup)
    
    def extract_rating(self, soup):
        try:
            # books.toscrape uses classes like "star-rating One", "star-rating Two", etc.
            rating_class = soup.select_one('p.star-rating')['class']
            rating_map = {'One': 1, 'Two': 2, 'Three': 3, 'Four': 4, 'Five': 5}
            for cls in rating_class:
                if cls in rating_map:
                    return rating_map[cls]
            return 0
        except:
            return 0.0
    
    def extract_availability(self, soup):
        try:
            availability = soup.select_one('p.availability').get_text(strip=True)
            return availability if availability else "Unknown"
        except:
            return "Unknown"
    
    def extract_category(self, soup):
        try:
            breadcrumb = soup.select('.breadcrumb li')
            if len(breadcrumb) >= 2:
                return breadcrumb[-2].get_text(strip=True)
            return "Unknown"
        except:
            return "Unknown"
    
    def save_to_db(self, product_data):
        cursor = self.conn.cursor()
        cursor.execute('''
            INSERT INTO products (name, price, original_price, rating, review_count, availability, category, scraped_at, source)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            product_data['name'],
            product_data['price'],
            product_data['original_price'],
            product_data['rating'],
            product_data['review_count'],
            product_data['availability'],
            product_data['category'],
            product_data['scraped_at'],
            product_data['source']
        ))
        self.conn.commit()
    
    def export_to_csv(self, filename="../data/products.csv"):
        cursor = self.conn.cursor()
        cursor.execute("SELECT * FROM products")
        rows = cursor.fetchall()
        
        with open(filename, 'w', newline='', encoding='utf-8') as csvfile:
            writer = csv.writer(csvfile)
            # Write header
            writer.writerow(['ID', 'Name', 'Price', 'Original Price', 'Rating', 'Review Count', 
                           'Availability', 'Category', 'Scraped At', 'Source'])
            # Write data
            writer.writerows(rows)
        print(f"Data exported to {filename}")
    
    def export_to_json(self, filename="../data/products.json"):
        cursor = self.conn.cursor()
        cursor.execute("SELECT * FROM products")
        rows = cursor.fetchall()
        
        # Get column names
        column_names = [description[0] for description in cursor.description]
        
        # Convert to list of dictionaries
        products = []
        for row in rows:
            product = {}
            for i, value in enumerate(row):
                # Convert datetime objects to string
                if isinstance(value, datetime):
                    product[column_names[i]] = value.isoformat()
                else:
                    product[column_names[i]] = value
            products.append(product)
        
        with open(filename, 'w', encoding='utf-8') as jsonfile:
            json.dump(products, jsonfile, indent=4, ensure_ascii=False)
        print(f"Data exported to {filename}")

    def read_urls_from_file(self, filename="urls.txt"):
        """Read URLs from a text file"""
        urls = []
        try:
            with open(filename, 'r') as file:
              for line in file:
                line = line.strip()
                # Skip empty lines and comments
                if line and not line.startswith('#'):
                    urls.append(line)
            return urls
        except FileNotFoundError:
            print(f"URL file {filename} not found. Using default URLs.")
        return []


# Example usage
if __name__ == "__main__":
    scraper = EcommerceScraper()
    
    print("Starting scraping process...")
    
    # Read URLs from file or use defaults
    custom_urls = scraper.read_urls_from_file()
    
    if custom_urls:
        print(f"Found {len(custom_urls)} URLs in urls.txt")
        for url in custom_urls:
            product_data = scraper.scrape_product_page(url)
            if product_data:
                print(f"✓ Scraped: {product_data['name']} - ${product_data['price']:.2f}")
            time.sleep(1)  # Delay between requests
    else:
        # Fallback to default scraping
        print("No custom URLs found, scraping books.toscrape.com...")
        scraper.scrape_books_toscrape()
    
    # Export data
    scraper.export_to_csv()
    scraper.export_to_json()
    
    print("Scraping completed successfully!")