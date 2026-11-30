'''

Welcome to GDB Online.
GDB online is an online compiler and debugger tool for C, C++, Python, Java, PHP, Ruby, Perl,
C#, OCaml, VB, Swift, Pascal, Fortran, Haskell, Objective-C, Assembly, HTML, CSS, JS, SQLite, Prolog.
Code, Compile, Run and Debug online from anywhere in world.

'''

import random
import time
import tkinter as tk
from dataclasses import dataclass


# ==================================================
# 1. 遊戲基本設定
# ==================================================

GAME_TIME = 30 * 60

START_POSITION = 0
FINISH_POSITION = 35

MAP_IMAGE = "聯合國.png"

CHARACTERS = [
    "永續環保大使",
    "聯合國實習生",
    "地球守護者"
]


# ==================================================
# 2. 玩家資料
# ==================================================

@dataclass
class Player:
    name: str
    character: str
    position: int = 0
    turn_order: int = 0


# ==================================================
# 3. 34格地圖事件
# ==================================================

BOARD_EVENTS = {
    1: {"event": "定期捐贈不需要的但仍然完好的衣物", "move": 2},
    2: {"event": "把壞掉、充滿髒污的衣物寄給偏遠地區或災區", "move": -2},
    3: {"event": "吃多少買多少", "move": 1},
    4: {"event": "因為每一種都想吃於是都買，最後卻吃不完", "move": -2},

    6: {"event": "因為怕蚊蟲叮咬、感染，在自身及周圍環境噴灑大量化學藥劑", "move": -2},
    7: {"event": "參與偏鄉學校志工活動", "move": 1},
    8: {"event": "把過時的教科書送給學校", "move": -1},
    9: {"event": "在家平分家務事（不論男女）", "move": 3},

    11: {"event": "減少泡澡或不必要的用水", "move": 1},
    12: {"event": "聽信省水偏方導致水源遭到污染", "move": -1},
    13: {"event": "隨手關燈、關水龍頭", "move": 1},
    14: {"event": "為了購買綠能電器，拋棄家中完好無損的電器", "move": -1},

    16: {"event": "為了抵制企業發起全面拒買，導致企業沒有收入只能大規模裁員", "move": -2},
    17: {"event": "多搭大眾運輸", "move": 1},
    18: {"event": "不管路程遠近，一律選擇開車或騎摩托車", "move": -1},

    20: {"event": "以同情心態，對少數族群或身心障礙者過度保護與關懷", "move": -1},
    21: {"event": "參與社區發展，做好居家清潔，維護公共環境", "move": 2},
    22: {"event": "為了呈現綠意盎然，把原本的泥土全部改成塑膠人工草皮", "move": -1},
    23: {"event": "自備環保餐具、購物袋", "move": 1},
    24: {"event": "每次都購買一次性用品", "move": -1},
    25: {"event": "搭乘大眾運輸", "move": 1},
    26: {"event": "購買已被過度捕撈的魚類", "move": -2},
    27: {"event": "常淨灘、淨海", "move": 2},

    29: {"event": "不購買野生動物製品", "move": 2},

    31: {"event": "尊重不同觀點，理性討論", "move": 1},
    32: {"event": "未經查證消息就號召網友討伐企業負責人", "move": -1},
    33: {"event": "分享永續觀念，邀請大家從我做起", "move": 1},
    34: {"event": "過度注意並糾正路人行為", "move": -1}
}


# ==================================================
# 4. 抽卡格位置
# ==================================================

OPPORTUNITY_POSITIONS = [5, 15, 28]
DESTINY_POSITIONS = [10, 19, 30]


# ==================================================
# 5. 機會卡12張
# ==================================================

OPPORTUNITY_CARDS = [
    {"event": "違規進入自然保護區被蜜蜂叮到滿頭包", "move": -3},
    {"event": "亂丟垃圾被錄下來發脆", "move": -2},
    {"event": "踩到水坑滑倒還撞到別人", "move": -2, "special": "right_player"},
    {"event": "在網路當酸民罵人", "move": -3},
    {"event": "開車違規被罰5000塊", "move": -3},
    {"event": "去海邊玩摸海龜被罰錢", "move": -3},

    {"event": "載具中獎500塊", "move": 3},
    {"event": "檢舉非法販賣貝殼製品商店", "move": 3},
    {"event": "踩到香蕉皮滑倒後拿去丟", "move": 2},
    {"event": "執行居家省電計畫滿一年後發現省下三萬塊", "move": 3},
    {"event": "規律飲食一個月後瘦了4公斤", "move": 2},
    {"event": "在捐贈箱捐了200塊", "move": 2}
]


# ==================================================
# 6. 命運卡12張
# ==================================================

DESTINY_CARDS = [
    {"event": "中樂透捐了一棟食物銀行", "move": 6},
    {"event": "發票中獎捐了一輛行動圖書館", "move": 6},
    {"event": "幫全世界的企業都裝太陽能板", "move": 6},
    {"event": "去非洲幫他們挖水井", "move": 6},
    {"event": "去非洲當志工服務十年", "move": 6},
    {"event": "參加飢餓三十", "move": 5},

    {"event": "騎車違規出車禍骨折", "move": -5},
    {"event": "吃自助餐拿太多沒吃完被罰5000", "move": -5},
    {"event": "每天都搭私人飛機", "move": -6},
    {"event": "肆意偷渡外來物種進入本國", "move": -5},
    {"event": "違法放煙火炸了一間工廠", "move": -6},
    {"event": "過度浪費食物被外星人抓走", "move": 0, "special": "start"}
]


# ==================================================
# 7. 建立玩家（角色不能重複）
# ==================================================

def create_players():

    players = []

    available_characters = CHARACTERS.copy()

    while True:
        try:
            count = int(input("請輸入玩家人數（2～3人）："))

            if count in [2, 3]:
                break

            print("玩家人數只能是2或3人！")

        except ValueError:
            print("請輸入數字！")

    for i in range(count):

        print(f"\n========== 第{i + 1}位玩家 ==========")

        name = input("請輸入玩家名稱：").strip()

        if not name:
            name = f"玩家{i + 1}"

        print("\n目前可以選擇的角色：")

        for index, character in enumerate(available_characters, 1):
            print(f"{index}. {character}")

        while True:
            try:
                choice = int(input("請選擇角色編號："))

                if 1 <= choice <= len(available_characters):
                    break

                print("請輸入目前有效的角色編號！")

            except ValueError:
                print("請輸入數字！")

        selected_character = available_characters[choice - 1]

        # 移除已經被選擇的角色
        available_characters.remove(selected_character)

        player = Player(
            name=name,
            character=selected_character
        )

        players.append(player)

        print(f"\n{name} 已選擇角色：{selected_character}")

    return players


# ==================================================
# 8. 玩家自行決定遊戲順序
# ==================================================

def determine_turn_order(players):

    print("\n========== 決定遊戲順序 ==========")

    remaining = players[:]
    ordered_players = []

    for order in range(1, len(players) + 1):

        while True:

            print("\n尚未選擇順序的玩家：")

            for player in remaining:
                print(player.name)

            name = input(
                f"請輸入第{order}位玩家的姓名："
            ).strip()

            selected = next(
                (p for p in remaining if p.name == name),
                None
            )

            if selected is not None:
                break

            print("姓名錯誤或已選擇過，請重新輸入！")

        selected.turn_order = order
        ordered_players.append(selected)
        remaining.remove(selected)

    print("\n遊戲順序：")

    for i, player in enumerate(ordered_players, 1):
        print(f"第{i}位：{player.name}")

    return ordered_players


# ==================================================
# 9. 建立地圖
# ==================================================

def create_board():

    board = {
        0: {"type": "start", "name": "起點"},
        35: {"type": "finish", "name": "終點"}
    }

    for position in range(1, 35):

        if position in OPPORTUNITY_POSITIONS:

            board[position] = {
                "type": "opportunity",
                "name": "機會卡"
            }

        elif position in DESTINY_POSITIONS:

            board[position] = {
                "type": "destiny",
                "name": "命運卡"
            }

        else:

            board[position] = {
                "type": "event",
                "data": BOARD_EVENTS[position]
            }

    return board


# ==================================================
# 10. 建立卡片牌堆
# ==================================================

def create_cards():

    opportunity = OPPORTUNITY_CARDS.copy()
    destiny = DESTINY_CARDS.copy()

    random.shuffle(opportunity)
    random.shuffle(destiny)

    return {
        "opportunity": {
            "draw": opportunity,
            "discard": []
        },
        "destiny": {
            "draw": destiny,
            "discard": []
        }
    }


# ==================================================
# 11. 抽取卡片
# ==================================================

def draw_card(cards, card_type):

    pile = cards[card_type]

    if len(pile["draw"]) == 0:

        print("\n12張卡片已經抽完，重新洗牌！")

        pile["draw"] = pile["discard"].copy()
        pile["discard"] = []

        random.shuffle(pile["draw"])

    card = pile["draw"].pop()

    pile["discard"].append(card)

    return card


# ==================================================
# 12. 擲骰子
# ==================================================

def roll_dice():

    result = random.randint(1, 6)

    print(f"\n擲出 {result} 點！")

    return result


# ==================================================
# 13. 移動玩家（起點保護）
# ==================================================

def move_player(player, steps):

    old_position = player.position

    new_position = old_position + steps

    # 不允許玩家移動到起點以前
    if new_position < START_POSITION:
        new_position = START_POSITION

    player.position = new_position

    print(
        f"{player.name}："
        f"第{old_position}格 → 第{player.position}格"
    )

    if steps > 0:

        print(f"前進 {steps} 格！")

    elif steps < 0:

        actual_back = old_position - player.position

        print(f"後退 {actual_back} 格！")

        if player.position == START_POSITION:
            print("已經退回起點，不會倒扣格數！")

    else:

        print("原地不動！")


# ==================================================
# 14. 觸發SDGs事件
# ==================================================

def trigger_event(player, tile):

    event = tile["data"]

    print("\n========== SDGs事件 ==========")

    print(f"事件內容：{event['event']}")

    if event["move"] > 0:
        print(f"獎勵：前進 {event['move']} 格")

    elif event["move"] < 0:
        print(f"懲罰：後退 {abs(event['move'])} 格")

    else:
        print("原地不動")

    move_player(player, event["move"])

    print("==============================\n")


# ==================================================
# 15. 找出右手邊的玩家
# ==================================================

def get_right_player(player, players):

    current_index = players.index(player)

    right_index = (
        current_index + 1
    ) % len(players)

    return players[right_index]


# ==================================================
# 16. 執行卡片效果
# ==================================================

def apply_card_effect(player, card, players):

    print("\n========== 卡片效果 ==========")

    print(f"卡片內容：{card['event']}")

    special = card.get("special")

    # 特殊效果：退回起點
    if special == "start":

        print("外星人把你抓走了！")

        old_position = player.position

        player.position = START_POSITION

        print(
            f"{player.name}："
            f"第{old_position}格 → 起點"
        )

        print("==============================\n")

        return

    # 特殊效果：自己和右手邊玩家一起後退
    if special == "right_player":

        right_player = get_right_player(player, players)

        print(
            f"{player.name}和右手邊的"
            f"{right_player.name}一起後退兩格！"
        )

        move_player(player, -2)

        move_player(right_player, -2)

        print("==============================\n")

        return

    # 一般卡片效果
    move_player(player, card["move"])

    print("==============================\n")


# ==================================================
# 17. 處理玩家踩到的格子
# ==================================================

def handle_tile(player, board, cards, players):

    position = player.position

    if position >= FINISH_POSITION:
        return

    tile = board[position]

    if tile["type"] == "start":
        return

    if tile["type"] == "finish":
        return

    if tile["type"] == "event":

        trigger_event(player, tile)

    elif tile["type"] == "opportunity":

        print("\n踩到機會卡格！")

        card = draw_card(cards, "opportunity")

        apply_card_effect(player, card, players)

    elif tile["type"] == "destiny":

        print("\n踩到命運卡格！")

        card = draw_card(cards, "destiny")

        apply_card_effect(player, card, players)


# ==================================================
# 18. 顯示玩家位置
# ==================================================

def display_status(players):

    print("\n========== 玩家目前位置 ==========")

    for player in players:

        if player.position >= FINISH_POSITION:
            status = "已抵達或超過終點"

        else:
            status = f"第{player.position}格"

        print(
            f"{player.name}（{player.character}）：{status}"
        )

    print("==================================\n")


# ==================================================
# 19. 顯示地圖圖片
# ==================================================

def show_map():

    try:

        root = tk.Tk()

        root.title("重生之我在聯合國被壓榨")

        root.geometry("1200x850")

        image = tk.PhotoImage(file=MAP_IMAGE)

        image = image.subsample(2, 2)

        label = tk.Label(root, image=image)

        label.pack(expand=True)

        root.image = image

        root.update()

        return root

    except Exception as error:

        print("\n地圖圖片無法開啟！")

        print("請確認聯合國.png與程式放在同一個資料夾。")

        print("錯誤訊息：", error)

        return None


# ==================================================
# 20. 檢查是否有人抵達終點
# ==================================================

def check_winner(players):

    for player in players:

        if player.position >= FINISH_POSITION:

            return player

    return None


# ==================================================
# 21. 計算剩餘時間
# ==================================================

def get_remaining_time(start_time):

    elapsed = time.monotonic() - start_time

    remaining = GAME_TIME - elapsed

    return max(0, remaining)


# ==================================================
# 22. 檢查遊戲時間
# ==================================================

def check_game_time(start_time):

    remaining = get_remaining_time(start_time)

    if remaining <= 0:

        print("\n30分鐘時間到！")

        return True

    minutes = int(remaining // 60)

    seconds = int(remaining % 60)

    print(
        f"\n剩餘時間：{minutes}分{seconds}秒"
    )

    return False


# ==================================================
# 23. 執行玩家一回合
# ==================================================

def play_turn(player, board, cards, players, root):

    print("\n" + "=" * 45)

    print(f"現在輪到：{player.name}")

    print(f"角色：{player.character}")

    print(f"目前位置：第{player.position}格")

    print("=" * 45)

    input("\n按 Enter 開始擲骰子……")

    if root:

        try:
            root.update()

        except tk.TclError:
            pass

    steps = roll_dice()

    move_player(player, steps)

    # 抵達或超過終點，不再觸發事件
    if player.position >= FINISH_POSITION:
        return

    handle_tile(player, board, cards, players)

    if root:

        try:
            root.update()

        except tk.TclError:
            pass


# ==================================================
# 24. 顯示最後勝利結果
# ==================================================

def show_winner(players, winner=None):

    print("\n" + "🏆" * 15)

    print("遊戲結束！")

    if winner:

        print(f"\n恭喜 {winner.name} 獲勝！")

        print(f"角色：{winner.character}")

        print(f"最終位置：第{winner.position}格")

    else:

        print("\n30分鐘時間到！")

        highest_position = max(
            player.position for player in players
        )

        winners = [
            player for player in players
            if player.position == highest_position
        ]

        if len(winners) == 1:

            print(f"恭喜 {winners[0].name} 獲勝！")

        else:

            print("出現平手！")

            for player in winners:
                print(player.name)

        print(f"最遠位置：第{highest_position}格")

    print("\n========== 最終排名 ==========")

    ranking = sorted(
        players,
        key=lambda player: player.position,
        reverse=True
    )

    for i, player in enumerate(ranking, 1):

        print(
            f"第{i}名：{player.name}"
            f"（第{player.position}格）"
        )

    print("==============================")

    print("🏆" * 15)


# ==================================================
# 25. 顯示遊戲規則
# ==================================================

def show_rules():

    print("\n======================================")

    print("       重生之我在聯合國被壓榨")

    print("       永續未來，從你我做起！")

    print("======================================")

    print("\n遊戲規則：")

    print("1. 遊戲人數：2～3人")

    print("2. 遊戲時間：30分鐘")

    print("3. 起點為0，中間格為1～34，終點為35")

    print("4. 玩家自行決定遊戲順序")

    print("5. 每位玩家選擇不同角色，不可重複")

    print("6. 玩家輪流擲骰子前進")

    print("7. 踩到SDGs事件格會觸發對應事件")

    print("8. 踩到機會卡格，抽取一張機會卡")

    print("9. 踩到命運卡格，抽取一張命運卡")

    print("10. 機會卡與命運卡各有12張")

    print("11. 抽卡格不會觸發一般事件")

    print("12. 事件及卡片移動不會連鎖觸發其他格子")

    print("13. 後退超過起點時，最多只退回第0格")

    print("14. 率先抵達或超過35格者獲勝")

    print("15. 30分鐘包含玩家操作及事件執行時間")

    print("16. 時間到時，位置最遠者獲勝")

    print("======================================\n")


# ==================================================
# 26. 開始遊戲
# ==================================================

def start_game():

    show_rules()

    players = create_players()

    players = determine_turn_order(players)

    board = create_board()

    cards = create_cards()

    root = show_map()

    print("\n遊戲正式開始！")

    display_status(players)

    # 正式開始30分鐘計時
    start_time = time.monotonic()

    winner = None

    time_up = False

    while True:

        for player in players:

            if check_game_time(start_time):

                time_up = True

                break

            if player.position >= FINISH_POSITION:

                continue

            play_turn(
                player,
                board,
                cards,
                players,
                root
            )

            # 每回合及事件執行後檢查時間
            if check_game_time(start_time):

                time_up = True

                break

            display_status(players)

            winner = check_winner(players)

            if winner is not None:

                break

        if winner is not None:
            break

        if time_up:
            break

    show_winner(players, winner)

    if root:

        try:
            root.destroy()

        except tk.TclError:
            pass


# ==================================================
# 27. 主程式
# ==================================================

def main():

    start_game()


if __name__ == "__main__":

    main()
