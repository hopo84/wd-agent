#!/usr/bin/env python3
"""
File Parser MCP Server
Provides tools for parsing Excel, PDF, Word, and CSV files
"""

import json
import sys
from pathlib import Path
import pandas as pd
import pdfplumber
from docx import Document

# Simple MCP server implementation
# In production, use the official MCP SDK

class FileParserServer:
    def __init__(self):
        self.tools = [
            {
                "name": "parse_excel",
                "description": "Parse Excel file and return structured data",
                "inputSchema": {
                    "type": "object",
                    "properties": {
                        "file_path": {"type": "string"},
                        "sheet_name": {"type": "string", "default": None}
                    },
                    "required": ["file_path"]
                }
            },
            {
                "name": "parse_pdf",
                "description": "Extract text and tables from PDF",
                "inputSchema": {
                    "type": "object",
                    "properties": {
                        "file_path": {"type": "string"}
                    },
                    "required": ["file_path"]
                }
            },
            {
                "name": "parse_csv",
                "description": "Parse CSV file",
                "inputSchema": {
                    "type": "object",
                    "properties": {
                        "file_path": {"type": "string"},
                        "delimiter": {"type": "string", "default": ","}
                    },
                    "required": ["file_path"]
                }
            },
            {
                "name": "parse_word",
                "description": "Extract text from Word document",
                "inputSchema": {
                    "type": "object",
                    "properties": {
                        "file_path": {"type": "string"}
                    },
                    "required": ["file_path"]
                }
            }
        ]

    def parse_excel(self, file_path: str, sheet_name: str = None):
        """Parse Excel file"""
        try:
            if sheet_name:
                df = pd.read_excel(file_path, sheet_name=sheet_name)
                return {
                    "success": True,
                    "data": df.to_dict(orient='records'),
                    "columns": df.columns.tolist(),
                    "rows": len(df)
                }
            else:
                # Read all sheets
                excel_file = pd.ExcelFile(file_path)
                result = {
                    "success": True,
                    "sheets": {}
                }
                for sheet in excel_file.sheet_names:
                    df = pd.read_excel(file_path, sheet_name=sheet)
                    result["sheets"][sheet] = {
                        "data": df.to_dict(orient='records'),
                        "columns": df.columns.tolist(),
                        "rows": len(df)
                    }
                return result
        except Exception as e:
            return {"success": False, "error": str(e)}

    def parse_pdf(self, file_path: str):
        """Extract text and tables from PDF"""
        try:
            text_content = []
            tables = []
            
            with pdfplumber.open(file_path) as pdf:
                for i, page in enumerate(pdf.pages):
                    # Extract text
                    text = page.extract_text()
                    if text:
                        text_content.append({
                            "page": i + 1,
                            "text": text
                        })
                    
                    # Extract tables
                    page_tables = page.extract_tables()
                    for j, table in enumerate(page_tables):
                        tables.append({
                            "page": i + 1,
                            "table_index": j,
                            "data": table
                        })
            
            return {
                "success": True,
                "pages": len(pdf.pages),
                "text": text_content,
                "tables": tables
            }
        except Exception as e:
            return {"success": False, "error": str(e)}

    def parse_csv(self, file_path: str, delimiter: str = ","):
        """Parse CSV file"""
        try:
            df = pd.read_csv(file_path, delimiter=delimiter)
            return {
                "success": True,
                "data": df.to_dict(orient='records'),
                "columns": df.columns.tolist(),
                "rows": len(df)
            }
        except Exception as e:
            return {"success": False, "error": str(e)}

    def parse_word(self, file_path: str):
        """Extract text from Word document"""
        try:
            doc = Document(file_path)
            paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]
            
            return {
                "success": True,
                "paragraphs": paragraphs,
                "paragraph_count": len(paragraphs)
            }
        except Exception as e:
            return {"success": False, "error": str(e)}

    def handle_tool_call(self, tool_name: str, arguments: dict):
        """Handle tool invocation"""
        if tool_name == "parse_excel":
            return self.parse_excel(**arguments)
        elif tool_name == "parse_pdf":
            return self.parse_pdf(**arguments)
        elif tool_name == "parse_csv":
            return self.parse_csv(**arguments)
        elif tool_name == "parse_word":
            return self.parse_word(**arguments)
        else:
            return {"success": False, "error": f"Unknown tool: {tool_name}"}

if __name__ == "__main__":
    server = FileParserServer()
    
    # Simple CLI interface for testing
    if len(sys.argv) > 1:
        if sys.argv[1] == "list":
            print(json.dumps({"tools": server.tools}, indent=2))
        elif sys.argv[1] == "call":
            tool_name = sys.argv[2]
            arguments = json.loads(sys.argv[3])
            result = server.handle_tool_call(tool_name, arguments)
            print(json.dumps(result, indent=2))
    else:
        print("File Parser MCP Server")
        print("Usage:")
        print("  python server.py list")
        print("  python server.py call <tool_name> '<json_args>'")
