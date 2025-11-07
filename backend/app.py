from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
# We no longer need the model_loader, so those imports are removed

app = FastAPI(title='MOBILE PRICE CLASSIFICATION')

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# We noData:
# - No ML model is loaded. We will use pure logic.

class MobileSpecs(BaseModel):
    # Core specifications
    ram: int = 8000
    storage: int = 128
    battery: int = 5000
    main_camera: int = 50
    front_camera: int = 32
    display_size: float = 6.7
    refresh_rate: int = 120
    processor_tier: int = 2  
    has_5g: int = 1
    has_amoled: int = 1
    brand_tier: int = 2  

@app.get("/")
def home():
    return {
        "service": "Smart Phone Price Analyzer",  
        "version": "4.0", # Updated version
        "status": "ready (Rule-Based Engine)"
    }

@app.post("/analyze")
def analyze_phone(specs: MobileSpecs):
    try:
        features = specs.dict()
        
        # We now call our new, smart rule-based function
        final_price, price_range, reasoning, price_category = calculate_price_by_rules(features)
        
        return {
            "estimated_price": final_price,
            "price_range": price_range,
            "confidence": 99.0, # Confidence is high, it's a direct calculation
            "price_category": price_category,
            "reasoning": reasoning,
            "specs_summary": get_specs_summary(features)
        }
        
    except Exception as e:
        return {"error": str(e)}

def calculate_price_by_rules(specs: dict):
    """
    Calculates a realistic market price using a smart, rule-based engine
    that mimics human expert analysis.
    """
    
    # 1. Establish Base Price based on Processor and Brand
    # This sets the "market segment" of the phone.
    
    # Processor contribution
    processor_base = {
        1: 7000,   # Budget
        2: 12000,  # Mid-Range
        3: 22000,  # High-End
        4: 35000   # Flagship
    }.get(specs['processor_tier'], 12000)
    
    # Brand contribution (applied as a multiplier)
    brand_multiplier = {
        1: 0.95,  # Budget Brands (slight discount)
        2: 1.05,  # Mid-Range (standard)
        3: 1.20   # Premium (strong markup)
    }.get(specs['brand_tier'], 1.0)
    
    # Start our calculation
    price = processor_base * brand_multiplier

    # 2. Add value for other key components
    
    # RAM
    ram_gb = specs['ram'] / 1000
    if ram_gb <= 4:
        price += 1000
    elif ram_gb == 6:
        price += 2500
    elif ram_gb == 8:
        price += 4500
    elif ram_gb == 12:
        price += 7000
    else: # 16GB+
        price += 9000

    # Storage
    storage_gb = specs['storage']
    if storage_gb <= 64:
        price += 500
    elif storage_gb == 128:
        price += 2000
    elif storage_gb == 256:
        price += 4500
    else: # 512GB+
        price += 8000

    # Display Quality
    if specs['has_amoled']:
        price += 3000
        
    if specs['refresh_rate'] >= 120:
        price += 2500
    elif specs['refresh_rate'] >= 90:
        price += 1000

    # Camera Quality (with diminishing returns)
    main_cam = specs['main_camera']
    if main_cam >= 100:
        price += 5000
    elif main_cam >= 50:
        price += 3000
    elif main_cam >= 32:
        price += 1500

    # Other Features
    if specs['has_5g']:
        price += 2000
        
    if specs['battery'] >= 5000:
        price += 1000

    # 3. Final Bucketing and Formatting
    # Round the final price to a typical "999" market price
    
    if price < 12000:
        final_price = 10999
        price_range = "₹9,000 - ₹13,000"
        price_category = "Budget"
        reasoning = "A solid budget-friendly phone for essential tasks."
    elif price < 20000:
        final_price = 17999
        price_range = "₹15,000 - ₹22,000"
        price_category = "Mid-Range"
        reasoning = "Excellent balance of performance and features for the price."
    elif price < 35000:
        final_price = 29999
        price_range = "₹25,000 - ₹38,000"
        price_category = "Premium"
        reasoning = "High-end specs and premium features for a near-flagship experience."
    else:
        final_price = 49999 if price < 55000 else 64999
        price_range = "₹40,000+"
        price_category = "Flagship"
        reasoning = "Top-tier specifications offering the best performance and features."

    return final_price, price_range, reasoning, price_category


def get_specs_summary(specs):
    ram_gb = specs['ram'] / 1000
    
    # Cleanly handle RAM display (e.g., 4.0GB -> 4GB)
    if ram_gb.is_integer():
        ram_display = f"{int(ram_gb)}GB"
    else:
        ram_display = f"{ram_gb}GB"
        
    return {
        "RAM": ram_display,
        "Storage": f"{specs['storage']}GB",
        "Battery": f"{specs['battery']}mAh",
        "Camera": f"{specs['main_camera']}MP + {specs['front_camera']}MP",
        "Display": f"{specs['display_size']}″",
        "Refresh Rate": f"{specs['refresh_rate']}Hz",
        "5G": "Yes" if specs['has_5g'] else "No",
        "Display Type": "AMOLED" if specs['has_amoled'] else "LCD"
    }