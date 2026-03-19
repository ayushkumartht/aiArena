import torch
import torch.nn.functional as F
from torchvision import transforms
import os
import argparse
from PIL import Image
import numpy as np
from huggingface_hub import hf_hub_download
from safetensors.torch import load_file as load_safetensors
import time
import trimesh
from trimesh.visual import TextureVisuals

# Local imports
from depth_anything_v2.dpt import DepthAnythingV2
from sbs.sbs import process_image_sbs

MODEL_CONFIGS = {
    'vits': {'encoder': 'vits', 'features': 64, 'out_channels': [48, 96, 192, 384]},
    'vitb': {'encoder': 'vitb', 'features': 128, 'out_channels': [96, 192, 384, 768]},
    'vitl': {'encoder': 'vitl', 'features': 256, 'out_channels': [256, 512, 1024, 1024]},
}

AVAILABLE_MODELS = [
    'depth_anything_v2_vits_fp16.safetensors',
    'depth_anything_v2_vits_fp32.safetensors',
    'depth_anything_v2_vitb_fp16.safetensors',
    'depth_anything_v2_vitb_fp32.safetensors',
    'depth_anything_v2_vitl_fp16.safetensors',
    'depth_anything_v2_vitl_fp32.safetensors'
]

def load_model(model_name, device, models_dir='models/depthanything'):
    final_model_name = None
    if model_name in AVAILABLE_MODELS:
        final_model_name = model_name
    else:
        # If user provided a short name like 'vits', 'vitl', map it
        for m in AVAILABLE_MODELS:
            if model_name in m and ('fp16' in m or 'fp32' in m):
                final_model_name = m
                if 'fp16' in m: # Prefer fp16
                    break
        if not final_model_name:
            raise ValueError(f"Model {model_name} not found. Available: {AVAILABLE_MODELS}")

    dtype = torch.float16 if "fp16" in final_model_name else torch.float32
    encoder = 'vitl'
    if "vitl" in final_model_name: encoder = "vitl"
    elif "vitb" in final_model_name: encoder = "vitb"
    elif "vits" in final_model_name: encoder = "vits"

    model_path = os.path.join(models_dir, final_model_name)
    if not os.path.exists(model_path):
        print(f"Downloading {final_model_name}...")
        os.makedirs(models_dir, exist_ok=True)
        hf_hub_download(repo_id="yushan777/DepthAnythingV2", filename=final_model_name, local_dir=models_dir, local_dir_use_symlinks=False)

    print(f"Loading {final_model_name} on {device}...")
    state_dict = load_safetensors(model_path, device='cpu')
    model = DepthAnythingV2(**{**MODEL_CONFIGS[encoder], 'is_metric': False, 'max_depth': 80.0})
    model.load_state_dict(state_dict)
    model.eval()
    model.to(device=device, dtype=dtype)
    return model, dtype

def export_mesh_glb(image_pil, depth_map_pil, output_path, depth_intensity=0.1):
    """
    Creates a 3D mesh from an image and depth map and exports as GLB.
    """
    print(f"Creating 3D mesh for: {output_path}")
    
    # Downscale for mesh generation to keep it responsive (e.g., max 1024)
    max_dim = 512
    w, h = image_pil.size
    scale = min(max_dim / w, max_dim / h, 1.0)
    new_w, new_h = int(w * scale), int(h * scale)
    
    img = image_pil.resize((new_w, new_h), Image.Resampling.LANCZOS)
    depth = depth_map_pil.resize((new_w, new_h), Image.Resampling.LANCZOS)
    
    depth_data = np.array(depth).astype(float) / 255.0
    
    # Create grid of vertices
    x = np.linspace(0, 1, new_w)
    y = np.linspace(0, (new_h / new_w), new_h)
    xv, yv = np.meshgrid(x, y)
    
    # Vertices: [x, y, z]
    # Invert y because image coordinates are top-to-bottom
    vertices = np.stack([xv, -yv, depth_data * depth_intensity], axis=-1).reshape(-1, 3)
    
    # Faces
    faces = []
    for i in range(new_h - 1):
        for j in range(new_w - 1):
            idx = i * new_w + j
            # Two triangles per grid square
            faces.append([idx, idx + 1, idx + new_w])
            faces.append([idx + 1, idx + new_w + 1, idx + new_w])
    faces = np.array(faces)
    
    # UV Coordinates (0 to 1)
    uv = np.stack([xv, 1.0 - yv / (new_h / new_w)], axis=-1).reshape(-1, 2)
    
    # Create mesh
    mesh = trimesh.Trimesh(vertices=vertices, faces=faces)
    
    # Add texture
    # We need to save the image to a temporary file or use it directly if trimesh supports it
    texture = TextureVisuals(uv=uv, image=img)
    mesh.visual = texture
    
    # Export
    mesh.export(output_path)
    print(f"GLB saved to: {output_path}")

def main():
    parser = argparse.ArgumentParser(description="2D to 3D SBS and GLB Converter CLI")
    parser.add_argument('--input', type=str, required=True, help="Path to input image")
    parser.add_argument('--output-dir', type=str, default='output', help="Output directory")
    parser.add_argument('--model', type=str, default='vits', help="Model to use (vits, vitb, vitl)")
    parser.add_argument('--scale', type=float, default=0.75, help="Scale factor for depth map input")
    parser.add_argument('--depth-scale', type=int, default=40, help="Depth intensity for SBS")
    parser.add_argument('--method', type=str, default='mesh_warping', choices=['mesh_warping', 'grid_sampling'])
    parser.add_argument('--glb-depth', type=float, default=0.2, help="Depth intensity for GLB mesh")
    args = parser.parse_args()

    if not os.path.exists(args.input):
        print(f"Error: Input file {args.input} does not exist.")
        return

    device = torch.device("cuda" if torch.cuda.is_available() else ("mps" if torch.backends.mps.is_available() else "cpu"))
    print(f"Using device: {device}")

    try:
        model, dtype = load_model(args.model, device)
    except Exception as e:
        print(f"Error loading model: {e}")
        return

    print(f"Processing image: {args.input}")
    img = Image.open(args.input).convert('RGB')
    orig_w, orig_h = img.size
    
    # Scale for depth processing
    process_w = int(orig_w * args.scale)
    process_h = int(orig_h * args.scale)
    # Must be div by 14
    process_w = (process_w // 14) * 14
    process_h = (process_h // 14) * 14
    if process_w == 0: process_w = 14
    if process_h == 0: process_h = 14
    
    img_depth = img.resize((process_w, process_h), Image.Resampling.BICUBIC)
    
    transform = transforms.Compose([
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
    ])
    input_tensor = transform(img_depth).unsqueeze(0).to(device=device, dtype=dtype)
    
    print("Generating depth map...")
    start_time = time.time()
    with torch.no_grad():
        depth = model(input_tensor)
    print(f"Inference took {time.time() - start_time:.2f} seconds")
    
    depth = depth.squeeze(0).squeeze(0)
    depth = (depth - depth.min()) / (depth.max() - depth.min())
    
    # Resize depth back to original
    depth_image = F.interpolate(depth.unsqueeze(0).unsqueeze(0), size=(orig_h, orig_w), mode='bilinear', align_corners=False).squeeze()
    depth_np = depth_image.cpu().numpy()
    depth_pil = Image.fromarray((depth_np * 255).astype(np.uint8))
    
    os.makedirs(args.output_dir, exist_ok=True)
    base_name = os.path.splitext(os.path.basename(args.input))[0]
    depth_path = os.path.join(args.output_dir, f"{base_name}_depth.png")
    depth_pil.save(depth_path)
    print(f"Depth map saved to: {depth_path}")
    
    # Generate SBS
    print("Generating SBS 3D image...")
    transform_to_tensor = transforms.ToTensor()
    # SBS module expects torch.float16 for target_dtype in sbs.py
    base_image_tensor = transform_to_tensor(img).permute(1, 2, 0).unsqueeze(0).to(device, dtype=torch.float16)
    depth_map_tensor = transform_to_tensor(depth_pil).permute(1, 2, 0).unsqueeze(0).to(device, dtype=torch.float16)
    
    try:
        result = process_image_sbs(base_image_tensor, depth_map_tensor, method=args.method, depth_scale=args.depth_scale)
        if isinstance(result, tuple):
            sbs_tensor = result[0]
        else:
            sbs_tensor = result
            
        sbs_pil = transforms.ToPILImage()(sbs_tensor.squeeze(0).cpu().permute(2, 0, 1))
        sbs_path = os.path.join(args.output_dir, f"{base_name}_sbs.png")
        sbs_pil.save(sbs_path)
        print(f"SBS image saved to: {sbs_path}")
    except Exception as e:
        print(f"Error generating SBS: {e}")

    # Generate GLB
    glb_path = os.path.join(args.output_dir, f"{base_name}.glb")
    try:
        export_mesh_glb(img, depth_pil, glb_path, depth_intensity=args.glb_depth)
    except Exception as e:
        print(f"Error generating GLB: {e}")

    print("Success!")

if __name__ == "__main__":
    main()
