from flask import Flask, render_template, request, jsonify
from game_logic import Game
app=Flask(__name__)
game=Game()
@app.get('/')
def index(): return render_template('index.html')
@app.get('/api/state')
def state(): return jsonify(game.state())
@app.post('/api/setup')
def setup():
    global game
    try:
        data=request.get_json(force=True); game=Game(); game.setup(data.get('players',[]))
        return jsonify(game.state())
    except (ValueError,KeyError) as e: return jsonify(error=str(e)),400
@app.post('/api/start')
def start():
    try: game.start(); return jsonify(game.state())
    except ValueError as e: return jsonify(error=str(e)),400
@app.post('/api/roll')
def roll():
    try: return jsonify(game.roll())
    except ValueError as e: return jsonify(error=str(e)),400
@app.post('/api/reset')
def reset():
    global game; game=Game(); return jsonify(game.state())
@app.errorhandler(500)
def internal_error(error): return jsonify(error='伺服器發生錯誤，請重新整理後再試。'),500
if __name__=='__main__': app.run(host='127.0.0.1',port=5000,debug=True)
