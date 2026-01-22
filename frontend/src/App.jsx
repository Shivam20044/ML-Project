import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import gsap from "gsap";
import { 
  Cpu, 
  HardDrive, 
  Smartphone, 
  Camera, 
  Zap, 
  ScanLine,
  Activity,
  ChevronLeft
} from "lucide-react";
import "./styles.css"; // Ensure this matches your CSS filename

const SmartPhoneAnalyzer = () => {
  // --- State Management ---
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
    brand_tier: 2
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("specs");
  
  // --- Refs for GSAP ---
  const containerRef = useRef(null);
  const priceTextRef = useRef(null);
  const overlayRef = useRef(null);
  const resultRef = useRef(null);

  // --- Initial Entrance Animation ---
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".header-content", {
        y: -50,
        opacity: 0,
        duration: 1,
        ease: "power3.out"
      });
      
      gsap.from(".tab-nav", {
        y: 20,
        opacity: 0,
        duration: 0.8,
        delay: 0.3,
        ease: "power2.out"
      });

      // Animate spec sections staggering in
      gsap.from(".spec-section", {
        y: 50,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        delay: 0.5,
        ease: "back.out(1.7)"
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  // --- Price Counter Animation ---
  useEffect(() => {
    if (activeTab === "result" && result && priceTextRef.current) {
      // Create a proxy object to animate the number value
      const proxy = { val: 0 }; 
      gsap.to(proxy, {
        val: result.estimated_price,
        duration: 2,
        ease: "power4.out",
        onUpdate: () => {
          if (priceTextRef.current) {
            priceTextRef.current.innerText = "₹" + Math.floor(proxy.val).toLocaleString();
          }
        }
      });

      gsap.from(".result-details", {
        opacity: 0,
        y: 30,
        duration: 1,
        delay: 0.5
      });
    }
  }, [activeTab, result]);

  // --- Functions ---
  const updateSpec = (key, value) => {
    setSpecs(prev => ({ ...prev, [key]: Number(value) }));
  };

  const analyzePhone = async () => {
    setLoading(true);
    setResult(null);

    // GSAP Loading Animation
    gsap.to(overlayRef.current, { display: "flex", opacity: 1, duration: 0.3 });

    try {
      // Simulate slight delay for dramatic effect if local backend is too fast
      const [response] = await Promise.all([
        axios.post("http://localhost:8000/analyze", specs),
        new Promise(resolve => setTimeout(resolve, 1500)) // Minimum 1.5s loading
      ]);
      
      setResult(response.data);
      
      // Fade out overlay then switch tab
      gsap.to(overlayRef.current, { 
        opacity: 0, 
        duration: 0.3, 
        onComplete: () => {
          gsap.set(overlayRef.current, { display: "none" });
          setActiveTab("result");
        }
      });
      
    } catch (error) {
      console.error("Analysis failed:", error);
      alert("Analysis failed. Please check if backend is running.");
      gsap.to(overlayRef.current, { display: "none", opacity: 0 });
    }
    setLoading(false);
  };

  // --- Data Options ---
  const specOptions = {
    ram: [
      { value: 4000, label: "4GB" }, { value: 6000, label: "6GB" },
      { value: 8000, label: "8GB" }, { value: 12000, label: "12GB" },
      { value: 16000, label: "16GB" }
    ],
    storage: [
      { value: 64, label: "64GB" }, { value: 128, label: "128GB" },
      { value: 256, label: "256GB" }, { value: 512, label: "512GB" }
    ],
    battery: [
      { value: 4000, label: "4000mAh" }, { value: 5000, label: "5000mAh" },
      { value: 6000, label: "6000mAh" }
    ],
    main_camera: [
      { value: 12, label: "12MP" }, { value: 32, label: "32MP" },
      { value: 50, label: "50MP" }, { value: 108, label: "108MP" }
    ],
    front_camera: [
      { value: 8, label: "8MP" }, { value: 16, label: "16MP" },
      { value: 32, label: "32MP" }
    ],
    display_size: [
      { value: 6.1, label: "6.1″" }, { value: 6.5, label: "6.5″" },
      { value: 6.7, label: "6.7″" }, { value: 6.9, label: "6.9″" }
    ],
    refresh_rate: [
      { value: 60, label: "60Hz" }, { value: 90, label: "90Hz" },
      { value: 120, label: "120Hz" }, { value: 144, label: "144Hz" }
    ],
    processor_tier: [
      { value: 1, label: "Budget" }, { value: 2, label: "Mid" },
      { value: 3, label: "High" }, { value: 4, label: "Flagship" }
    ],
    brand_tier: [
      { value: 1, label: "Budget" }, { value: 2, label: "Mid" },
      { value: 3, label: "Premium" }
    ]
  };

  return (
    <div className="app-wrapper" ref={containerRef}>
      
      {/* Scanning Overlay */}
      <div className="scanning-overlay" ref={overlayRef} style={{ display: 'none', opacity: 0 }}>
        <div className="scanner-line"></div>
        <div className="loading-text">CALCULATING MARKET VALUE...</div>
      </div>

      <header className="main-header">
        <div className="header-content">
          <div className="logo-badge">AI v2.0</div>
          <h1>Device Valuation Engine</h1>
          <p>Next-Gen Price Prediction Algorithm</p>
        </div>
      </header>

      <div className="glass-container">
        <nav className="tab-nav">
          <button 
            className={activeTab === "specs" ? "active" : ""}
            onClick={() => setActiveTab("specs")}
          >
            SYSTEM CONFIG
          </button>
          <button 
            className={activeTab === "result" ? "active" : ""}
            onClick={() => setActiveTab("result")}
            disabled={!result}
          >
            ANALYSIS REPORT
          </button>
        </nav>

        <div className="content-area">
          {activeTab === "specs" && (
            <div className="specs-panel">
              <div className="specs-grid">
                
                {/* --- Performance --- */}
                <div className="spec-section">
                  <h3><Cpu className="icon-glow" size={24} /> Performance Core</h3>
                  <div className="control-group">
                    <label>RAM Memory</label>
                    <div className="tech-selector">
                      {specOptions.ram.map(opt => (
                        <button key={opt.value} 
                          className={specs.ram === opt.value ? 'selected' : ''}
                          onClick={() => updateSpec('ram', opt.value)}>{opt.label}</button>
                      ))}
                    </div>
                  </div>
                  <div className="control-group">
                    <label>Processor Tier</label>
                    <div className="tech-selector">
                      {specOptions.processor_tier.map(opt => (
                        <button key={opt.value}
                          className={specs.processor_tier === opt.value ? 'selected' : ''}
                          onClick={() => updateSpec('processor_tier', opt.value)}>{opt.label}</button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* --- Storage & Brand --- */}
                <div className="spec-section">
                  <h3><HardDrive className="icon-glow" size={24} /> Storage & Brand</h3>
                  <div className="control-group">
                    <label>Storage Capacity</label>
                    <div className="tech-selector">
                      {specOptions.storage.map(opt => (
                        <button key={opt.value}
                          className={specs.storage === opt.value ? 'selected' : ''}
                          onClick={() => updateSpec('storage', opt.value)}>{opt.label}</button>
                      ))}
                    </div>
                  </div>
                  <div className="control-group">
                    <label>Brand Segment</label>
                    <div className="tech-selector">
                      {specOptions.brand_tier.map(opt => (
                        <button key={opt.value}
                          className={specs.brand_tier === opt.value ? 'selected' : ''}
                          onClick={() => updateSpec('brand_tier', opt.value)}>{opt.label}</button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* --- Display --- */}
                <div className="spec-section">
                  <h3><Smartphone className="icon-glow" size={24} /> Visual Interface</h3>
                  <div className="control-group">
                    <label>Screen Size</label>
                    <div className="tech-selector">
                      {specOptions.display_size.map(opt => (
                        <button key={opt.value}
                          className={specs.display_size === opt.value ? 'selected' : ''}
                          onClick={() => updateSpec('display_size', opt.value)}>{opt.label}</button>
                      ))}
                    </div>
                  </div>
                  <div className="control-group">
                    <label>Refresh Rate</label>
                    <div className="tech-selector">
                      {specOptions.refresh_rate.map(opt => (
                        <button key={opt.value}
                          className={specs.refresh_rate === opt.value ? 'selected' : ''}
                          onClick={() => updateSpec('refresh_rate', opt.value)}>{opt.label}</button>
                      ))}
                    </div>
                  </div>
                  <div className="toggle-row">
                    <label className={`tech-toggle ${specs.has_amoled ? 'active' : ''}`}>
                      <input type="checkbox" checked={specs.has_amoled === 1}
                        onChange={(e) => updateSpec('has_amoled', e.target.checked ? 1 : 0)}/>
                      <span className="toggle-indicator"></span>
                      AMOLED Panel
                    </label>
                    <label className={`tech-toggle ${specs.has_5g ? 'active' : ''}`}>
                      <input type="checkbox" checked={specs.has_5g === 1}
                        onChange={(e) => updateSpec('has_5g', e.target.checked ? 1 : 0)}/>
                      <span className="toggle-indicator"></span>
                      5G Connectivity
                    </label>
                  </div>
                </div>

                 {/* --- Camera & Battery --- */}
                 <div className="spec-section">
                  <h3><Camera className="icon-glow" size={24} /> Optics & Power</h3>
                  <div className="control-group">
                    <label>Main Sensor</label>
                    <div className="tech-selector">
                      {specOptions.main_camera.map(opt => (
                        <button key={opt.value}
                          className={specs.main_camera === opt.value ? 'selected' : ''}
                          onClick={() => updateSpec('main_camera', opt.value)}>{opt.label}</button>
                      ))}
                    </div>
                  </div>
                  <div className="control-group">
                    <label>Battery Capacity</label>
                    <div className="tech-selector">
                      {specOptions.battery.map(opt => (
                        <button key={opt.value}
                          className={specs.battery === opt.value ? 'selected' : ''}
                          onClick={() => updateSpec('battery', opt.value)}>{opt.label}</button>
                      ))}
                    </div>
                  </div>
                </div>

              </div>

              <button className="cyber-button analyze" onClick={analyzePhone}>
                <div className="btn-content-wrapper">
                    <ScanLine className="btn-icon" /> 
                    <span>INITIATE ANALYSIS</span>
                </div>
                <div className="glitch-effect"></div>
              </button>
            </div>
          )}

          {activeTab === "result" && result && (
            <div className="results-panel" ref={resultRef}>
              <div className="price-dashboard">
                <div className={`price-circle ${result.price_category.toLowerCase()}`}>
                  <span className="currency-label">ESTIMATED VALUE</span>
                  <div className="price-value" ref={priceTextRef}>₹0</div>
                  <div className="price-tag">{result.price_range}</div>
                  <div className="category-badge">{result.price_category}</div>
                </div>
              </div>

              <div className="result-details">
                <div className="info-card">
                  <h4><Activity size={20} style={{display:'inline', marginRight:'8px'}}/> MARKET INTELLIGENCE</h4>
                  <p>{result.reasoning}</p>
                </div>
                
                <div className="info-card specs-summary">
                  <h4><Zap size={20} style={{display:'inline', marginRight:'8px'}}/> SYSTEM SPECS</h4>
                  <ul>
                    {Object.entries(result.specs_summary || {}).map(([key, value]) => (
                       <li key={key}>
                         <span>{key.replace(/_/g, ' ')}</span>
                         <strong>{value}</strong>
                       </li>
                    ))}
                  </ul>
                </div>
              </div>

              <button className="cyber-button back" onClick={() => setActiveTab("specs")}>
                <div className="btn-content-wrapper">
                    <ChevronLeft className="btn-icon" />
                    MODIFY CONFIGURATION
                </div>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SmartPhoneAnalyzer;