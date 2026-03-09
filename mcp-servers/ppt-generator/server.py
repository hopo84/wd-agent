#!/usr/bin/env python3
"""
PPT Generator MCP Server
Creates PowerPoint presentations
"""

import json
import sys
from datetime import datetime
from pathlib import Path
from pptx import Presentation
from pptx.util import Inches, Pt

class PPTGeneratorServer:
    def __init__(self):
        self.output_dir = Path("workspace/outputs")
        self.output_dir.mkdir(parents=True, exist_ok=True)
        
        self.tools = [
            {
                "name": "create_presentation",
                "description": "Create a PowerPoint presentation",
                "inputSchema": {
                    "type": "object",
                    "properties": {
                        "title": {"type": "string"},
                        "slides": {"type": "array"},
                        "template": {"type": "string", "default": None}
                    },
                    "required": ["title", "slides"]
                }
            }
        ]

    def create_presentation(self, title: str, slides: list, template: str = None):
        """Create PPT from structured content"""
        try:
            prs = Presentation()
            
            # Title slide
            title_slide_layout = prs.slide_layouts[0]
            slide = prs.slides.add_slide(title_slide_layout)
            slide.shapes.title.text = title
            if len(slide.placeholders) > 1:
                slide.placeholders[1].text = datetime.now().strftime("%Y-%m-%d")
            
            # Content slides
            for slide_data in slides:
                bullet_slide_layout = prs.slide_layouts[1]
                slide = prs.slides.add_slide(bullet_slide_layout)
                
                # Title
                slide.shapes.title.text = slide_data.get('title', 'Slide')
                
                # Bullets
                body_shape = slide.placeholders[1]
                tf = body_shape.text_frame
                tf.clear()
                
                bullets = slide_data.get('bullets', [])
                if bullets:
                    tf.text = bullets[0]
                    for bullet in bullets[1:]:
                        p = tf.add_paragraph()
                        p.text = bullet
                        p.level = 0
                
                # Image (if provided)
                if 'image' in slide_data and slide_data['image']:
                    try:
                        img_path = slide_data['image']
                        left = Inches(1)
                        top = Inches(3.5)
                        slide.shapes.add_picture(img_path, left, top, width=Inches(8))
                    except Exception as img_error:
                        print(f"Warning: Could not add image: {img_error}", file=sys.stderr)
            
            # Save
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            filename = f"presentation_{timestamp}.pptx"
            output_path = self.output_dir / filename
            
            prs.save(str(output_path))
            
            return {
                "success": True,
                "file_path": str(output_path),
                "title": title,
                "slide_count": len(slides) + 1
            }
        
        except Exception as e:
            return {"success": False, "error": str(e)}

    def handle_tool_call(self, tool_name: str, arguments: dict):
        """Handle tool invocation"""
        if tool_name == "create_presentation":
            return self.create_presentation(**arguments)
        else:
            return {"success": False, "error": f"Unknown tool: {tool_name}"}

if __name__ == "__main__":
    server = PPTGeneratorServer()
    
    if len(sys.argv) > 1:
        if sys.argv[1] == "list":
            print(json.dumps({"tools": server.tools}, indent=2))
        elif sys.argv[1] == "call":
            tool_name = sys.argv[2]
            arguments = json.loads(sys.argv[3])
            result = server.handle_tool_call(tool_name, arguments)
            print(json.dumps(result, indent=2))
    else:
        print("PPT Generator MCP Server")
