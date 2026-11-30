"""The two free open-source models behind stop 5, shared by the batch script and the local server.

  describing: Salesforce/blip-image-captioning-large
  drawing:    stabilityai/sd-turbo (a fast Stable Diffusion; non-commercial research licence)

Both download from Hugging Face on first use (a few GB) and run on an ordinary processor.
A graphics card, or an Apple silicon Mac, is used if there is one.
"""

import torch
from diffusers import AutoPipelineForText2Image
from PIL import Image
from transformers import BlipForConditionalGeneration, BlipProcessor

DESCRIBER = "Salesforce/blip-image-captioning-large"
DRAWER = "stabilityai/sd-turbo"


def pick_device() -> str:
    if torch.cuda.is_available():
        return "cuda"
    if getattr(torch.backends, "mps", None) and torch.backends.mps.is_available():
        return "mps"
    return "cpu"


class Models:
    def __init__(self, steps: int = 2):
        self.steps = steps
        self.device = pick_device()
        self.processor = BlipProcessor.from_pretrained(DESCRIBER)
        self.describer = BlipForConditionalGeneration.from_pretrained(DESCRIBER).to(self.device)
        self.drawer = AutoPipelineForText2Image.from_pretrained(DRAWER).to(self.device)
        self.drawer.set_progress_bar_config(disable=True)

    def describe(self, image: Image.Image) -> str:
        inputs = self.processor(image, return_tensors="pt").to(self.device)
        with torch.no_grad():
            tokens = self.describer.generate(**inputs, max_new_tokens=60, num_beams=4)
        words = self.processor.decode(tokens[0], skip_special_tokens=True).strip()
        return words[0].upper() + words[1:] + ("" if words.endswith(".") else ".")

    def draw(self, words: str, width: int, height: int, seed: int) -> Image.Image:
        # The random numbers are made on the processor so that a seed gives the same picture on any machine.
        generator = torch.Generator("cpu").manual_seed(seed)
        return self.drawer(
            prompt=words, num_inference_steps=self.steps, guidance_scale=0.0, width=width, height=height, generator=generator
        ).images[0]


def working_size(image: Image.Image) -> tuple[int, int]:
    """About a quarter of a megapixel in the picture's own shape, in the multiples of 64 the drawer needs."""
    scale = (512 * 512 / (image.width * image.height)) ** 0.5
    return max(256, round(image.width * scale / 64) * 64), max(256, round(image.height * scale / 64) * 64)
