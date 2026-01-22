import polars as pl
from config import *
import shutil

def seed_data():
    print("Seeding dummy data for V4 Local Mode...")
    
    PROCESSED_DATA_DIR.mkdir(parents=True, exist_ok=True)
    
    # 1. User Features (The "Profile")
    # We need: handle, current_rating, roll_acc_20, roll_ok_diff_20, time
    print("Seeding 'tourist' profile...")
    user_features = pl.DataFrame({
        COL_HANDLE: ["tourist"],
        COL_TIMESTAMP: [1700000000],
        COL_USER_RATING: [1920.0],
        "roll_acc_20": [0.85],
        "roll_ok_diff_20": [2100.0]
    })
    # Cast to match schema if needed, but parquet handles inference well usually.
    # Ensure types match what recommender expects.
    user_features.write_parquet(PROCESSED_DATA_DIR / "user_features.parquet")
    
    # 2. Causal Effects (The "Recommendations")
    # We need: problem_id, att_score, att_probability_uplift, p_value, total_treated_samples, estimated_difficulty
    print("Seeding recommendations...")
    causal_effects = pl.DataFrame({
        COL_PROBLEM_ID: ["1552E", "1705C", "1462F", "1623C", "1709E"],
        "att_score": [42.5, 37.1, 61.2, 58.4, 55.0],
        "att_probability_uplift": [0.18, 0.15, 0.22, 0.20, 0.19],
        "p_value": [0.001, 0.005, 0.0001, 0.0002, 0.001],
        "total_treated_samples": [240, 180, 450, 300, 280],
        "estimated_difficulty": [1600.0, 1700.0, 1500.0, 1600.0, 1700.0]
    })
    causal_effects.write_parquet(PROCESSED_DATA_DIR / "causal_att_effects.parquet")
    
    # 3. Problem Metadata (Needed for joins)
    print("Seeding metadata...")
    meta = pl.DataFrame({
        COL_PROBLEM_ID: ["1552E", "1705C", "1462F", "1623C", "1709E"],
        "estimated_difficulty": [1600.0, 1700.0, 1500.0, 1600.0, 1700.0],
        "acceptance_rate": [0.45, 0.38, 0.55, 0.42, 0.39]
    })
    meta.write_parquet(PROCESSED_DATA_DIR / "problem_metadata.parquet")
    
    # 4. Survival & Sequence (Optional, but good for "Why this?")
    print("Seeding secondary stats...")
    survival = pl.DataFrame({
        COL_PROBLEM_ID: ["1552E", "1705C", "1462F", "1623C", "1709E"],
        "median_time_to_improve": [250.0, 300.0, 150.0, 200.0, 220.0], # subs, not days
        "hazard_ratio": [1.5, 1.3, 1.8, 1.6, 1.4]
    })
    survival.write_parquet(PROCESSED_DATA_DIR / "survival_effects.parquet")
    
    # 5. Cohort Examples (Similar Users)
    print("Seeding cohort examples...")
    cohorts = pl.DataFrame({
        COL_HANDLE: ["user_123", "algo_guy", "cf_runner", "coder_x", "rank_up"],
        COL_PROBLEM_ID: ["1552E", "1552E", "1552E", "1705C", "1705C"],
        "rating_before": [1890, 1910, 1865, 1750, 1780],
        "rating_after": [1938, 1952, 1905, 1800, 1830],
        "rating_gain": [48, 42, 40, 50, 50]
    })
    cohorts.write_parquet(PROCESSED_DATA_DIR / "cohort_examples.parquet")

    print("Success! Dummy data seeded.")

if __name__ == "__main__":
    seed_data()
