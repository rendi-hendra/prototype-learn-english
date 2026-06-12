import spacy
import json
import os
from typing import List, Dict, Any

class SpacyService:
    def __init__(self):
        # Memuat model spaCy bahasa Inggris
        self.nlp = spacy.load("en_core_web_sm")
        
        # Mencari spacy_tags.json di root project
        current_dir = os.path.dirname(os.path.abspath(__file__))
        json_path = os.path.join(current_dir, "..", "..", "spacy_tags.json")
        
        if os.path.exists(json_path):
            with open(json_path, "r", encoding="utf-8") as f:
                tags = json.load(f)
            self.pos_map = tags.get("POS_MAP", {})
            self.dep_map = tags.get("DEP_MAP", {})
        else:
            self.pos_map = {}
            self.dep_map = {}

    def analyze_text(self, text: str) -> List[Dict[str, Any]]:
        doc = self.nlp(text)
        analysis = []
        for token in doc:
            # Filter out punctuation, spaces, and symbols
            if token.is_punct or token.is_space or token.pos_ in ["SYM", "X"]:
                continue
            analysis.append({
                "index": token.i,
                "text": token.text,
                "lemma": token.lemma_,
                "pos": token.pos_,
                "pos_description": self.pos_map.get(token.pos_, token.pos_),
                "dependency": token.dep_,
                "dependency_description": self.dep_map.get(token.dep_, token.dep_),
                "head_index": token.head.i
            })
        return analysis

    def get_svg_tree(self, text: str) -> str:
        doc = self.nlp(text)
        # Menghasilkan representasi pohon dependensi dalam bentuk string SVG
        # compact=True membuat tampilan lebih rapi dan hemat tempat
        svg_data = spacy.displacy.render(doc, style="dep", jupyter=False, options={"compact": True, "distance": 110})
        return svg_data


spacy_service = SpacyService()
