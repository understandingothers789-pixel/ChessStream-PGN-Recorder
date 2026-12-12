"""Extend a local Chess V6 LiveKing OBS export without changing the input file."""
import argparse
from copy import deepcopy
import json
from pathlib import Path
from uuid import uuid4
from zipfile import ZIP_DEFLATED, ZipFile


VIDEO = "14 | MITTENS IS WATCHING - YouTube"
SHORTS = "14 | Shorts - Mittens Is Watching"
GAME = "LIVE | MITTENS - Brave (game + audio)"
STRETCH, SCALE_OUTER = 1, 3


def extend(collection, *, facecam=False):
    sources = collection["sources"]

    def find(kind, prefix=""):
        return next(s for s in sources if s["id"] == kind and s["name"].startswith(prefix))

    if any(s["name"] in (VIDEO, SHORTS, GAME) for s in sources):
        raise ValueError("This collection already contains a Mittens source")
    if collection["resolution"] != {"x": 1920, "y": 1080}:
        raise ValueError("Expected the 1920 × 1080 LiveKing collection")
    vertical = next(c["info"]["uuid"] for c in collection["canvases"]
                    if c["info"]["name"] == "Aitum Vertical")
    mic = find("wasapi_input_capture")
    camera = find("chess_potter_native_camera")
    gold = find("color_source", "V5.37 | Camera gold frame")
    scene_template = find("scene", "03A |")
    vertical_template = find("scene", "05 | Shorts")
    if vertical_template["canvas_uuid"] != vertical:
        raise ValueError("Expected the Shorts template on Aitum Vertical")

    # One shared source. Title matching prevents a fallback to an unrelated
    # Brave window. Don't mix in the desktop playback source a second time.
    game = deepcopy(find("window_capture", "LIVE | LICHESS —"))
    game.update(name=GAME, uuid=str(uuid4()), private_settings={}, settings={
        "window": "Mittens Is Watching · Chess Horror - Brave:Chrome_WidgetWin_1:brave.exe",
        "priority": 0, "client_area": True, "capture_cursor": True, "capture_audio": True,
    })
    game["hotkeys"] = {}
    sources.append(game)

    def scene(template, name, width, height, camera_box):
        result = deepcopy(template)
        base = next(i for i in template["settings"]["items"] if i["source_uuid"] == mic["uuid"])
        items = []

        def place(source, x=0, y=0, w=0, h=0, mode=0):
            # OBS version 2 saves both absolute and height-normalized transforms.
            item = deepcopy(base)
            item.update(name=source["name"], source_uuid=source["uuid"], id=len(items)+1,
                        visible=True, locked=True, align=5, bounds_align=0,
                        bounds_type=mode, bounds_crop=mode == SCALE_OUTER,
                        scale_ref=dict(x=width, y=height),
                        pos=dict(x=x, y=y), bounds=dict(x=w, y=h),
                        pos_rel=dict(x=(2*x-width)/height, y=2*y/height-1),
                        bounds_rel=dict(x=2*w/height, y=2*h/height))
            items.append(item)

        # The game centers a fixed-aspect surface inside the Brave client.
        # "Scale to outer bounds" removes exactly the unused margins even
        # when the player changes monitor resolution or Windows DPI.
        place(mic)
        place(game, 0, 0, width, height, SCALE_OUTER)
        x, y, w, h = camera_box
        place(gold, x-4, y-4, w+8, h+8, STRETCH)
        place(camera, x, y, w, h, SCALE_OUTER)
        result.update(name=name, uuid=str(uuid4()), hotkeys={}, private_settings={},
                      settings=dict(custom_size=False, id_counter=len(items), items=items))
        sources.append(result)

    scene(scene_template, VIDEO, 1920, 1080, (34, 508, 384, 216))
    scene(vertical_template, SHORTS, 1080, 1920, (48, 56, 448, 252))
    # Only main-canvas scenes belong in scene_order. Aitum uses canvas_uuid.
    collection["scene_order"].insert(0, {"name": VIDEO})
    suffix = " + Mittens TV" if facecam else " + Mittens"
    if facecam:
        # OBS 33 frontend/utility/VCamConfig.hpp enumerates SourceOutput as 2.
        # ProgramView (3) would send the captured game back into its own TV.
        collection["virtual-camera"] = {"type2": 2, "source": camera["name"]}
    collection.update(name=collection["name"] + suffix, current_scene=VIDEO,
                      current_program_scene=VIDEO)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("export", type=Path)
    parser.add_argument("output", type=Path, help="New .json or .zip file")
    parser.add_argument("--facecam", action="store_true",
                        help="Route only the Chess Potter source to OBS Virtual Camera")
    args = parser.parse_args()
    project = json.loads(args.export.read_text(encoding="utf-8-sig"))
    extend(project, facecam=args.facecam)
    data = json.dumps(project, ensure_ascii=False, indent=2)
    if args.output.suffix.lower() == ".zip":
        with ZipFile(args.output, "x", compression=ZIP_DEFLATED) as archive:
            archive.writestr("Mittens-OBS.json", data)
            archive.write(Path(__file__).with_name("RECORDING.md"), "Recording.txt")
    elif args.output.suffix.lower() == ".json":
        with args.output.open("x", encoding="utf-8") as output:
            output.write(data)
    else:
        parser.error("Choose a .json or .zip output filename")
