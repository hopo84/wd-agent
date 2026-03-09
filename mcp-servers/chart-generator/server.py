#!/usr/bin/env python3
"""
Chart Generator MCP Server
Provides tools for creating various types of charts
"""

import json
import sys
from datetime import datetime
from pathlib import Path
import matplotlib.pyplot as plt
import seaborn as sns
import pandas as pd

class ChartGeneratorServer:
    def __init__(self):
        self.output_dir = Path("workspace/outputs")
        self.output_dir.mkdir(parents=True, exist_ok=True)
        
        # Set style
        plt.style.use('seaborn-v0_8-darkgrid')
        sns.set_palette("husl")
        
        self.tools = [
            {
                "name": "generate_chart",
                "description": "Generate a chart from data",
                "inputSchema": {
                    "type": "object",
                    "properties": {
                        "data": {"type": "object"},
                        "chart_type": {
                            "type": "string",
                            "enum": ["bar", "line", "pie", "scatter", "heatmap"]
                        },
                        "title": {"type": "string", "default": "Chart"},
                        "xlabel": {"type": "string", "default": ""},
                        "ylabel": {"type": "string", "default": ""},
                        "figsize": {"type": "array", "default": [10, 6]}
                    },
                    "required": ["data", "chart_type"]
                }
            }
        ]

    def generate_chart(
        self,
        data: dict,
        chart_type: str,
        title: str = "Chart",
        xlabel: str = "",
        ylabel: str = "",
        figsize: list = [10, 6]
    ):
        """Generate a chart"""
        try:
            df = pd.DataFrame(data)
            
            fig, ax = plt.subplots(figsize=tuple(figsize))
            
            if chart_type == "bar":
                if len(df.columns) == 2:
                    ax.bar(df.iloc[:, 0], df.iloc[:, 1])
                else:
                    df.plot(kind='bar', ax=ax)
            
            elif chart_type == "line":
                if len(df.columns) == 2:
                    ax.plot(df.iloc[:, 0], df.iloc[:, 1], marker='o')
                else:
                    df.plot(kind='line', ax=ax, marker='o')
            
            elif chart_type == "pie":
                # Use first column as labels, second as values
                if len(df.columns) >= 2:
                    ax.pie(df.iloc[:, 1], labels=df.iloc[:, 0], autopct='%1.1f%%')
                else:
                    ax.pie(df.iloc[:, 0], autopct='%1.1f%%')
            
            elif chart_type == "scatter":
                if len(df.columns) >= 2:
                    ax.scatter(df.iloc[:, 0], df.iloc[:, 1])
                else:
                    return {"success": False, "error": "Scatter plot requires at least 2 columns"}
            
            elif chart_type == "heatmap":
                sns.heatmap(df, annot=True, fmt='.2f', ax=ax, cmap='YlOrRd')
            
            # Set labels and title
            if chart_type != "pie":
                ax.set_xlabel(xlabel or df.columns[0] if len(df.columns) > 0 else "X")
                ax.set_ylabel(ylabel or df.columns[1] if len(df.columns) > 1 else "Y")
            
            ax.set_title(title, fontsize=16, fontweight='bold')
            plt.tight_layout()
            
            # Save
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            filename = f"chart_{chart_type}_{timestamp}.png"
            output_path = self.output_dir / filename
            
            plt.savefig(output_path, dpi=300, bbox_inches='tight')
            plt.close()
            
            return {
                "success": True,
                "file_path": str(output_path),
                "chart_type": chart_type,
                "title": title
            }
        
        except Exception as e:
            return {"success": False, "error": str(e)}

    def handle_tool_call(self, tool_name: str, arguments: dict):
        """Handle tool invocation"""
        if tool_name == "generate_chart":
            return self.generate_chart(**arguments)
        else:
            return {"success": False, "error": f"Unknown tool: {tool_name}"}

if __name__ == "__main__":
    server = ChartGeneratorServer()
    
    if len(sys.argv) > 1:
        if sys.argv[1] == "list":
            print(json.dumps({"tools": server.tools}, indent=2))
        elif sys.argv[1] == "call":
            tool_name = sys.argv[2]
            arguments = json.loads(sys.argv[3])
            result = server.handle_tool_call(tool_name, arguments)
            print(json.dumps(result, indent=2))
    else:
        print("Chart Generator MCP Server")
        print("Usage:")
        print("  python server.py list")
        print("  python server.py call <tool_name> '<json_args>'")
        print("\nExample:")
        print('  python server.py call generate_chart \'{"data": {"x": [1,2,3], "y": [4,5,6]}, "chart_type": "line", "title": "Test"}\'')
