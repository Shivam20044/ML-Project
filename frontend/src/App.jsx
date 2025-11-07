import React, { useState } from "react";
import axios from "axios";

const SmartPhoneAnalyzer = () => {
  const [specs, setSpecs] = useState({
    ram: 8000,
    storage: 128,
    battery: 5000,
    main_camera: 50,
    front_camera: 32,
    display_size: 6.7,
    refresh_rate: 120,
    processor_tier: 2,
    has_5g: 1,
    has_amoled: 1,
    // has_high_refresh: 1,  <-- REMOVED (Redundant)
    brand_tier: 2
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("specs");

  const updateSpec = (key, value) => {
    setSpecs(prev => ({ ...prev, [key]: Number(value) }));
  };

  const analyzePhone = async () => {
    setLoading(true);
    setResult(null); // Clear previous result
    try {
      const response = await axios.post("http://localhost:8000/analyze", specs);
      setResult(response.data);
      setActiveTab("result");
    } catch (error) {
      console.error("Analysis failed:", error);
      alert("Analysis failed. Please check if backend is running.");
    }
    setLoading(false);
  };

  const PriceCard = ({ price, range, category, confidence }) => (
    <div className={`price-card ${category.toLowerCase()}`}>
      <div className="price-main">₹{price.toLocaleString()}</div>
      <div className="price-range">{range}</div>
      <div className="price-category">{category}</div>
      <div className="confidence-badge">{confidence}% Confidence (Model Base)</div>
    </div>
  );

  const SpecificationSection = ({ title, children }) => (
    <div className="spec-section">
      <h3>{title}</h3>
      {children}
    </div>
  );

  // ... (specOptions object remains exactly the same) ...
  const specOptions = {
    ram: [
      { value: 4000, label: "4GB", desc: "Basic multitasking" },
      { value: 6000, label: "6GB", desc: "Smooth performance" },
      { value: 8000, label: "8GB", desc: "Great for gaming" },
      { value: 12000, label: "12GB", desc: "Power user" },
      { value: 16000, label: "16GB", desc: "Flagship level" }
    ],
    storage: [
      { value: 64, label: "64GB", desc: "Essential storage" },
      { value: 128, label: "128GB", desc: "Comfortable space" },
      { value: 256, label: "256GB", desc: "Plenty of space" },
      { value: 512, label: "512GB", desc: "Content creator" }
    ],
    battery: [
      { value: 4000, label: "4000mAh", desc: "All day usage" },
      { value: 5000, label: "5000mAh", desc: "Heavy usage" },
      { value: 6000, label: "6000mAh", desc: "Power battery" }
    ],
    main_camera: [
      { value: 12, label: "12MP", desc: "Good quality" },
      { value: 32, label: "32MP", desc: "Great photos" },
      { value: 50, label: "50MP", desc: "Pro level" },
      { value: 108, label: "108MP", desc: "Photography flagship" }
    ],
    front_camera: [
      { value: 8, label: "8MP", desc: "Basic selfies" },
      { value: 16, label: "16MP", desc: "Good selfies" },
      { value: 32, label: "32MP", desc: "Great selfies" }
    ],
    display_size: [
      { value: 6.1, label: "6.1″", desc: "Compact" },
      { value: 6.5, label: "6.5″", desc: "Standard" },
      { value: 6.7, label: "6.7″", desc: "Large" },
      { value: 6.9, label: "6.9″", desc: "Max size" }
    ],
    refresh_rate: [
      { value: 60, label: "60Hz", desc: "Standard" },
      { value: 90, label: "90Hz", desc: "Smooth" },
      { value: 120, label: "120Hz", desc: "Ultra smooth" },
      { value: 144, label: "144Hz", desc: "Gaming" }
    ],
    processor_tier: [
      { value: 1, label: "Budget", desc: "Essential performance" },
      { value: 2, label: "Mid-Range", desc: "Great performance" },
      { value: 3, label: "High-End", desc: "Premium performance" },
      { value: 4, label: "Flagship", desc: "Best performance" }
    ],
    brand_tier: [
      { value: 1, label: "Budget Brands", desc: "Realme, Redmi, Poco" },
      { value: 2, label: "Mid-Range", desc: "Samsung A, Vivo, Oppo" },
      { value: 3, label: "Premium", desc: "Samsung S, OnePlus, Google" }
    ]
  };

  return (
    <div className="smart-analyzer">
      <header className="analyzer-header">
        <div className="header-content">
          <h1>Smart Price Analyzer</h1>
          <p>Get an AI-powered price estimate for your phone's specs.</p>
        </div>
      </header>

      <div className="analyzer-container">
        <nav className="tab-nav">
          <button 
            className={activeTab === "specs" ? "active" : ""}
            onClick={() => setActiveTab("specs")}
          >
            Specifications
          </button>
          <button 
            className={activeTab === "result" ? "active" : ""}
            onClick={() => setActiveTab("result")}
            disabled={!result}
          >
            Analysis Result
          </button>
        </nav>

        <div className="content-area">
          {activeTab === "specs" && (
            <div className="specs-panel">
              <div className="specs-grid">
                
                {/* ... Performance, Camera, Display, Battery Sections ... */}
                {/* All these JSX sections remain exactly the same */}
                <SpecificationSection title="📊 Performance">
                  {/* RAM Group */}
                  <div className="option-group">
                    <label>RAM</label>
                    <div className="button-grid">
                      {specOptions.ram.map(opt => (
                        <button
                          key={opt.value}
                          className={specs.ram === opt.value ? 'active' : ''}
                          onClick={() => updateSpec('ram', opt.value)}
                        >
                          <strong>{opt.label}</strong>
                          <span>{opt.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  {/* Storage Group */}
                  <div className="option-group">
                    <label>Storage</label>
                    <div className="button-grid">
                      {specOptions.storage.map(opt => (
                        <button
                          key={opt.value}
                          className={specs.storage === opt.value ? 'active' : ''}
                          onClick={() => updateSpec('storage', opt.value)}
                        >
                          <strong>{opt.label}</strong>
                          <span>{opt.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  {/* Processor Group */}
                  <div className="option-group">
                    <label>Processor Tier</label>
                    <div className="button-grid">
                      {specOptions.processor_tier.map(opt => (
                        <button
                          key={opt.value}
                          className={specs.processor_tier === opt.value ? 'active' : ''}
                          onClick={() => updateSpec('processor_tier', opt.value)}
                        >
                          <strong>{opt.label}</strong>
                          <span>{opt.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </SpecificationSection>

                <SpecificationSection title="📷 Camera System">
                  {/* Main Camera Group */}
                  <div className="option-group">
                    <label>Main Camera</label>
                    <div className="button-grid">
                      {specOptions.main_camera.map(opt => (
                        <button
                          key={opt.value}
                          className={specs.main_camera === opt.value ? 'active' : ''}
                          onClick={() => updateSpec('main_camera', opt.value)}
                        >
                          <strong>{opt.label}</strong>
                          <span>{opt.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  {/* Front Camera Group */}
                  <div className="option-group">
                    <label>Front Camera</label>
                    <div className="button-grid">
                      {specOptions.front_camera.map(opt => (
                        <button
                          key={opt.value}
                          className={specs.front_camera === opt.value ? 'active' : ''}
                          onClick={() => updateSpec('front_camera', opt.value)}
                        >
                          <strong>{opt.label}</strong>
                          <span>{opt.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </SpecificationSection>

                <SpecificationSection title="🖥️ Display">
                  {/* Display Size Group */}
                  <div className="option-group">
                    <label>Display Size</label>
                    <div className="button-grid">
                      {specOptions.display_size.map(opt => (
                        <button
                          key={opt.value}
                          className={specs.display_size === opt.value ? 'active' : ''}
                          onClick={() => updateSpec('display_size', opt.value)}
                        >
                          <strong>{opt.label}</strong>
                          <span>{opt.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  {/* Refresh Rate Group */}
                  <div className="option-group">
                    <label>Refresh Rate</label>
                    <div className="button-grid">
                      {specOptions.refresh_rate.map(opt => (
                        <button
                          key={opt.value}
                          className={specs.refresh_rate === opt.value ? 'active' : ''}
                          onClick={() => updateSpec('refresh_rate', opt.value)}
                        >
                          <strong>{opt.label}</strong>
                          <span>{opt.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </SpecificationSection>

                <SpecificationSection title="🔋 Battery & Features">
                  {/* Battery Group */}
                  <div className="option-group">
                    <label>Battery Capacity</label>
                    <div className="button-grid">
                      {specOptions.battery.map(opt => (
                        <button
                          key={opt.value}
                          className={specs.battery === opt.value ? 'active' : ''}
                          onClick={() => updateSpec('battery', opt.value)}
                        >
                          <strong>{opt.label}</strong>
                          <span>{opt.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  {/* Brand Group */}
                  <div className="option-group">
                    <label>Brand Tier</label>
                    <div className="button-grid">
                      {specOptions.brand_tier.map(opt => (
                        <button
                          key={opt.value}
                          className={specs.brand_tier === opt.value ? 'active' : ''}
                          onClick={() => updateSpec('brand_tier', opt.value)}
                        >
                          <strong>{opt.label}</strong>
                          <span>{opt.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </SpecificationSection>

                <SpecificationSection title="🚀 Advanced Features">
                  <div className="toggle-group">
                    <label className="toggle-item">
                      <input
                        type="checkbox"
                        checked={specs.has_5g === 1}
                        onChange={(e) => updateSpec('has_5g', e.target.checked ? 1 : 0)}
                      />
                      <span>5G Connectivity</span>
                    </label>
                    <label className="toggle-item">
                      <input
                        type="checkbox"
                        checked={specs.has_amoled === 1}
                        onChange={(e) => updateSpec('has_amoled', e.target.checked ? 1 : 0)}
                      />
                      <span>AMOLED Display</span>
                    </label>
                    {/* CHECKBOX FOR HIGH REFRESH RATE REMOVED */}
                  </div>
                </SpecificationSection>
              </div>

              <button 
                className="analyze-btn"
                onClick={analyzePhone}
                disabled={loading}
              >
                {loading ? "🔄 Analyzing..." : " Analyze Price"}
              </button>
            </div>
          )}

          {/* ... (Results Panel JSX remains exactly the same) ... */}
          {activeTab === "result" && result && (
            <div className="results-panel">
              <div className="result-header">
                <PriceCard
                  price={result.estimated_price}
                  range={result.price_range}
                  category={result.price_category}
                  confidence={result.confidence}
                />
              </div>

              <div className="result-details">
                <div className="detail-card">
                  <h3>📋 Specifications Summary</h3>
                  <div className="specs-list">
                    {Object.entries(result.specs_summary || {}).map(([key, value]) => (
                      <div key={key} className="spec-item">
                        <span className="spec-label">{key.replace('_', ' ')}:</span>
                        <span className="spec-value">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="detail-card">
                  <h3>💡 Market Analysis</h3>
                  <p className="reasoning">{result.reasoning}</p>
                  
                  <div className="market-tips">
                    <h4>💎 What you're getting:</h4>
                    <ul>
                      {result.price_category === "Budget" && (
                        <>
                          <li>Reliable daily performance</li>
                          <li>Good battery life</li>
                          <li>Essential features</li>
                        </>
                      )}
                      {result.price_category === "Mid-Range" && (
                        <>
                          <li>Excellent performance</li>
                          <li>Great camera quality</li>
                          <li>Premium features</li>
                        </>
                      )}
                      {result.price_category === "Premium" && (
                        <>
                          <li>Top-tier performance</li>
                          <li>Professional camera</li>
                          <li>Premium build quality</li>
                        </>
                      )}
                      {result.price_category === "Flagship" && (
                        <>
                          <li>Best-in-class performance</li>
                          <li>Cutting-edge features</li>
                          <li>Premium materials</li>
                        </>
                      )}
                    </ul>
                  </div>
                </div>
              </div>

              <button 
                className="back-btn"
                onClick={() => setActiveTab("specs")}
              >
                ← Modify Specifications
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SmartPhoneAnalyzer;
//uvicorn app:app --reload --port 8000