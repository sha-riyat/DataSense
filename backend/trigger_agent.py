import os
from dotenv import load_dotenv
from agent import decide_components

load_dotenv()

mock_profile = {
    "row_count": 100,
    "column_count": 2,
    "columns": [
        {"name": "date", "type": "datetime64[ns]", "category": "date"},
        {"name": "sales", "type": "float64", "category": "numeric"}
    ],
    "chart_data": {
        "timeseries": {
            "date_col": "date",
            "value_col": "sales",
            "data": [{"date": "2023-01-01", "sales": 100}]
        }
    }
}

try:
    print("Calling decide_components...")
    result = decide_components(mock_profile)
    print("Success!")
except Exception as e:
    print(f"Main Error: {e}")
