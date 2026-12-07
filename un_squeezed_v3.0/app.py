import os
from threading import RLock
from uuid import uuid4

from flask import Flask, jsonify, render_template, request, session

from game_logic import Game

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "local-development-key-change-before-deploy")

# Each browser session gets its own game. This prevents unrelated visitors from
# sharing the same global game state and event feed.
_games = {}
_games_lock = RLock()


def get_game():
    game_id = session.get("game_session_id")
    if not game_id:
        game_id = str(uuid4())
        session["game_session_id"] = game_id
    with _games_lock:
        if game_id not in _games:
            _games[game_id] = Game()
        return _games[game_id]


@app.get("/")
def index():
    get_game()  # establish an isolated browser session
    return render_template("index.html")


@app.get("/api/state")
def state():
    return jsonify(get_game().state())


@app.post("/api/setup")
def setup():
    game = get_game()
    try:
        data = request.get_json(force=True)
        game.reset()
        game.setup(data.get("players", []))
        return jsonify(game.state())
    except (ValueError, KeyError, TypeError) as exc:
        return jsonify(error=str(exc)), 400


@app.post("/api/start")
def start():
    try:
        game = get_game()
        game.start()
        return jsonify(game.state())
    except ValueError as exc:
        return jsonify(error=str(exc)), 400


@app.post("/api/roll")
def roll():
    try:
        return jsonify(get_game().roll())
    except ValueError as exc:
        return jsonify(error=str(exc)), 400


@app.post("/api/select-card")
def select_card():
    try:
        data = request.get_json(force=True)
        return jsonify(get_game().select_card(data.get("index")))
    except (ValueError, KeyError, TypeError) as exc:
        return jsonify(error=str(exc)), 400


@app.post("/api/reset")
def reset():
    game = get_game()
    game.reset()
    return jsonify(game.state())


@app.errorhandler(500)
def internal_error(error):
    return jsonify(error="伺服器發生錯誤，請重新整理後再試。"), 500


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
