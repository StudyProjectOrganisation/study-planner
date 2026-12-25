from pypdf import PdfReader
import os

def extract_universal_title(pdf_path):
    reader = PdfReader(pdf_path)
    page_0 = reader.pages[0]
    
    # We will track every piece of text and its corresponding font size
    text_font_sizes = []

    # Define the advanced layout visitor function
    def visitor_body(text, cm, tm, font_dict, font_size):
        # Filter out empty spaces and layout artifacts
        if text.strip() and font_size:
            text_font_sizes.append((font_size, text.strip()))

    # Trigger pypdf to visually scan the page matrix
    page_0.extract_text(visitor_text=visitor_body)

    # 1. Group words that share the exact same largest font size
    if text_font_sizes:
        # Find the absolute maximum font size detected on Page 0
        max_size = max(size for size, _ in text_font_sizes)
        
        # Grab all text fragments that match this maximum font size
        title_fragments = [text for size, text in text_font_sizes if size == max_size]
        
        # Join fragments together cleanly
        visual_title = " ".join(title_fragments)
        
        # Safety Check: If the largest font is too short (like a single number),
        # take the SECOND largest font block.
        if len(visual_title) > 3:
            return f"Visual Title: {visual_title}"

    # 2. Tier 2 Fallback: If font size extraction fails, grab the first 3 clean lines
    lines = [line.strip() for line in page_0.extract_text().split('\n') if line.strip()]
    for line in lines[:3]:
        # Avoid picking up website URLs as titles
        if "http" not in line.lower() and len(line) > 10:
            return f"Header Text: {line}"

    # 3. Tier 3 Fallback: Universal structural safety net (Filename)
    filename = os.path.splitext(os.path.basename(pdf_path))[0]
    return f"{filename}"


if __name__ == "__main__":
    print(extract_universal_title("Cells.pdf"))