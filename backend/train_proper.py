"""
Smart phone price prediction training
"""
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report
import joblib

def main():
    # Load dataset
    df = pd.read_csv('mobile_price.csv')
    
    if 'price_range' not in df.columns:
        price_cols = [c for c in df.columns if 'price' in c.lower()]
        if price_cols:
            df = df.rename(columns={price_cols[0]: 'price_range'})
    
    # Select most relevant features
    important_features = [
        'ram', 'battery_power', 'px_width', 'px_height', 
        'int_memory', 'pc', 'fc', 'mobile_wt', 'n_cores'
    ]
    
    X = df[important_features]
    y = df['price_range']
    
    # Train model
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    
    model = RandomForestClassifier(
        n_estimators=150,
        max_depth=12,
        min_samples_split=8,
        random_state=42,
        class_weight='balanced'
    )
    
    model.fit(X_train, y_train)
    
    # Evaluate
    pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, pred)
    print(f"🤖 Smart Model Accuracy: {accuracy:.4f}")
    print(classification_report(y_test, pred))
    
    # Save model
    joblib.dump({'model': model, 'columns': important_features}, 'model.joblib')
    print("✅ Smart model trained and saved successfully")

if __name__ == "__main__":
    main()