"""Studio uses and visible sprite overlap, independent of saved placements."""
import re
from functools import lru_cache

from PIL import Image, ImageChops


# Ordered substitutes express the same habit. Never substitute by animation name.
USES = {
    "writing": ("writing_desk",),
    "tea": ("tea_table",),
    "reading": ("bookshelf", "wall-bookshelf", "reading-chair"),
    "plant-care": ("plant_stand", "desk-plant"),
    "sewing": ("sewing-station", "thread-spool-tray"),
    "listening": ("record-player",),
    "stretching": ("stretching-mat",),
    "cooking": ("kitchen-prep-cart",),
    "coffee": ("pour-over-coffee",),
    "laundry": ("laundry-basket",),
    "cleaning": ("cleaning-caddy",),
    "sketching": ("sketching-easel",),
    "guitar": ("guitar-stand",),
    "photography": ("photography-kit",),
    "bedtime": ("bedtime-table",),
    "baking": ("baking-station",),
    "hiking": ("hiking-kit",),
    "watercolor": ("watercolor-set",),
    "knitting": ("knitting-basket",),
    "chess": ("chess-table",),
    "meditation": ("meditation-cushion",),
    "computer-work": ("laptop-dock",),
    "piano": ("keyboard-piano",),
    "seedlings": ("seedling-tray",),
    "handwritten-notes": ("desk-notebook",),
    "photo-display": ("wall-photo",),
    "scheduling": ("wall-calendar",),
    "foot-rest": ("reading-footstool",),
    "timed-focus": ("desk-timer",),
    "trip-planning": ("wall-map",),
    "drums": ("practice-drums",),
    "cello": ("cello-stand",),
    "harp": ("floor-harp",),
    "strength-training": ("dumbbell-rack",),
    "running": ("running-shoes",),
    "cycling": ("bicycle",),
    "basketball": ("basketball-stand",),
    "badminton": ("badminton-kit",),
    "home-viewing": ("tv-stand",),
    "console-gaming": ("console-station",),
    "cat-care": ("cat-tree",),
    "dog-walking": ("dog-bed",),
    "portion-meals": ("healthy-meal-station",),
    "singing": ("vocal-mic",),
    "podcasts-audiobooks": ("headphone-stand",),
    "travel-packing": ("suitcase",),
    "skincare-makeup": ("vanity-table",),
    "sofa-rest": ("sofa",),
}
PURPOSE = {asset: use for use, assets in USES.items() for asset in assets}


# Preserve contrary context in the prompt. Veto only explicit counterexamples
# in the cited clauses, leaving semantic matching and recency to the director.
_SPECIALIZED = {
    "portion-meals": (
        r"(?:营养|备餐|餐食|餐盒|食材|饭菜|减脂餐|健身餐).{0,10}(?:称量|称重|分装|分份|分餐)"
        r"|(?:称量|称重|分装|分份|分餐).{0,10}(?:食材|备餐|餐食|餐盒|饭菜|午餐|晚餐|便当|营养餐|减脂餐|健身餐)"
        r"|portion(?:ing)? (?:my )?meals"
    ),
    "singing": r"练唱|练歌|练声|练习唱歌|唱歌|唱K|K歌|录(?:制)?人声|声乐|singing|karaoke|record(?:ing)? vocals",
    "podcasts-audiobooks": r"听.{0,8}(?:播客|有声书)|听书|(?:播客|有声书)收听|listen(?:ing)? to .*(?:podcast|audiobook)",
    "travel-packing": (
        r"(?:出行|出差|旅行|旅游).{0,8}(?:打包|收拾|整理)|(?:打包|收拾|整理).{0,5}(?:行李|行囊|旅行箱)"
        r"|pack(?:ing)? .*(?:suitcase|luggage|trips?)"
    ),
    "skincare-makeup": r"护肤|化妆|上妆|敷面膜|skincare|makeup",
    "sofa-rest": r"沙发.{0,8}(?:休息|放松|小憩|躺|歇)|(?:窝|躺|瘫).{0,4}沙发|(?:rest|relax).*?(?:sofa|couch)",
}
_SUBJECTS = {
    **_SPECIALIZED,
    "writing": r"写作|书写|写日记|备考|刷题|做题|习题|考研|上课|复习功课|exam prep|study(?:ing)? for|practice questions",
    "tea": "喝茶|茶馆|品茶|泡茶", "reading": "读书|阅读|看书",
    "plant-care": "盆栽|养花|植物", "sewing": "缝", "listening": "听歌|听音乐",
    "stretching": "拉伸|瑜伽|普拉提|yoga|pilates", "cooking": "做饭|烹饪|备餐", "coffee": "手冲|咖啡",
    "laundry": "洗衣", "cleaning": "清洁|打扫", "sketching": "素描|速写",
    "guitar": "吉他", "photography": "摄影|拍照", "bedtime": "睡前|就寝",
    "baking": "烘焙|烤面包|烤蛋糕", "hiking": "徒步|登山", "watercolor": "水彩",
    "knitting": "编织|织毛衣", "chess": "棋", "meditation": "冥想|静坐",
    "computer-work": "电脑|计算机", "piano": "钢琴|键盘", "seedlings": "育苗",
    "handwritten-notes": "手写|手记", "photo-display": "照片", "scheduling": "日历|日程",
    "foot-rest": "脚凳", "timed-focus": "计时|番茄钟", "trip-planning": "旅行|行程",
    "drums": "打鼓|练鼓|架子鼓", "cello": "大提琴", "harp": "竖琴",
    "strength-training": "力量训练|负重|举铁|哑铃|杠铃|抗阻|卧推|硬拉",
    "running": "跑步|晨跑|夜跑|长跑|慢跑|马拉松|跑鞋|跑了|跑完|跑团|停跑", "cycling": "骑行|骑车|单车|自行车",
    "basketball": "篮球|投篮", "badminton": "羽毛球|羽球",
    "home-viewing": (
        r"追剧|看剧|电视剧|刷剧|追番|追.{1,5}剧|(?:在家|居家|家庭|家里|客厅|家中|宅家).{0,16}(?:电影|观影|看大片|看片)"
        r"|movie night|movies? at home|watch.*(?:series|TV shows?)"
    ),
    "console-gaming": r"主机|掌机|游戏机|任天堂|Switch|PlayStation|Xbox|PS[345]|Steam Deck|console",
    "cat-care": (
        r"(?:养|喂|照顾|照料|护理|逗).{0,4}猫|(?:清理|换|铲|清扫).{0,3}猫砂"
        r"|猫.{0,5}(?:喂食|梳毛|铲屎|添粮|喂粮|换水|玩耍)|cat care|feed(?:ing)? (?:my |the )?cat"
    ),
    "dog-walking": (
        r"遛.{0,4}[狗犬]|[带牵].{0,5}[狗犬].{0,6}(?:散步|出门|出去|走路)"
        r"|[狗犬].{0,3}散步|walk(?:ing)? (?:my |the )?dog"
    ),
}
_EXCLUDED = re.compile(
    r"想学|想要学|想尝试|希望学|有意学|计划学|打算|愿望|意愿|尚未开始|还没开始|"
    r"不再|已经?停止|已经?放弃|从不|已停练|只.{0,4}一次|一次性|仅一次|"
    r"^(?:我的?)?(?:朋友|同事|别人|他人|家人)(?:每天|每周|在|正在|坚持|喜欢|经常|会)"
)


# Check only clauses about the proposed use, so unrelated hobbies cannot cancel a veto.
_PET_EXCLUSIONS = re.compile(
    r"视频|直播|云养|偶遇|遇到|路过|看到|停止|别人|朋友|同事|邻居|只.{0,8}一次|计划|准备|希望"
    r"|(?:想|不|没|没有)(?:再|去)?(?:养|喂|遛|带|牵|照顾|照料|清理|铲)"
)
_SPECIALIZED_EXCLUSIONS = re.compile(
    r"[只仅].{0,8}一次|偶尔|想买|计划买|准备买|看.{0,6}(?:视频|直播)"
    r"|(?:不|没|没有|(?<!营养)计划|想|想要|希望)(?:开始|尝试|学习|练习|去)?"
    r"(?:练|唱|录|备考|刷题|打包|听|护肤|化妆|做|在沙发|出行|按营养|称量|分装|瑜伽|普拉提)"
    r"|\b(?:never|stopped|only once|want to|plan to)\b", re.IGNORECASE
)
_USE_EXCLUSIONS = {
    "home-viewing": re.compile(r"短视频|影评|电影院|(?<!家庭)影院|电影解说|预告片|想买|想看|不看|不追剧|计划看"),
    "console-gaming": re.compile(r"开发|制作游戏|游戏设计|直播|实况|手游|手机游戏|电脑游戏|想买|想玩|不玩|计划玩|购买|装机|电脑主机"),
    "cat-care": _PET_EXCLUSIONS,
    "dog-walking": _PET_EXCLUSIONS,
    **dict.fromkeys(_SPECIALIZED, _SPECIALIZED_EXCLUSIONS),
}
_INSUFFICIENT = {
    "chess": "桌游", "sketching": "数字绘画", "watercolor": "数字绘画", "sewing": "拼装模型",
    "listening": "播客|有声书", "hiking": "出行打包|打包行李",
    "trip-planning": _SPECIALIZED["travel-packing"],
    "cooking": _SPECIALIZED["portion-meals"],
}
_SPORTS = {"strength-training", "running", "cycling", "basketball", "badminton"}
_SPECTATOR_OR_PLAN = re.compile(r"观赛|看.{0,8}(?:比赛|直播)|只看|想买|计划购买|准备买|已停跑")


def counterexample(purpose, texts):
    clauses = [part.strip() for text in texts for part in re.split(r"[。；！？，,;\n]", text) if part.strip()]
    relevant = [part for part in clauses if re.search(_SUBJECTS[purpose], part, re.IGNORECASE)]
    if purpose in _USE_EXCLUSIONS:
        veto = _USE_EXCLUSIONS[purpose]
        return not relevant or all(_EXCLUDED.search(part) or veto.search(part) for part in relevant)
    if purpose in {"writing", "stretching"} and relevant:
        return all(_EXCLUDED.search(part) or _SPECIALIZED_EXCLUSIONS.search(part) for part in relevant)
    # A specialized habit alone does not justify a second, generic prop.
    insufficient = _INSUFFICIENT.get(purpose)
    if insufficient and any(re.search(insufficient, part, re.IGNORECASE) for part in clauses):
        if purpose == "cooking":
            relevant = [p for p in relevant
                        if re.search("做饭|烹饪", p) or not re.search(insufficient, p, re.IGNORECASE)]
        elif purpose == "trip-planning":
            relevant = [p for p in relevant if re.search("计划|规划|安排|行程", p)]
        if not relevant:
            return True
    if purpose == "trip-planning" and relevant:
        relevant = [p for p in relevant if not re.search("没有规划|不规划|没有安排", p)]
        if not relevant:
            return True
    if purpose in _SPORTS:
        # Reject explicit spectator and shopping evidence even alongside other habits.
        # Leave wording outside this vocabulary to the director.
        if not relevant and any(re.search(r"健身|球类|散步|运动", part) for part in clauses):
            return True
        return all(_EXCLUDED.search(part) or _SPECTATOR_OR_PLAN.search(part)
                   for part in (relevant or clauses))
    return all(_EXCLUDED.search(part) for part in (relevant or clauses))


@lru_cache(maxsize=128)
def _silhouette(path, modified):
    with Image.open(path) as image:
        # Ignore soft shadows and transparent padding.
        mask = image.convert("RGBA").getchannel("A").point(lambda a: 255 if a >= 128 else 0)
    return mask, mask.histogram()[255]


def sprite(asset, slot, manifest, assets_dir):
    """Match the renderer's floor rounding and bottom-centered anchors."""
    tile, scale = manifest["tile_size"], manifest["sprite_scale"]
    if "anchor" in slot:
        center, bottom = slot["anchor"]
    else:
        center = slot["x"] * tile + slot["width"] * tile // 2
        bottom = (slot["y"] + slot["height"]) * tile
    # Revisions can retain the approved silhouette so visual refinements
    # don't reorder placement candidates in existing or new rooms.
    path = assets_dir / "placement" / asset["src"]
    if not path.is_file():
        path = assets_dir / asset["src"]
    mask, area = _silhouette(path, path.stat().st_mtime_ns)
    return (center - (asset["width"] + 1) // 2) * scale, (bottom - asset["height"]) * scale, mask, area


def overlap(first, second):
    x, y, mask, area = first
    u, v, other, size = second
    left, top = max(x, u), max(y, v)
    right, bottom = min(x + mask.width, u + other.width), min(y + mask.height, v + other.height)
    if left >= right or top >= bottom:
        return 0
    a = mask.crop((left-x, top-y, right-x, bottom-y))
    b = other.crop((left-u, top-v, right-u, bottom-v))
    return ImageChops.multiply(a, b).histogram()[255] / max(1, min(area, size))


def station_guard(character, manifest, assets_dir, stations, room, props, visible):
    """Test interaction poses against sprites drawn in front, including new stations."""
    scale, tile = manifest["sprite_scale"], manifest["tile_size"]
    path = assets_dir / character["src"]
    sheet, _ = _silhouette(path, path.stat().st_mtime_ns)
    width, height = character["frame_width"], character["frame_height"]
    start = character["animations"]["interact"][0] * width * scale
    mask = sheet.crop((start, 0, start + width * scale, height * scale))
    area = mask.histogram()[255]

    def pose(x, y):
        return ((x * tile + (tile - width + 1) // 2) * scale,
                ((y + 1) * tile - 2 - height) * scale, mask, area)

    def foot(slot):
        return -1 if "anchor" in slot else slot["y"] + slot["height"]

    layers = [(foot(room["slots"][prop["slot_id"]]), visible[key]) for key, prop in props.items()]
    points = {point: pose(*point) for point in stations.values()}

    def covered(actor, art):
        return overlap(actor, art) * min(area, art[-1]) / max(1, area)

    def blocked(point, actor):
        return sum(covered(actor, art) for depth, art in layers if depth > point[1])

    existing = {point: blocked(point, actor) for point, actor in points.items()}

    def obscures(slot, art, new_station):
        if new_station and blocked(new_station, pose(*new_station)) > 1 / 3:
            return True
        for point, actor in points.items():
            if foot(slot) > point[1]:
                extra = covered(actor, art)
                if extra and existing[point] + extra > 1 / 3:
                    return True
        return False

    return obscures
