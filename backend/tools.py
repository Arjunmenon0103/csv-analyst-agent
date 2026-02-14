import pandas as pd
import json
from typing import Dict, Any

class DataTools:
    def __init__(self, csv_path: str):
        self.df = pd.read_csv(csv_path)
        self.csv_path = csv_path
    
    def describe_data(self) -> Dict[str, Any]:
        """Returns schema, shape, and sample rows of the dataset."""
        return {
            "columns": list(self.df.columns),
            "dtypes": {col: str(dtype) for col, dtype in self.df.dtypes.items()},
            "shape": {"rows": len(self.df), "columns": len(self.df.columns)},
            "sample_rows": self.df.head(5).to_dict(orient='records'),
            "null_counts": self.df.isnull().sum().to_dict()
        }
    
    def run_analysis(self, code: str) -> Dict[str, Any]:
        """Executes pandas code and returns the result."""
        try:
            df = self.df
            result = eval(code)
            
            if isinstance(result, pd.DataFrame):
                return {
                    "type": "dataframe",
                    "data": result.head(100).to_dict(orient='records'),
                    "shape": {"rows": len(result), "columns": len(result.columns)}
                }
            elif isinstance(result, pd.Series):
                # Convert to dict with string keys to ensure JSON serializable
                series_dict = result.head(100).to_dict()
                # Handle tuple keys (from groupby operations)
                safe_dict = {str(k): v for k, v in series_dict.items()}
                return {
                    "type": "series",
                    "data": safe_dict
                }
            else:
                return {
                    "type": "value",
                    "data": str(result)
                }
        except Exception as e:
            return {
                "type": "error",
                "error": str(e)
            }
    
    def create_chart(self, chart_type: str, x_column: str, y_column: str = None, agg_func: str = None) -> Dict[str, Any]:
        """Generates chart data for visualization."""
        try:
            if chart_type == "bar" and agg_func:
                data = self.df.groupby(x_column)[y_column].agg(agg_func).reset_index()
                return {
                    "type": "bar",
                    "data": data.to_dict(orient='records'),
                    "x": x_column,
                    "y": y_column
                }
            elif chart_type == "line":
                data = self.df[[x_column, y_column]].dropna()
                return {
                    "type": "line",
                    "data": data.to_dict(orient='records'),
                    "x": x_column,
                    "y": y_column
                }
            elif chart_type == "pie":
                data = self.df[x_column].value_counts().reset_index()
                data.columns = ['name', 'value']
                return {
                    "type": "pie",
                    "data": data.to_dict(orient='records')
                }
            else:
                return {"type": "error", "error": f"Unsupported chart type: {chart_type}"}
        except Exception as e:
            return {"type": "error", "error": str(e)}
    
    def filter_data(self, condition: str) -> Dict[str, Any]:
        """Filters the dataframe based on a condition."""
        try:
            df = self.df
            filtered = df.query(condition)
            return {
                "type": "dataframe",
                "data": filtered.head(100).to_dict(orient='records'),
                "shape": {"rows": len(filtered), "columns": len(filtered.columns)}
            }
        except Exception as e:
            return {"type": "error", "error": str(e)}
