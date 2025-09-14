# Configuration settings
REQUEST_DELAY = 2  # seconds between requests
TIMEOUT = 30       # request timeout in seconds

# User agents to rotate
USER_AGENTS = [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
]

# Site-specific selectors (you'll need to customize these)
SELECTORS = {
    'amazon': {
        'name': ['#productTitle', 'h1.a-size-large'],
        'price': ['.a-price-whole', '#priceblock_ourprice', '.a-price .a-offscreen']
    },
    'ebay': {
        'name': ['h1.product-title', 'h1.it-ttl'],
        'price': ['.display-price', '.notranslate', '#prcIsum']
    }
    # Add more sites as needed
}