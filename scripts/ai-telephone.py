"""The AI telephone loop for stop 5, using free open-source models. No API key needed.

One model describes a photo in words. A second model draws a new picture from those words
alone. The new picture is described, redrawn, and so on.

    pip install -r scripts/requirements-ai.txt
    python scripts/ai-telephone.py photos/my-photo.jpg "Bologna at dusk" --rounds 6

Writes the pictures and words to public/ai/ and adds the chain to public/ai/chains.json,
which the site shows at the last stop.

Models (downloaded from Hugging Face on first run, a few GB in total):
  describing: Salesforce/blip-image-captioning-large
  drawing:    stabilityai/sd-turbo (a fast Stable Diffusion; non-commercial research licence)
Both run on an ordinary processor. A graphics card is used if there is one.
"""

import argparse
import json
import re
import time
from datetime import datetime, timezone
from pathlib import Path

import torch
from diffusers import AutoPipelineForText2Image
from PIL import Image, ImageOps
from transformers import BlipForConditionalGeneration, BlipProcessor

DESCRIBER = "Salesforce/blip-image-captioning-large"
DRAWER = "stabilityai/sd-turbo"
OUT = Path(__file__).resolve().parent.parent / "public" / "ai"

parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
parser.add_argument("photo", type=Path)
parser.add_argument("title")
parser.add_argument("--rounds", type=int, default=6)
parser.add_argument("--seed", type=int, default=1, help="the same seed gives the same chain")
parser.add_argument("--steps", type=int, default=2, help="drawing steps; more is slower and a little cleaner")
args = parser.parse_args()

device = "cuda" if torch.cuda.is_available() else "cpu"
processor = BlipProcessor.from_pretrained(DESCRIBER)
describer = BlipForConditionalGeneration.from_pretrained(DESCRIBER).to(device)
drawer = AutoPipelineForText2Image.from_pretrained(DRAWER).to(device)
drawer.set_progress_bar_config(disable=True)


def describe(image: Image.Image) -> str:
    inputs = processor(image, return_tensors="pt").to(device)
    with torch.no_grad():
        tokens = describer.generate(**inputs, max_new_tokens=60, num_beams=4)
    words = processor.decode(tokens[0], skip_special_tokens=True).strip()
    return words[0].upper() + words[1:] + ("" if words.endswith(".") else ".")


def draw(words: str, width: int, height: int, seed: int) -> Image.Image:
    generator = torch.Generator(device).manual_seed(seed)
    return drawer(prompt=words, num_inference_steps=args.steps, guidance_scale=0.0, width=width, height=height, generator=generator).images[0]


def working_size(image: Image.Image) -> tuple[int, int]:
    """About half a megapixel in the photo's own shape, in the multiples of 64 the drawer needs."""
    scale = (512 * 512 / (image.width * image.height)) ** 0.5
    return max(256, round(image.width * scale / 64) * 64), max(256, round(image.height * scale / 64) * 64)


OUT.mkdir(parents=True, exist_ok=True)
slug = re.sub(r"[^a-z0-9]+", "-", args.photo.stem.lower()).strip("-")

current = ImageOps.exif_transpose(Image.open(args.photo)).convert("RGB")
width, height = working_size(current)
start = current.copy()
start.thumbnail((1024, 1024))
start.save(OUT / f"{slug}-0.jpg", quality=85)  # saved without the hidden data

chain = {
    "title": args.title,
    "start": f"./ai/{slug}-0.jpg",
    "rounds": [],
    "models": {"describe": DESCRIBER, "draw": DRAWER},
    "settings": {"seed": args.seed, "steps": args.steps, "size": [width, height]},
    "ranAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
}

for i in range(1, args.rounds + 1):
    began = time.time()
    words = describe(current)
    current = draw(words, width, height, args.seed + i)
    current.save(OUT / f"{slug}-{i}.jpg", quality=88)
    chain["rounds"].append({"image": f"./ai/{slug}-{i}.jpg", "words": words})
    print(f"round {i} ({time.time() - began:.0f}s): {words}", flush=True)

file = OUT / "chains.json"
chains = json.loads(file.read_text()) if file.exists() else []
chains = [c for c in chains if c["title"] != args.title] + [chain]
file.write_text(json.dumps(chains, indent=2) + "\n")
print(f'\nAdded "{args.title}" to {file}')
