
import os
import sys
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report
import joblib
import requests
from pathlib import Path

LOCAL_PATH = Path('mobile_price.csv')
MODEL_PATH = Path('model.joblib')
MIRROR_URL = "https://raw.githubusercontent.com/Datamanim/datarepo/main/mobile/train.csv"

def download_mirror(dest: Path):
    print("Attempting to download dataset from mirror:")
    print(" ", MIRROR_URL)
    try:
        r = requests.get(MIRROR_URL, timeout=15)
        if r.status_code != 200:
            print(f"Download returned status {r.status_code}.")
            return False
        text = r.content
        # simple check for HTML/error
        head = text[:256].decode('utf-8', 'ignore').lstrip()
        if head.startswith('<') or '404' in head:
            print("Mirror download looks like an HTML/error page.")
            return False
        with open(dest, 'wb') as f:
            f.write(text)
        print("Saved dataset to:", dest)
        return True
    except Exception as e:
        print("Download failed:", e)
        return False

def load_csv(path: Path):
    try:
        df = pd.read_csv(path)
        return df
    except Exception as e:
        print("Failed to read CSV:", e)
        return None

def main():
    # 1) Ensure dataset is present
    if not LOCAL_PATH.exists() or LOCAL_PATH.stat().st_size < 200:
        print(f"Local file {LOCAL_PATH} not found or too small.")
        ok = download_mirror(LOCAL_PATH)
        if not ok:
            print("\nCould not fetch dataset automatically.")
            print("Options:")
            print("  - Manually download the CSV from the mirror URL or from Kaggle and save as 'mobile_price.csv' in this folder.")
            print("Mirror URL (public raw):", MIRROR_URL)
            print("Kaggle dataset page: https://www.kaggle.com/datasets/iabhishekofficial/mobile-price-classification")
            sys.exit(1)

    # 2) Load CSV and inspect columns
    df = load_csv(LOCAL_PATH)
    if df is None:
        sys.exit(1)

    print("Columns found:", df.columns.tolist())
    if 'price_range' not in df.columns:
        # try to auto-detect a 'price' column and rename
        found = [c for c in df.columns if 'price' in c.lower()]
        if found:
            print(f"Auto-detected target column '{found[0]}'. Renaming to 'price_range'.")
            df = df.rename(columns={found[0]: 'price_range'})
        else:
            print("ERROR: No 'price_range' column found. Please check the CSV file.")
            sys.exit(1)

    # 3) Prepare features and target
    y = df['price_range']
    X = df.drop(columns=['price_range'])

    # keep numeric columns only (dataset is numeric), fallback to get_dummies if needed
    X_numeric = X.select_dtypes(include=[np.number]).copy()
    if X_numeric.shape[1] == 0:
        print("No numeric columns found — converting with get_dummies().")
        X_numeric = pd.get_dummies(X).fillna(0)

    X_numeric = X_numeric.fillna(0)

    # 4) Train/test split
    try:
        X_train, X_test, y_train, y_test = train_test_split(
            X_numeric, y, test_size=0.2, random_state=42, stratify=y
        )
    except Exception as e:
        print("Warning: stratified split failed (maybe labels not balanced). Doing a simple random split. Error:", e)
        X_train, X_test, y_train, y_test = train_test_split(
            X_numeric, y, test_size=0.2, random_state=42
        )

    # 5) Train model
    print(f"Training RandomForest on {X_train.shape[0]} rows and {X_train.shape[1]} features...")
    model = RandomForestClassifier(n_estimators=200, random_state=42, class_weight='balanced')
    model.fit(X_train, y_train)

    # 6) Evaluate
    pred = model.predict(X_test)
    print("Accuracy:", round(accuracy_score(y_test, pred), 4))
    print(classification_report(y_test, pred))

    # 7) Save model and columns order
    joblib.dump({'model': model, 'columns': X_numeric.columns.tolist()}, MODEL_PATH)
    print("Saved model to", MODEL_PATH)

if __name__ == "__main__":
    main()
