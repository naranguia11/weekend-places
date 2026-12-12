"""data/places.json 을 검사한다. 문제가 있으면 목록을 보여 주고 실패(종료 코드 1)로 끝낸다.

컴퓨터에서도 그대로 돌릴 수 있다:  python scripts/check_places.py
"""
import json
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data" / "places.json"

# 우리 약속: 한 줄 설명(desc)은 30자 이내
DESC_MAX = 30

problems = []


def problem(message):
    problems.append(message)


def label(index, place):
    name = place.get("name") if isinstance(place, dict) else None
    return "%d번째 장소(%s)" % (index + 1, name or "이름 없음")


def check_text(place, key, where):
    value = place.get(key)
    if not isinstance(value, str) or not value.strip():
        problem("%s: %s 가 없거나 비어 있어요" % (where, key))
        return None
    return value


def check_image(place, where):
    image = place.get("image")
    if not isinstance(image, str) or not image.strip():
        problem("%s: image 가 없거나 비어 있어요" % where)
        return
    path = Path(image)
    if path.is_absolute() or ".." in path.parts or image.startswith(("http:", "https:", "//")):
        problem("%s: image 는 images/ 폴더 안의 파일 경로여야 해요 (지금: %s)" % (where, image))
        return
    if path.suffix.lower() != ".svg":
        problem("%s: image 는 .svg 파일이어야 해요 (지금: %s)" % (where, image))
        return
    file = ROOT / path
    if not file.is_file():
        problem("%s: image 파일이 없어요 (%s)" % (where, image))
        return
    try:
        root = ET.parse(file).getroot()
    except ET.ParseError as err:
        problem("%s: %s 가 올바른 SVG 파일이 아니에요 (%s)" % (where, image, err))
        return
    if not root.tag.endswith("}svg") and root.tag != "svg":
        problem("%s: %s 의 맨 바깥이 svg 가 아니에요" % (where, image))


def main():
    try:
        data = json.loads(DATA.read_text(encoding="utf-8"))
    except FileNotFoundError:
        problem("data/places.json 파일이 없어요")
        data = None
    except json.JSONDecodeError as err:
        problem("data/places.json 을 읽을 수 없어요 (%d줄 %d칸 근처: %s)" % (err.lineno, err.colno, err.msg))
        data = None

    if data is not None:
        regions = data.get("regions")
        places = data.get("places")
        if not isinstance(regions, list) or not regions:
            problem("regions 목록이 없어요")
            regions = []
        if not isinstance(places, list) or not places:
            problem("places 목록이 없어요")
            places = []

        for i, place in enumerate(places):
            where = label(i, place)
            if not isinstance(place, dict):
                problem("%s: 장소가 올바른 모양이 아니에요" % where)
                continue
            region = check_text(place, "region", where)
            check_text(place, "name", where)
            desc = check_text(place, "desc", where)
            if desc is not None and len(desc.strip()) > DESC_MAX:
                problem("%s: desc 가 %d자예요. %d자 이하로 줄여 주세요 (지금: %s)" % (where, len(desc.strip()), DESC_MAX, desc.strip()))
            if region is not None and region not in regions:
                problem("%s: region(%s)이 regions 목록에 없어요" % (where, region))
            if not isinstance(place.get("indoor"), bool):
                problem("%s: indoor 는 true 나 false 여야 해요 (지금: %r)" % (where, place.get("indoor")))
            check_image(place, where)

    if problems:
        print("데이터 검사 실패: 고칠 곳 %d개" % len(problems))
        for p in problems:
            print("::error file=data/places.json::" + p)
        return 1
    print("데이터 검사 통과: 장소 %d곳" % len(places))
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.exit(main())
